// Runway Budget views: Today, Plan & goals, Ledger & bills.
// Loaded lazily by main.js. Each view is a function of state -> HTML string.

import { CATEGORIES, DECEMBER, DEBTS, HOUSEHOLD, MONTHS } from "./data.js";
import {
  affordCheck,
  categoryTotals,
  daysOfEssentialsCovered,
  debtPayoff,
  emergencyFundMonths,
  entriesForMonth,
  fiftyThirtyTwenty,
  goalProjection,
  latestEntries,
  money,
  moneyExact,
  nextBills,
  runwaySeries,
  safeToSpend,
  totalsForMonth,
} from "./store.js";
import { categoryBars, goalBar, runwayChart } from "./charts.js";

export function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function monthLabel(state) {
  const found = MONTHS.find((m) => m.id === state.month);
  return found ? found.label : state.month;
}

function toolChips() {
  const chips = [
    ["Safe to spend", "#today"],
    ["December runway", "#today"],
    ["Plan ceilings", "#plan"],
    ["Afford checker", "#plan"],
    ["Ledger", "#ledger"],
    ["Bill calendar", "#ledger"],
    ["Savings goals", "#plan"],
    ["Debt payoff", "#ledger"],
  ];
  return (
    '<nav class="chips" aria-label="Budget tools">' +
    chips.map(([label, href]) => '<a class="chip" href="' + href + '">' + label + "</a>").join("") +
    "</nav>"
  );
}

function kpiCards(state) {
  const t = totalsForMonth(state, state.month);
  const cards = [
    ["Income", money(t.income), monthLabel(state)],
    ["Spending", money(t.spending), monthLabel(state)],
    ["Left over", money(t.leftover), "income minus spending"],
    ["Savings rate", t.savingsRate.toFixed(1) + "%", "of income kept"],
  ];
  return (
    '<section class="kpi-grid">' +
    cards
      .map(
        ([label, value, sub]) =>
          '<article class="kpi"><h3>' + label + '</h3><p class="kpi-value">' + value + '</p><p class="kpi-sub">' + sub + "</p></article>",
      )
      .join("") +
    "</section>"
  );
}

function entryRow(e) {
  const sign = e.kind === "income" ? "+" : "-";
  return (
    '<li class="entry"><span class="entry-main"><strong>' + escapeHtml(e.label) + '</strong><small>' + e.date + " · " + escapeHtml(e.category) + '</small></span>' +
    '<span class="entry-amount ' + e.kind + '">' + sign + money(e.amount) + "</span></li>"
  );
}

export function renderToday(state) {
  const safe = safeToSpend(state);
  const runway = runwaySeries(state);
  const fund = emergencyFundMonths(state);
  const days = daysOfEssentialsCovered(state);
  const totals = categoryTotals(state, state.month);
  const bills = nextBills(state, 4);
  const billsTotal = DECEMBER.bills.reduce((s, b) => s + b.amount, 0);
  const latest = latestEntries(state, 6);
  const arithmetic =
    money(safe.income) + " December income − " + money(safe.bills) + " bills − " + money(safe.essentials) +
    " essentials − " + money(safe.goals) + " goal set-asides = " + money(safe.pool) + " free pool ÷ 31 days";
  return (
    '<section class="hero">' +
    '<div class="hero-main"><p class="eyebrow">Runway Budget · ' + HOUSEHOLD.name + " · twins " + HOUSEHOLD.kids + "</p>" +
    "<h1>Safe to spend today: " + moneyExact(safe.perDay) + " a day</h1>" +
    '<p class="hero-arith">' + arithmetic + "</p>" +
    '<p class="hero-desc">Spend up to that each December day and every bill, essential and goal stays covered. Worked example Sep–Nov 2026, computed from the entries.</p>' +
    '<div class="hero-stats"><span><strong>' + money(safe.pool) + "</strong> free pool</span><span><strong>9 bills</strong> covered</span><span><strong>" + money(runway.lowest.balance) + "</strong> lowest runway (Dec " + runway.lowest.day + ")</span></div></div>" +
    '<div class="hero-side">' +
    '<article class="side-card"><h3>Checking balance today</h3><p class="side-value">' + money(HOUSEHOLD.checkingToday) + '</p><p>' + days.toFixed(1) + " days of essentials covered (" + HOUSEHOLD.todayLabel + ")</p></article>" +
    '<article class="side-card"><h3>Next payday</h3><p class="side-value">' + HOUSEHOLD.nextPayday + '</p><p>' + money(HOUSEHOLD.nextPaydayAmount) + " expected · " + HOUSEHOLD.nextPaydayWho + "</p></article>" +
    '<article class="side-card"><h3>Emergency fund</h3><p class="side-value">' + fund.months.toFixed(1) + " months</p><p>" + money(fund.saved) + " of " + money(fund.target) + " · target 3.0 months</p></article>" +
    "</div></section>" +
    toolChips() +
    kpiCards(state) +
    '<div class="runway-row">' +
    '<section class="panel"><h2>December runway · projected balance</h2><p class="panel-note">Paydays in Dec 1 &amp; 15, bills out on due days, essentials as a ' + moneyExact(runway.dailyDrip) + " daily drip.</p>" +
    runwayChart(runway.points, runway.lowest) +
    '<p class="panel-note">Lowest point ' + money(runway.lowest.balance) + " on Dec " + runway.lowest.day + " — the month never dips below zero on this plan.</p></section>" +
    '<section class="panel"><h2>Next bills due</h2><ul class="bill-list">' +
    bills.map((b) => '<li class="bill-row"><span class="bill-day">Dec ' + b.day + '</span><span class="bill-label">' + escapeHtml(b.label) + "</span><strong>" + money(b.amount) + "</strong></li>").join("") +
    '</ul><p class="panel-note">9 December bills total ' + money(billsTotal) + " · next payday " + HOUSEHOLD.nextPayday + " (" + money(HOUSEHOLD.nextPaydayAmount) + ").</p></section>" +
    "</div>" +
    '<div class="two-col">' +
    '<section class="panel"><h2>Category spending · ' + monthLabel(state) + "</h2>" + categoryBars(totals, state.ceilings) + "</section>" +
    '<section class="panel"><h2>Latest ledger entries</h2><ul class="entries">' + latest.map(entryRow).join("") + "</ul></section>" +
    "</div>"
  );
}

