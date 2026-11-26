// data.js — HomeLedger seed data: categories, monthly budgets, demo
// transactions for Sep–Nov 2026, and savings goals. All figures are
// realistic demo data for the Wijaya household (two adults, two kids).
// The app copies this into localStorage on first load; edits live there.
var HOMELEDGER_CATEGORIES = [
  { id: "housing", name: "Housing", color: "#1d7a4f", budget: 1450 },
  { id: "food", name: "Food & groceries", color: "#2563eb", budget: 720 },
  { id: "transport", name: "Transport", color: "#b7791f", budget: 380 },
  { id: "utilities", name: "Utilities", color: "#7c3aed", budget: 310 },
  { id: "fun", name: "Fun & dining", color: "#db2777", budget: 260 },
  { id: "health", name: "Health", color: "#0891b2", budget: 180 },
  { id: "kids", name: "Kids & school", color: "#ea580c", budget: 320 },
  { id: "shopping", name: "Shopping", color: "#65a30d", budget: 220 },
  { id: "other", name: "Other", color: "#64748b", budget: 150 }
];

var HOMELEDGER_TRANSACTIONS = [
  // ---- September 2026 ----
  { id: "s01", date: "2026-09-02", desc: "Salary — Maya", category: "other", type: "income", amount: 3250 },
  { id: "s02", date: "2026-09-03", desc: "Rent", category: "housing", type: "expense", amount: 1450 },
  { id: "s03", date: "2026-09-04", desc: "Salary — Daniel", category: "other", type: "income", amount: 2100 },
  { id: "s04", date: "2026-09-05", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 168.40 },
  { id: "s05", date: "2026-09-07", desc: "Electricity bill", category: "utilities", type: "expense", amount: 132.75 },
  { id: "s06", date: "2026-09-08", desc: "Fuel — Shell", category: "transport", type: "expense", amount: 54.20 },
  { id: "s07", date: "2026-09-10", desc: "School lunches", category: "kids", type: "expense", amount: 86.00 },
  { id: "s08", date: "2026-09-12", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 154.90 },
  { id: "s09", date: "2026-09-13", desc: "Cinema — family night", category: "fun", type: "expense", amount: 58.00 },
  { id: "s10", date: "2026-09-15", desc: "Internet + mobile", category: "utilities", type: "expense", amount: 89.00 },
  { id: "s11", date: "2026-09-16", desc: "Freelance — design work", category: "other", type: "income", amount: 520 },
  { id: "s12", date: "2026-09-18", desc: "Pharmacy", category: "health", type: "expense", amount: 42.30 },
  { id: "s13", date: "2026-09-19", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 171.25 },
  { id: "s14", date: "2026-09-21", desc: "Bus passes — kids", category: "transport", type: "expense", amount: 64.00 },
  { id: "s15", date: "2026-09-24", desc: "Dinner out — Warung Sate", category: "fun", type: "expense", amount: 47.50 },
  { id: "s16", date: "2026-09-26", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 148.60 },
  { id: "s17", date: "2026-09-28", desc: "Kids' shoes", category: "shopping", type: "expense", amount: 72.00 },
  // ---- October 2026 ----
  { id: "o01", date: "2026-10-02", desc: "Salary — Maya", category: "other", type: "income", amount: 3250 },
  { id: "o02", date: "2026-10-03", desc: "Rent", category: "housing", type: "expense", amount: 1450 },
  { id: "o03", date: "2026-10-05", desc: "Salary — Daniel", category: "other", type: "income", amount: 2100 },
  { id: "o04", date: "2026-10-06", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 162.30 },
  { id: "o05", date: "2026-10-07", desc: "Electricity bill", category: "utilities", type: "expense", amount: 141.10 },
  { id: "o06", date: "2026-10-08", desc: "Fuel — Shell", category: "transport", type: "expense", amount: 58.75 },
  { id: "o07", date: "2026-10-09", desc: "School supplies", category: "kids", type: "expense", amount: 94.20 },
  { id: "o08", date: "2026-10-11", desc: "Water bill", category: "utilities", type: "expense", amount: 46.80 },
  { id: "o09", date: "2026-10-13", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 177.45 },
  { id: "o10", date: "2026-10-14", desc: "Dentist check-up", category: "health", type: "expense", amount: 95.00 },
  { id: "o11", date: "2026-10-15", desc: "Internet + mobile", category: "utilities", type: "expense", amount: 89.00 },
  { id: "o12", date: "2026-10-16", desc: "Freelance — design work", category: "other", type: "income", amount: 610 },
  { id: "o13", date: "2026-10-18", desc: "Birthday party — Leo", category: "fun", type: "expense", amount: 86.40 },
  { id: "o14", date: "2026-10-20", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 159.80 },
  { id: "o15", date: "2026-10-21", desc: "Car service", category: "transport", type: "expense", amount: 185.00 },
  { id: "o16", date: "2026-10-23", desc: "New winter jackets", category: "shopping", type: "expense", amount: 134.00 },
  { id: "o17", date: "2026-10-25", desc: "Pizza night", category: "fun", type: "expense", amount: 38.90 },
  { id: "o18", date: "2026-10-27", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 166.15 },
  { id: "o19", date: "2026-10-28", desc: "School lunches", category: "kids", type: "expense", amount: 88.00 },
  { id: "o20", date: "2026-10-30", desc: "Fuel — Shell", category: "transport", type: "expense", amount: 52.40 },
  // ---- November 2026 ----
  { id: "n01", date: "2026-11-03", desc: "Salary — Maya", category: "other", type: "income", amount: 3250 },
  { id: "n02", date: "2026-11-03", desc: "Rent", category: "housing", type: "expense", amount: 1450 },
  { id: "n03", date: "2026-11-05", desc: "Salary — Daniel", category: "other", type: "income", amount: 2100 },
  { id: "n04", date: "2026-11-06", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 172.60 },
  { id: "n05", date: "2026-11-07", desc: "Electricity bill", category: "utilities", type: "expense", amount: 128.40 },
  { id: "n06", date: "2026-11-08", desc: "Fuel — Shell", category: "transport", type: "expense", amount: 56.10 },
  { id: "n07", date: "2026-11-09", desc: "School lunches", category: "kids", type: "expense", amount: 84.00 },
  { id: "n08", date: "2026-11-10", desc: "Internet + mobile", category: "utilities", type: "expense", amount: 89.00 },
  { id: "n09", date: "2026-11-11", desc: "Pharmacy — vitamins", category: "health", type: "expense", amount: 38.75 },
  { id: "n10", date: "2026-11-12", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 158.90 },
  { id: "n11", date: "2026-11-13", desc: "Dinner out — family", category: "fun", type: "expense", amount: 64.20 },
  { id: "n12", date: "2026-11-14", desc: "Freelance — design work", category: "other", type: "income", amount: 640 },
  { id: "n13", date: "2026-11-15", desc: "Kids' football club", category: "kids", type: "expense", amount: 120.00 },
  { id: "n14", date: "2026-11-16", desc: "Water bill", category: "utilities", type: "expense", amount: 44.60 },
  { id: "n15", date: "2026-11-17", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 165.35 },
  { id: "n16", date: "2026-11-18", desc: "Bus passes — kids", category: "transport", type: "expense", amount: 64.00 },
  { id: "n17", date: "2026-11-19", desc: "Cinema — family night", category: "fun", type: "expense", amount: 52.00 },
  { id: "n18", date: "2026-11-20", desc: "Refund — returned jacket", category: "other", type: "income", amount: 85 },
  { id: "n19", date: "2026-11-21", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 149.75 },
  { id: "n20", date: "2026-11-22", desc: "New curtains", category: "shopping", type: "expense", amount: 96.50 },
  { id: "n21", date: "2026-11-23", desc: "Fuel — Shell", category: "transport", type: "expense", amount: 49.80 },
  { id: "n22", date: "2026-11-24", desc: "School books", category: "kids", type: "expense", amount: 67.40 },
  { id: "n23", date: "2026-11-25", desc: "Takeaway — sushi", category: "fun", type: "expense", amount: 41.30 },
  { id: "n24", date: "2026-11-26", desc: "Weekly groceries — Market", category: "food", type: "expense", amount: 141.20 }
];

var HOMELEDGER_GOALS = [
  { id: "g1", name: "Emergency fund", target: 6000, saved: 4250, date: "2027-06-30" },
  { id: "g2", name: "Family holiday — Bali", target: 2400, saved: 1150, date: "2027-07-15" },
  { id: "g3", name: "New sofa", target: 1200, saved: 640, date: "2027-03-01" }
];
