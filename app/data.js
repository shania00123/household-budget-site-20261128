// Runway Budget seed data: the Hartley worked example, Sep-Nov 2026.
// June & Marcus Hartley, twins Bea & Leo (7). Every total on the site is
// computed from these entries; nothing is hard-coded as a total.

export const HOUSEHOLD = {
  name: "June & Marcus Hartley",
  kids: "Bea & Leo (7)",
  todayLabel: "Sat 28 Nov 2026",
  checkingToday: 2840,
  nextPayday: "Tue 1 Dec 2026",
  nextPaydayAmount: 3400,
  nextPaydayWho: "Marcus Hartley salary",
};

export const MONTHS = [
  { id: "2026-09", label: "Sep 2026" },
  { id: "2026-10", label: "Oct 2026" },
  { id: "2026-11", label: "Nov 2026" },
];

export const CATEGORIES = [
  "Housing",
  "Utilities",
  "Groceries",
  "Transport",
  "Kids & school",
  "Health",
  "Eating out",
  "Fun & gifts",
  "Home & clothes",
  "Subscriptions",
  "Insurance",
  "Debt payments",
];

// Monthly ceilings for the plan view (editable in the UI).
export const SEED_CEILINGS = {
  Housing: 1500,
  Utilities: 240,
  Groceries: 720,
  Transport: 260,
  "Kids & school": 340,
  Health: 140,
  "Eating out": 160,
  "Fun & gifts": 180,
  "Home & clothes": 150,
  Subscriptions: 60,
  Insurance: 180,
  "Debt payments": 175,
};

// December 2026 plan inputs. The safe-to-spend pool is derived from these.
export const DECEMBER = {
  days: 31,
  income: [
    { label: "Marcus Hartley salary (1 Dec)", amount: 3400 },
    { label: "June Hartley salary (15 Dec)", amount: 2850 },
  ],
  essentials: [
    { label: "Groceries baseline", amount: 690 },
    { label: "Transport & fuel", amount: 310 },
    { label: "Health & pharmacy", amount: 180 },
  ],
  bills: [
    { id: "b1", day: 1, label: "Rent", amount: 1450, category: "Housing" },
    { id: "b2", day: 3, label: "After-school club (Bea & Leo)", amount: 320, category: "Kids & school" },
    { id: "b3", day: 5, label: "Car payment", amount: 289, category: "Transport" },
    { id: "b4", day: 8, label: "Council tax", amount: 142, category: "Housing" },
    { id: "b5", day: 11, label: "Home & car insurance", amount: 168, category: "Insurance" },
    { id: "b6", day: 14, label: "Electricity & gas", amount: 210, category: "Utilities" },
    { id: "b7", day: 18, label: "Broadband", amount: 65, category: "Utilities" },
    { id: "b8", day: 21, label: "Phones (2 lines)", amount: 84, category: "Utilities" },
    { id: "b9", day: 24, label: "Streaming & apps", amount: 47, category: "Subscriptions" },
  ],
};

export const SEED_GOALS = [
  { id: "g1", label: "Emergency fund", saved: 7200, target: 10800, monthly: 300, note: "3 months of essentials" },
  { id: "g2", label: "Summer holiday 2027", saved: 840, target: 2400, monthly: 150, note: "Cornwall, train + cottage" },
  { id: "g3", label: "Twins' bikes & birthdays", saved: 210, target: 600, monthly: 100, note: "Bea & Leo turn 8 in March" },
  { id: "g4", label: "Home repairs", saved: 1150, target: 3000, monthly: 100, note: "Boiler service + fence" },
];

export const DEBTS = [
  { id: "d1", label: "Store card", balance: 1850, apr: 24.9, minimum: 55 },
  { id: "d2", label: "Credit card", balance: 920, apr: 19.9, minimum: 35 },
  { id: "d3", label: "Home loan top-up", balance: 2400, apr: 9.9, minimum: 85 },
];