function statusPill(spent, ceiling) {
  if (ceiling <= 0) return '<span class="pill ok">No ceiling</span>';
  if (spent > ceiling) return '<span class="pill over">Over by ' + money(spent - ceiling) + "</span>";
  if (spent >= ceiling * 0.85) return '<span class="pill warn">' + Math.round((spent / ceiling) * 100) + "% used</span>";
  return '<span class="pill ok">' + money(ceiling - spent) + " left</span>";
}

function affordVerdict(state, amount) {
  const afford = affordCheck(state, amount);
  if (afford.fits) {
    return "Yes — " + money(amount) + " fits the " + money(afford.pool) + " December pool. New daily pool: " + moneyExact(afford.newPerDay) + " a day.";
  }
  return "Not this month — " + money(amount) + " is " + money(afford.delayedGoal.shortfall) + " past the " + money(afford.pool) + " pool. It would delay “" + afford.delayedGoal.label + "” by about " + afford.delayedGoal.delayMonths + " month(s).";
}

export function renderPlan(state) {
  const totals = categoryTotals(state, state.month);
  const rows = CATEGORIES.map((name) => {
    const spent = totals[name];
    const ceiling = state.ceilings[name] || 0;
    const pct = ceiling > 0 ? Math.min(100, (spent / ceiling) * 100) : 0;
    const cls = spent > ceiling ? "bar-fill over" : spent >= ceiling * 0.85 ? "bar-fill warn" : "bar-fill";
    return (
      '<div class="plan-row"><span class="plan-name">' + name + "</span>" +
      '<span class="bar-track plan-bar"><span class="' + cls + '" style="width:' + pct.toFixed(1) + '%"></span></span>' +
      '<span class="plan-spent">' + money(spent) + " spent</span>" +
      '<label class="plan-ceil">Ceiling $<input type="number" min="0" step="10" value="' + ceiling + '" data-ceiling="' + name + '" aria-label="Ceiling for ' + name + '"></label>' +
      statusPill(spent, ceiling) +
      "</div>"
    );
  }).join("");
  const checks = fiftyThirtyTwenty(state, state.month)
    .map(
      (c) =>
        '<article class="check-card"><h3>' + c.label + '</h3><p class="check-value">' + c.pct + '%</p><p class="check-sub">' + money(c.amount) + " of " + monthLabel(state) + " income</p></article>",
    )
    .join("");
  const affordText =
    state.affordAmount > 0
      ? affordVerdict(state, state.affordAmount)
      : "Enter a price to test it against the December pool.";
  const goals = state.goals
    .map((g) => {
      const p = goalProjection(g);
      return (
        '<article class="goal"><div class="goal-head"><h3>' + escapeHtml(g.label) + '</h3><span class="pill ok">' + p.pct.toFixed(0) + "%</span></div>" +
        goalBar(p.pct) +
        "<p>" + money(g.saved) + " of " + money(g.target) + " · " + p.months + " months</p>" +
        "<p>" + money(g.monthly) + "/month · finish " + p.finish + "</p>" +
        '<p class="goal-note">' + escapeHtml(g.note) + "</p>" +
        '<div class="goal-actions"><button type="button" data-goal-add="' + g.id + '">Add $25</button><button type="button" data-goal-take="' + g.id + '">Take $25</button></div></article>'
      );
    })
    .join("");
  return (
    "<h1>Plan &amp; goals</h1>" +
    toolChips() +
    '<div class="plan-layout">' +
    '<section class="panel"><h2>Planned vs actual · ' + monthLabel(state) + '</h2><p class="panel-note">Amber at 85% of a ceiling, red past it. Edit any ceiling — totals and statuses update at once.</p>' + rows + "</section>" +
    '<div class="plan-side">' +
    '<section class="panel"><h2>50/30/20 check</h2><div class="check-grid">' + checks + "</div></section>" +
    '<section class="panel"><h2>Can we afford it?</h2><label class="afford-label">Purchase price $<input id="afford-input" type="number" min="0" step="1" value="' + (state.affordAmount || "") + '" placeholder="e.g. 450"></label>' +
    '<p class="afford-result">' + affordText + "</p></section>" +
    '<section class="panel"><h2>Savings goals</h2><div class="goals-grid">' + goals + "</div></section>" +
    "</div></div>"
  );
}

