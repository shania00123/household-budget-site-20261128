// Runway Budget state and money maths. All totals are recomputed from
// the ledger entries on every read, so any edit flows everywhere.

import { CATEGORIES, DECEMBER, DEBTS, HOUSEHOLD, SEED_CEILINGS, SEED_ENTRIES, SEED_GOALS } from "./data.js";

const STORAGE_KEY = "runway-budget-v3";

export function money(n) {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(Math.round(n));
  return sign + "$" + abs.toLocaleString("en-US");
}

export function moneyExact(n) {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  return sign + "$" + abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function freshState() {
  return {
    entries: SEED_ENTRIES.map((e) => ({ ...e })),
    ceilings: { ...SEED_CEILINGS },
    goals: SEED_GOALS.map((g) => ({ ...g })),
    paidBills: {},
    affordAmount: 450,
    extraDebt: 150,
    month: "2026-11",
    nextId: SEED_ENTRIES.length + 1,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.entries)) return freshState();
    return { ...freshState(), ...parsed };
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the page still works for this visit.
  }
}

export function resetState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return freshState();
}

export function entriesForMonth(state, monthId) {
  return state.entries.filter((e) => e.date.startsWith(monthId));
}

export function totalsForMonth(state, monthId) {
  let income = 0;
  let spending = 0;
  for (const e of entriesForMonth(state, monthId)) {
    if (e.kind === "income") income += e.amount;
    else spending += e.amount;
  }
  const leftover = income - spending;
  const savingsRate = income > 0 ? (leftover / income) * 100 : 0;
  return { income, spending, leftover, savingsRate };
}

export function categoryTotals(state, monthId) {
  const totals = {};
  for (const c of CATEGORIES) totals[c] = 0;
  for (const e of entriesForMonth(state, monthId)) {
    if (e.kind === "expense" && totals[e.category] !== undefined) totals[e.category] += e.amount;
  }
  return totals;
}

export function decemberIncome() {
  return DECEMBER.income.reduce((sum, x) => sum + x.amount, 0);
}

export function decemberBillsTotal() {
  return DECEMBER.bills.reduce((sum, x) => sum + x.amount, 0);
}

export function decemberEssentialsTotal() {
  return DECEMBER.essentials.reduce((sum, x) => sum + x.amount, 0);
}

export function goalSetAside(state) {
  return state.goals.reduce((sum, g) => sum + g.monthly, 0);
}

// The heart of the site: December income minus bills, essentials and goal
// set-asides leaves a free pool; spread over 31 days it is the daily safe spend.
export function safeToSpend(state) {
  const income = decemberIncome();
  const bills = decemberBillsTotal();
  const essentials = decemberEssentialsTotal();
  const goals = goalSetAside(state);
  const pool = income - bills - essentials - goals;
  return { income, bills, essentials, goals, pool, perDay: pool / DECEMBER.days };
}

export function daysOfEssentialsCovered(state) {
  const daily = (decemberBillsTotal() + decemberEssentialsTotal()) / DECEMBER.days;
  return HOUSEHOLD.checkingToday / daily;
}

export function emergencyFundMonths(state) {
  const fund = state.goals.find((g) => g.id === "g1");
  const monthlyEssentials = fund.target / 3;
  return { months: fund.saved / monthlyEssentials, saved: fund.saved, target: fund.target };
}

// Projected checking balance for each December day: paydays in, bills out
// on their due days, essentials as a steady daily drip.
export function runwaySeries(state) {
  const dailyDrip = decemberEssentialsTotal() / DECEMBER.days;
  const paydays = { 1: 3400, 15: 2850 };
  const billByDay = {};
  for (const b of DECEMBER.bills) billByDay[b.day] = (billByDay[b.day] || 0) + b.amount;
  let balance = HOUSEHOLD.checkingToday;
  const points = [{ day: 0, balance }];
  for (let day = 1; day <= DECEMBER.days; day++) {
    balance += paydays[day] || 0;
    balance -= billByDay[day] || 0;
    balance -= dailyDrip;
    points.push({ day, balance: Math.round(balance) });
  }
  let lowest = points[1];
  for (const p of points.slice(1)) if (p.balance < lowest.balance) lowest = p;
  return { points, lowest, dailyDrip };
}