// Worked-example ledger. kind: "income" | "expense". amount is positive.
const RAW = [
  // September 2026
  ["2026-09-01", "Marcus Hartley salary", 3400, "income", "Income"],
  ["2026-09-01", "Rent", 1450, "expense", "Housing"],
  ["2026-09-03", "After-school club", 320, "expense", "Kids & school"],
  ["2026-09-05", "Car payment", 289, "expense", "Transport"],
  ["2026-09-06", "Weekly groceries", 164, "expense", "Groceries"],
  ["2026-09-08", "Council tax", 142, "expense", "Housing"],
  ["2026-09-11", "Home & car insurance", 168, "expense", "Insurance"],
  ["2026-09-12", "Fuel", 62, "expense", "Transport"],
  ["2026-09-13", "Weekly groceries", 171, "expense", "Groceries"],
  ["2026-09-14", "Electricity & gas", 196, "expense", "Utilities"],
  ["2026-09-15", "June Hartley salary", 2850, "income", "Income"],
  ["2026-09-18", "Broadband", 65, "expense", "Utilities"],
  ["2026-09-19", "Pizza night with twins", 48, "expense", "Eating out"],
  ["2026-09-20", "Weekly groceries", 158, "expense", "Groceries"],
  ["2026-09-21", "Phones (2 lines)", 84, "expense", "Utilities"],
  ["2026-09-22", "School shoes x2", 96, "expense", "Kids & school"],
  ["2026-09-24", "Streaming & apps", 47, "expense", "Subscriptions"],
  ["2026-09-25", "Dentist check-ups", 70, "expense", "Health"],
  ["2026-09-26", "Card minimums", 175, "expense", "Debt payments"],
  ["2026-09-27", "Weekly groceries", 166, "expense", "Groceries"],
  ["2026-09-28", "Cinema (family)", 44, "expense", "Fun & gifts"],
  // October 2026
  ["2026-10-01", "Marcus Hartley salary", 3400, "income", "Income"],
  ["2026-10-01", "Rent", 1450, "expense", "Housing"],
  ["2026-10-03", "After-school club", 320, "expense", "Kids & school"],
  ["2026-10-04", "Weekly groceries", 172, "expense", "Groceries"],
  ["2026-10-05", "Car payment", 289, "expense", "Transport"],
  ["2026-10-08", "Council tax", 142, "expense", "Housing"],
  ["2026-10-10", "Winter coats x2", 118, "expense", "Home & clothes"],
  ["2026-10-11", "Home & car insurance", 168, "expense", "Insurance"],
  ["2026-10-11", "Weekly groceries", 169, "expense", "Groceries"],
  ["2026-10-14", "Electricity & gas", 204, "expense", "Utilities"],
  ["2026-10-15", "June Hartley salary", 2850, "income", "Income"],
  ["2026-10-16", "Fuel", 58, "expense", "Transport"],
  ["2026-10-17", "Birthday gift (cousin)", 35, "expense", "Fun & gifts"],
  ["2026-10-18", "Broadband", 65, "expense", "Utilities"],
  ["2026-10-18", "Weekly groceries", 161, "expense", "Groceries"],
  ["2026-10-20", "Takeaway curry", 52, "expense", "Eating out"],
  ["2026-10-21", "Phones (2 lines)", 84, "expense", "Utilities"],
  ["2026-10-22", "Pharmacy", 28, "expense", "Health"],
  ["2026-10-24", "Streaming & apps", 47, "expense", "Subscriptions"],
  ["2026-10-25", "Weekly groceries", 174, "expense", "Groceries"],
  ["2026-10-26", "Card minimums", 175, "expense", "Debt payments"],
  ["2026-10-29", "School trip fees", 40, "expense", "Kids & school"],
  // November 2026
  ["2026-11-01", "Marcus Hartley salary", 3400, "income", "Income"],
  ["2026-11-01", "Rent", 1450, "expense", "Housing"],
  ["2026-11-03", "After-school club", 320, "expense", "Kids & school"],
  ["2026-11-05", "Car payment", 289, "expense", "Transport"],
  ["2026-11-07", "Weekly groceries", 178, "expense", "Groceries"],
  ["2026-11-08", "Council tax", 142, "expense", "Housing"],
  ["2026-11-09", "Boiler service deposit", 90, "expense", "Home & clothes"],
  ["2026-11-11", "Home & car insurance", 168, "expense", "Insurance"],
  ["2026-11-14", "Electricity & gas", 218, "expense", "Utilities"],
  ["2026-11-14", "Weekly groceries", 166, "expense", "Groceries"],
  ["2026-11-15", "June Hartley salary", 2850, "income", "Income"],
  ["2026-11-15", "Freelance design (June)", 220, "income", "Income"],
  ["2026-11-16", "Fuel", 64, "expense", "Transport"],
  ["2026-11-18", "Broadband", 65, "expense", "Utilities"],
  ["2026-11-19", "Family meal out", 74, "expense", "Eating out"],
  ["2026-11-21", "Phones (2 lines)", 84, "expense", "Utilities"],
  ["2026-11-21", "Weekly groceries", 182, "expense", "Groceries"],
  ["2026-11-23", "Winter boots (Bea)", 54, "expense", "Kids & school"],
  ["2026-11-24", "Streaming & apps", 47, "expense", "Subscriptions"],
  ["2026-11-25", "GP prescription", 19, "expense", "Health"],
  ["2026-11-26", "Card minimums", 175, "expense", "Debt payments"],
  ["2026-11-27", "Christmas gifts (early)", 120, "expense", "Fun & gifts"],
  ["2026-11-28", "Weekly groceries", 159, "expense", "Groceries"],
];

export const SEED_ENTRIES = RAW.map((row, i) => ({
  id: "e" + (i + 1),
  date: row[0],
  label: row[1],
  amount: row[2],
  kind: row[3],
  category: row[4],
}));