function billCalendar(state) {
  const byDay = {};
  for (const b of DECEMBER.bills) byDay[b.day] = b;
  let cells = "";
  for (let day = 1; day <= 31; day++) {
    const bill = byDay[day];
    if (!bill) {
      cells += '<div class="cal-cell empty"><span class="cal-day">' + day + "</span></div>";
    } else {
      const paid = Boolean(state.paidBills[bill.id]);
      cells +=
        '<div class="cal-cell' + (paid ? " paid" : "") + '"><strong title="' + escapeHtml(bill.label) + '"><span class="cal-amt">' + money(bill.amount) + '</span><span class="cal-day">' + day + "</span> " + escapeHtml(bill.label) + "</strong>" +
        '<button type="button" data-bill-toggle="' + bill.id + '">' + (paid ? "Paid ✓" : "Mark paid") + "</button></div>";
    }
  }
  return '<div class="calendar">' + cells + "</div>";
}

export function renderLedger(state) {
  const query = (state.search || "").toLowerCase();
  const monthEntries = entriesForMonth(state, state.month)
    .filter((e) => !query || e.label.toLowerCase().includes(query) || e.category.toLowerCase().includes(query))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const rows = monthEntries
    .map(
      (e) =>
        '<li class="entry"><span class="entry-main"><strong>' + escapeHtml(e.label) + '</strong><small>' + e.date + " · " + escapeHtml(e.category) + '</small></span>' +
        '<span class="entry-amount ' + e.kind + '">' + (e.kind === "income" ? "+" : "-") + money(e.amount) + "</span>" +
        '<button type="button" class="delete" data-delete="' + e.id + '" aria-label="Delete ' + escapeHtml(e.label) + '">Delete</button></li>',
    )
    .join("");
  const payoff = debtPayoff(state.extraDebt);
  const debtRows = DEBTS.map(
    (d) => "<li><strong>" + escapeHtml(d.label) + "</strong> · " + money(d.balance) + " at " + d.apr + "% APR · minimum " + money(d.minimum) + "/month</li>",
  ).join("");
  const categoryOptions = CATEGORIES.map((c) => '<option value="' + c + '">' + c + "</option>").join("");
  return (
    "<h1>Ledger &amp; bills</h1>" +
    toolChips() +
    '<div class="ledger-layout">' +
    '<section class="panel"><h2>Add an entry · ' + monthLabel(state) + '</h2><form id="add-form" class="add-form">' +
    '<label>Label <input name="label" required placeholder="e.g. Weekly groceries"></label>' +
    '<label>Amount $ <input name="amount" type="number" min="1" step="1" required placeholder="120"></label>' +
    '<label>Category <select name="category">' + categoryOptions + "</select></label>" +
    '<button type="submit">Add entry</button></form>' +
    '<label class="search-label">Search entries <input id="search-input" type="search" value="' + escapeHtml(state.search || "") + '" placeholder="groceries, rent, card…"></label>' +
    '<ul class="entries">' + (rows || '<li class="entry">No entries match.</li>') + "</ul></section>" +
    '<div class="ledger-side">' +
    '<section class="panel"><h2>Debt payoff (avalanche)</h2><ul class="plain-list debt-list">' + debtRows + "</ul>" +
    '<label class="slider-label">Extra payment: <strong>' + money(state.extraDebt) + '/month</strong> <input id="debt-slider" type="range" min="0" max="400" step="25" value="' + state.extraDebt + '"></label>' +
    "<p class=\"debt-result\">Debt-free in <strong>" + payoff.months + " months</strong> (vs " + payoff.minimumsMonths + " on minimums only) and saves <strong>" + money(payoff.savedInterest) + "</strong> in interest. Extra cash always attacks the highest APR first.</p></section>" +
    '<section class="panel"><h2>December bill calendar</h2><p class="panel-note">Nine bills, ' + money(DECEMBER.bills.reduce((s, b) => s + b.amount, 0)) + " in total. Mark each paid as it clears.</p>" + billCalendar(state) + "</section>" +
    "</div></div>"
  );
}

export function renderRoute(state, route) {
  if (route === "plan") return renderPlan(state);
  if (route === "ledger") return renderLedger(state);
  return renderToday(state);
}