export function goalProjection(goal) {
  const remaining = Math.max(0, goal.target - goal.saved);
  const months = goal.monthly > 0 ? Math.ceil(remaining / goal.monthly) : 0;
  const pct = goal.target > 0 ? Math.min(100, (goal.saved / goal.target) * 100) : 0;
  const base = new Date(2026, 10, 1); // Nov 2026
  base.setMonth(base.getMonth() + months);
  const finish = base.toLocaleString("en-US", { month: "short", year: "numeric" });
  return { remaining, months, pct, finish };
}

// Avalanche payoff: minimums on every debt, all extra cash to the highest
// APR first. Returns months to debt-free and interest paid.
export function debtPayoff(extra) {
  const run = (extraCash) => {
    const debts = DEBTS.map((d) => ({ ...d }));
    let interest = 0;
    let months = 0;
    while (debts.some((d) => d.balance > 0) && months < 600) {
      months++;
      for (const d of debts) {
        if (d.balance <= 0) continue;
        const monthlyInterest = d.balance * (d.apr / 100 / 12);
        interest += monthlyInterest;
        d.balance += monthlyInterest;
      }
      let spare = extraCash;
      for (const d of debts) {
        if (d.balance <= 0) continue;
        const pay = Math.min(d.minimum, d.balance);
        d.balance -= pay;
      }
      const byApr = [...debts].filter((d) => d.balance > 0).sort((a, b) => b.apr - a.apr);
      for (const d of byApr) {
        if (spare <= 0) break;
        const pay = Math.min(spare, d.balance);
        d.balance -= pay;
        spare -= pay;
      }
    }
    return { months, interest: Math.round(interest) };
  };
  const withExtra = run(extra);
  const minimumsOnly = run(0);
  return {
    months: withExtra.months,
    interest: withExtra.interest,
    savedInterest: minimumsOnly.interest - withExtra.interest,
    savedMonths: minimumsOnly.months - withExtra.months,
    minimumsMonths: minimumsOnly.months,
  };
}

// Can we afford it? A purchase comes out of the December free pool; if it
// does not fit, the goal with the nearest finish is the one that slips.
export function affordCheck(state, amount) {
  const safe = safeToSpend(state);
  const fits = amount <= safe.pool;
  const newPool = safe.pool - amount;
  const newPerDay = newPool / DECEMBER.days;
  let delayedGoal = null;
  if (!fits) {
    const shortfall = amount - safe.pool;
    const ranked = state.goals
      .map((g) => ({ goal: g, proj: goalProjection(g) }))
      .sort((a, b) => a.proj.months - b.proj.months);
    const nearest = ranked[0];
    const delayMonths = Math.max(1, Math.ceil(shortfall / nearest.goal.monthly));
    delayedGoal = { label: nearest.goal.label, delayMonths, shortfall };
  }
  return { fits, pool: safe.pool, newPool, newPerDay, delayedGoal };
}

// 50/30/20 check for the selected month: needs, wants, savings & debt.
export function fiftyThirtyTwenty(state, monthId) {
  const t = categoryTotals(state, monthId);
  const income = totalsForMonth(state, monthId).income;
  const needs = t.Housing + t.Utilities + t.Groceries + t.Transport + t["Kids & school"] + t.Health + t.Insurance;
  const wants = t["Eating out"] + t["Fun & gifts"] + t["Home & clothes"] + t.Subscriptions;
  const savingsDebt = t["Debt payments"] + Math.max(0, totalsForMonth(state, monthId).leftover);
  const pct = (x) => (income > 0 ? Math.round((x / income) * 100) : 0);
  return [
    { label: "Needs (target 50%)", amount: needs, pct: pct(needs), target: 50 },
    { label: "Wants (target 30%)", amount: wants, pct: pct(wants), target: 30 },
    { label: "Savings & debt (target 20%)", amount: savingsDebt, pct: pct(savingsDebt), target: 20 },
  ];
}

export function latestEntries(state, count) {
  return [...state.entries].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, count);
}

export function nextBills(state, count) {
  return DECEMBER.bills.filter((b) => !state.paidBills[b.id]).slice(0, count);
}
