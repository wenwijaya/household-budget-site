// app.js — HomeLedger application logic.
// State lives in localStorage (key "homeledger-v1"); first load seeds it
// from data.js. All money is USD. All rendering is plain DOM + SVG.
(function () {
  "use strict";
  var STORE_KEY = "homeledger-v1";
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function money(n) {
    return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function money0(n) {
    return "$" + Math.round(Number(n)).toLocaleString("en-US");
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function monthKey(dateStr) { return dateStr.slice(0, 7); }
  function monthLabel(key) {
    var parts = key.split("-");
    return MONTHS[Number(parts[1]) - 1] + " " + parts[0];
  }
  function daysInMonth(key) {
    var parts = key.split("-");
    return new Date(Number(parts[0]), Number(parts[1]), 0).getDate();
  }

  function seedState() {
    var cats = {};
    HOMELEDGER_CATEGORIES.forEach(function (c) { cats[c.id] = c.budget; });
    return {
      transactions: HOMELEDGER_TRANSACTIONS.slice(),
      budgets: cats,
      goals: HOMELEDGER_GOALS.map(function (g) { return { id: g.id, name: g.name, target: g.target, saved: g.saved, date: g.date }; }),
      month: "2026-11"
    };
  }
  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.transactions && parsed.budgets && parsed.goals) return parsed;
      }
    } catch (e) { /* corrupted storage: fall through to seed */ }
    var fresh = seedState();
    saveState(fresh);
    return fresh;
  }
  function saveState(state) {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
  }

  var state = loadState();

  function catById(id) {
    for (var i = 0; i < HOMELEDGER_CATEGORIES.length; i++) {
      if (HOMELEDGER_CATEGORIES[i].id === id) return HOMELEDGER_CATEGORIES[i];
    }
    return { id: id, name: "Other", color: "#64748b", budget: 0 };
  }
  function monthTxns(month) {
    return state.transactions.filter(function (t) { return monthKey(t.date) === month; });
  }
  function sumsFor(month) {
    var income = 0, expense = 0;
    monthTxns(month).forEach(function (t) {
      if (t.type === "income") income += t.amount; else expense += t.amount;
    });
    return { income: income, expense: expense, left: income - expense };
  }
  function spentByCategory(month) {
    var out = {};
    HOMELEDGER_CATEGORIES.forEach(function (c) { out[c.id] = 0; });
    monthTxns(month).forEach(function (t) {
      if (t.type === "expense") out[t.category] = (out[t.category] || 0) + t.amount;
    });
    return out;
  }
  function runningBalance() {
    var bal = 0;
    state.transactions.forEach(function (t) {
      bal += t.type === "income" ? t.amount : -t.amount;
    });
    return bal;
  }
  function sortedTxns(list) {
    return list.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.id < b.id ? 1 : -1;
    });
  }

  // ---------- routing ----------
  var VIEWS = ["overview", "transactions", "budgets", "goals", "insights"];
  function currentView() {
    var hash = window.location.hash || "#/overview";
    var name = hash.replace(/^#\/?/, "").split("/")[0];
    return VIEWS.indexOf(name) >= 0 ? name : "overview";
  }
  function showView(name) {
    VIEWS.forEach(function (v) {
      var el = document.getElementById("view-" + v);
      if (el) el.hidden = v !== name;
    });
    var links = document.querySelectorAll("[data-nav]");
    links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-nav") === name); });
    render();
    window.scrollTo(0, 0);
  }

  // ---------- shared render pieces ----------
  function budgetBarRow(cat, spent, budget) {
    var pct = budget > 0 ? (spent / budget) * 100 : 0;
    var cls = pct >= 100 ? "red" : pct >= 80 ? "amber" : "";
    var note = pct >= 100
      ? "Over budget by " + money(spent - budget)
      : pct >= 80
        ? Math.round(pct) + "% of budget — nearly there"
        : Math.round(pct) + "% of budget · " + money(budget - spent) + " left";
    return '<div class="bar-row"><div class="bar-head"><b>' + esc(cat.name) + '</b><span>' +
      money(spent) + ' of ' + money(budget) + '</span></div>' +
      '<div class="bar-track"><div class="bar-fill ' + cls + '" style="width:' + Math.min(pct, 100).toFixed(1) + '%"></div></div>' +
      '<div class="bar-note">' + note + '</div></div>';
  }

  // ---------- overview ----------
  function renderOverview() {
    var m = state.month;
    var sums = sumsFor(m);
    var spent = spentByCategory(m);
    var totalBudget = 0;
    HOMELEDGER_CATEGORIES.forEach(function (c) { totalBudget += state.budgets[c.id] || 0; });
    var saved = sums.left > 0 ? sums.left : 0;
    var rate = sums.income > 0 ? Math.round((saved / sums.income) * 100) : 0;
    document.getElementById("overviewLede").textContent =
      monthLabel(m) + " for the Wijaya household — income, spending, and what is left.";
    document.querySelector("#view-overview h1").textContent = monthLabel(m) + " budget at a glance";
    var cards = document.getElementById("summaryCards");
    cards.innerHTML =
      '<div class="card good"><div class="label">Income</div><div class="value">' + money(sums.income) + '</div><div class="sub">in ' + monthLabel(m) + '</div></div>' +
      '<div class="card"><div class="label">Spent</div><div class="value">' + money(sums.expense) + '</div><div class="sub">of ' + money(totalBudget) + ' budgeted</div></div>' +
      '<div class="card ' + (sums.left >= 0 ? "good" : "bad") + '"><div class="label">Left over</div><div class="value">' + money(sums.left) + '</div><div class="sub">' + rate + '% of income saved</div></div>' +
      '<div class="card"><div class="label">Running balance</div><div class="value">' + money(runningBalance()) + '</div><div class="sub">all months in your data</div></div>';
    var segments = HOMELEDGER_CATEGORIES.map(function (c) {
      return { label: c.name, value: spent[c.id] || 0, color: c.color };
    }).filter(function (s) { return s.value > 0; });
    document.getElementById("donutWrap").innerHTML = chartDonut(segments, 240);
    document.getElementById("categoryLegend").innerHTML = segments.map(function (s) {
      return '<li><span class="swatch" style="background:' + s.color + '"></span>' + esc(s.label) +
        '<span class="amt">' + money(s.value) + '</span></li>';
    }).join("");
    var bars = HOMELEDGER_CATEGORIES.map(function (c) {
      return budgetBarRow(c, spent[c.id] || 0, state.budgets[c.id] || 0);
    }).join("");
    document.getElementById("budgetBars").innerHTML = bars;
    var goalsHtml = state.goals.slice(0, 2).map(function (g) {
      var pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return '<div class="bar-row"><div class="bar-head"><b>' + esc(g.name) + '</b><span>' + money(g.saved) + ' / ' + money(g.target) + '</span></div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="bar-note">' + pct + '% saved' + (g.date ? ' · target ' + g.date : '') + '</div></div>';
    }).join("");
    document.getElementById("goalPreview").innerHTML = goalsHtml;
    var recent = sortedTxns(monthTxns(m)).slice(0, 6);
    document.getElementById("recentList").innerHTML = recent.map(function (t) {
      return '<li><span class="tx-date">' + esc(t.date.slice(5)) + '</span><span class="tx-name">' + esc(t.desc) +
        '</span><span class="tx-cat">' + esc(catById(t.category).name) + '</span>' +
        '<span class="amt ' + t.type + '">' + (t.type === "income" ? "+" : "−") + money(t.amount) + '</span></li>';
    }).join("") || '<li>No transactions this month yet.</li>';
  }

  // ---------- transactions ----------
  function renderTransactions() {
    var m = state.month;
    var filterCat = document.getElementById("filterCategory").value;
    var filterType = document.getElementById("filterType").value;
    var filterText = document.getElementById("filterText").value.trim().toLowerCase();
    var list = sortedTxns(monthTxns(m)).filter(function (t) {
      if (filterCat && t.category !== filterCat) return false;
      if (filterType && t.type !== filterType) return false;
      if (filterText && t.desc.toLowerCase().indexOf(filterText) < 0) return false;
      return true;
    });
    document.getElementById("txCount").textContent = list.length + " shown · " + monthTxns(m).length + " this month";
    document.getElementById("txEmpty").hidden = list.length > 0;
    document.getElementById("txTableBody").innerHTML = list.map(function (t) {
      return '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.desc) + '</td><td>' + esc(catById(t.category).name) +
        '</td><td class="num ' + t.type + '">' + (t.type === "income" ? "+" : "−") + money(t.amount) +
        '</td><td class="row-btns"><button class="mini-btn" data-edit="' + esc(t.id) + '">Edit</button>' +
        '<button class="mini-btn delete" data-del="' + esc(t.id) + '">Delete</button></td></tr>';
    }).join("");
  }

  // ---------- budgets ----------
  function renderBudgets() {
    var m = state.month;
    var spent = spentByCategory(m);
    var totalBudget = 0, totalSpent = 0, overCount = 0;
    HOMELEDGER_CATEGORIES.forEach(function (c) {
      totalBudget += state.budgets[c.id] || 0;
      totalSpent += spent[c.id] || 0;
      if ((spent[c.id] || 0) > (state.budgets[c.id] || 0)) overCount++;
    });
    document.getElementById("budgetSummary").innerHTML =
      '<div class="card"><div class="label">Total budget</div><div class="value">' + money(totalBudget) + '</div><div class="sub">per month</div></div>' +
      '<div class="card"><div class="label">Spent so far</div><div class="value">' + money(totalSpent) + '</div><div class="sub">' + monthLabel(m) + '</div></div>' +
      '<div class="card ' + (totalSpent <= totalBudget ? "good" : "bad") + '"><div class="label">Budget left</div><div class="value">' + money(totalBudget - totalSpent) + '</div><div class="sub">' + (totalSpent <= totalBudget ? "on track" : "over budget overall") + '</div></div>' +
      '<div class="card ' + (overCount ? "warn" : "good") + '"><div class="label">Categories over</div><div class="value">' + overCount + '</div><div class="sub">of ' + HOMELEDGER_CATEGORIES.length + ' categories</div></div>';
    document.getElementById("budgetEditor").innerHTML = HOMELEDGER_CATEGORIES.map(function (c) {
      var s = spent[c.id] || 0, b = state.budgets[c.id] || 0;
      var pct = b > 0 ? Math.round((s / b) * 100) : 0;
      return '<div class="budget-edit-row"><div><span class="cat-name">' + esc(c.name) + '</span><br>' +
        '<span class="muted">' + money(s) + ' spent · ' + pct + '%</span></div>' +
        '<div class="bar-track"><div class="bar-fill ' + (pct >= 100 ? "red" : pct >= 80 ? "amber" : "") + '" style="width:' + Math.min(pct, 100) + '%"></div></div>' +
        '<label>Budget $<input type="number" min="0" step="10" value="' + b + '" data-budget="' + c.id + '" aria-label="Budget for ' + esc(c.name) + '"></label></div>';
    }).join("");
    var rows = HOMELEDGER_CATEGORIES.map(function (c) {
      return { c: c, s: spent[c.id] || 0 };
    }).sort(function (a, b) { return b.s - a.s; });
    document.getElementById("categoryTableWrap").innerHTML =
      '<table class="cat-table"><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Budget</th><th class="num">Share</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var share = totalSpent > 0 ? Math.round((r.s / totalSpent) * 100) : 0;
        return '<tr><td>' + esc(r.c.name) + '</td><td class="num">' + money(r.s) + '</td><td class="num">' + money(state.budgets[r.c.id] || 0) +
          '</td><td class="num">' + share + '%</td></tr>';
      }).join("") + '</tbody></table>';
  }

  // ---------- goals ----------
  function renderGoals() {
    var totalTarget = 0, totalSaved = 0;
    state.goals.forEach(function (g) { totalTarget += g.target; totalSaved += g.saved; });
    var overall = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;
    document.getElementById("goalSummary").innerHTML =
      '<div class="card good"><div class="label">Saved in total</div><div class="value">' + money(totalSaved) + '</div><div class="sub">across ' + state.goals.length + ' goals</div></div>' +
      '<div class="card"><div class="label">Target in total</div><div class="value">' + money(totalTarget) + '</div><div class="sub">' + overall + '% funded overall</div></div>' +
      '<div class="card"><div class="label">Still to save</div><div class="value">' + money(totalTarget - totalSaved) + '</div><div class="sub">to reach every goal</div></div>' +
      '<div class="card"><div class="label">Closest goal</div><div class="value">' + (state.goals.length ? esc(nearestGoal().name) : "—") + '</div><div class="sub">' + (state.goals.length ? nearestGoal().pct + "% funded" : "") + '</div></div>';
    document.getElementById("goalGrid").innerHTML = state.goals.map(function (g) {
      var pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return '<div class="goal-card"><h3>' + esc(g.name) + '</h3>' +
        '<p class="goal-amounts"><b>' + money(g.saved) + '</b> of ' + money(g.target) +
        (g.date ? ' · by ' + esc(g.date) : '') + '</p>' +
        '<div class="progress"><div style="width:' + pct + '%"></div></div>' +
        '<p class="bar-note">' + pct + '% saved · ' + money(g.target - g.saved) + ' to go</p>' +
        '<div class="goal-actions"><input type="number" min="1" step="1" placeholder="Amount $" data-add="' + esc(g.id) + '" aria-label="Add to ' + esc(g.name) + '">' +
        '<button class="btn" data-addbtn="' + esc(g.id) + '">Add savings</button>' +
        '<button class="btn danger" data-delgoal="' + esc(g.id) + '">Delete goal</button></div></div>';
    }).join("");
  }
  function nearestGoal() {
    var best = state.goals[0], bestPct = -1;
    state.goals.forEach(function (g) {
      var pct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
      if (pct > bestPct) { bestPct = pct; best = g; }
    });
    return { name: best.name, pct: Math.round(bestPct) };
  }

  // ---------- insights ----------
  function renderInsights() {
    var m = state.month;
    var sums = sumsFor(m);
    var spent = spentByCategory(m);
    var topCat = null, topAmt = 0;
    HOMELEDGER_CATEGORIES.forEach(function (c) {
      if ((spent[c.id] || 0) > topAmt) { topAmt = spent[c.id] || 0; topCat = c; }
    });
    var daysSoFar = 26; // demo data runs to the 26th of November
    if (m !== "2026-11") daysSoFar = daysInMonth(m);
    var dailyAvg = daysSoFar > 0 ? sums.expense / daysSoFar : 0;
    var projected = dailyAvg * daysInMonth(m);
    document.getElementById("insightCards").innerHTML =
      '<div class="card"><div class="label">Biggest category</div><div class="value">' + (topCat ? esc(topCat.name) : "—") + '</div><div class="sub">' + money(topAmt) + ' this month</div></div>' +
      '<div class="card"><div class="label">Daily average spend</div><div class="value">' + money(dailyAvg) + '</div><div class="sub">per day so far</div></div>' +
      '<div class="card ' + (projected <= sums.income ? "good" : "warn") + '"><div class="label">Projected month-end spend</div><div class="value">' + money(projected) + '</div><div class="sub">at the current pace</div></div>' +
      '<div class="card"><div class="label">Food per week</div><div class="value">' + money((spent.food || 0) / 4) + '</div><div class="sub">groceries, weekly average</div></div>';
    var dim = daysInMonth(m);
    var days = [];
    for (var d = 1; d <= dim; d++) days.push({ day: d, amount: 0 });
    monthTxns(m).forEach(function (t) {
      if (t.type === "expense") days[Number(t.date.slice(8, 10)) - 1].amount += t.amount;
    });
    document.getElementById("dailyChart").innerHTML = chartDailyBars(days, 480, 190);
    var keys = ["2026-09", "2026-10", "2026-11"];
    var months = keys.map(function (k) {
      var s = sumsFor(k);
      return { label: monthLabel(k).slice(0, 3) + " " + k.slice(2, 4), income: s.income, expense: s.expense };
    });
    document.getElementById("monthlyChart").innerHTML = chartMonthlyBars(months, 480, 220);
    var tips = [];
    if (topCat) tips.push("<b>" + esc(topCat.name) + "</b> is your biggest spend at " + money(topAmt) + " — " +
      (topCat.id === "housing" ? "rent is fixed, so the wins are in the smaller categories." : "check its budget on the Budgets page; a small cut there moves the needle most."));
    tips.push("At " + money(dailyAvg) + " a day you are on pace to spend " + money(projected) + " this month — " +
      (projected <= sums.income ? "inside your income, so the surplus can go to a savings goal." : "above your income; trim one category this week to get back inside it."));
    var foodShare = sums.expense > 0 ? Math.round(((spent.food || 0) / sums.expense) * 100) : 0;
    tips.push("Groceries are " + foodShare + "% of spending. One planned shop a week instead of top-up trips usually cuts this by 10–15%.");
    document.getElementById("tipsList").innerHTML = tips.map(function (t) { return "<li>" + t + "</li>"; }).join("");
  }

  function render() {
    var view = currentView();
    if (view === "overview") renderOverview();
    if (view === "transactions") renderTransactions();
    if (view === "budgets") renderBudgets();
    if (view === "goals") renderGoals();
    if (view === "insights") renderInsights();
  }

  // ---------- wiring ----------
  function fillMonthSelect() {
    var sel = document.getElementById("monthSelect");
    var keys = [];
    state.transactions.forEach(function (t) {
      var k = monthKey(t.date);
      if (keys.indexOf(k) < 0) keys.push(k);
    });
    keys.sort();
    sel.innerHTML = keys.map(function (k) {
      return '<option value="' + k + '"' + (k === state.month ? " selected" : "") + '>' + monthLabel(k) + '</option>';
    }).join("");
  }
  function fillCategorySelects() {
    var opts = HOMELEDGER_CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
    }).join("");
    document.getElementById("txCategory").innerHTML = opts;
    document.getElementById("filterCategory").innerHTML = '<option value="">All categories</option>' + opts;
  }
  function openTxForm() {
    window.location.hash = "#/transactions";
    document.getElementById("txDate").focus();
  }
  function submitTx(e) {
    e.preventDefault();
    var id = document.getElementById("txId").value;
    var date = document.getElementById("txDate").value;
    var desc = document.getElementById("txDesc").value.trim();
    var category = document.getElementById("txCategory").value;
    var type = document.getElementById("txType").value;
    var amount = Math.round(Number(document.getElementById("txAmount").value) * 100) / 100;
    var msg = document.getElementById("txMsg");
    if (!date || !desc || !(amount > 0)) { msg.textContent = "Fill in a date, a description and an amount over $0."; return; }
    if (id) {
      state.transactions.forEach(function (t) {
        if (t.id === id) { t.date = date; t.desc = desc; t.category = category; t.type = type; t.amount = amount; }
      });
      msg.textContent = "Transaction updated.";
    } else {
      state.transactions.push({ id: "u" + Date.now(), date: date, desc: desc, category: category, type: type, amount: amount });
      msg.textContent = "Transaction added.";
    }
    state.month = monthKey(date);
    saveState(state);
    resetTxForm();
    fillMonthSelect();
    render();
  }
  function resetTxForm() {
    document.getElementById("txId").value = "";
    document.getElementById("txDate").value = state.month + "-26";
    document.getElementById("txDesc").value = "";
    document.getElementById("txAmount").value = "";
    document.getElementById("txType").value = "expense";
    document.getElementById("txSubmit").textContent = "Add transaction";
    document.getElementById("txCancel").hidden = true;
  }
  function submitGoal(e) {
    e.preventDefault();
    var name = document.getElementById("goalName").value.trim();
    var target = Number(document.getElementById("goalTarget").value);
    var saved = Number(document.getElementById("goalSaved").value) || 0;
    var date = document.getElementById("goalDate").value;
    var msg = document.getElementById("goalMsg");
    if (!name || !(target > 0)) { msg.textContent = "Give the goal a name and a target over $0."; return; }
    state.goals.push({ id: "g" + Date.now(), name: name, target: target, saved: saved, date: date });
    saveState(state);
    document.getElementById("goalForm").reset();
    document.getElementById("goalFormPanel").hidden = true;
    msg.textContent = "";
    render();
  }

  function init() {
    fillMonthSelect();
    fillCategorySelects();
    resetTxForm();
    document.getElementById("monthSelect").addEventListener("change", function (e) {
      state.month = e.target.value;
      saveState(state);
      render();
    });
    document.getElementById("txForm").addEventListener("submit", submitTx);
    document.getElementById("txCancel").addEventListener("click", resetTxForm);
    document.getElementById("goalForm").addEventListener("submit", submitGoal);
    document.getElementById("addTxBtn").addEventListener("click", openTxForm);
    document.getElementById("addTxBtn2").addEventListener("click", openTxForm);
    document.getElementById("addGoalBtn").addEventListener("click", function () {
      var p = document.getElementById("goalFormPanel");
      p.hidden = !p.hidden;
      if (!p.hidden) document.getElementById("goalName").focus();
    });
    ["filterCategory", "filterType", "filterText"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", renderTransactions);
    });
    document.getElementById("txTableBody").addEventListener("click", function (e) {
      var editBtn = e.target.closest("[data-edit]");
      var delBtn = e.target.closest("[data-del]");
      if (editBtn) {
        var t = null;
        state.transactions.forEach(function (x) { if (x.id === editBtn.getAttribute("data-edit")) t = x; });
        if (!t) return;
        document.getElementById("txId").value = t.id;
        document.getElementById("txDate").value = t.date;
        document.getElementById("txDesc").value = t.desc;
        document.getElementById("txCategory").value = t.category;
        document.getElementById("txType").value = t.type;
        document.getElementById("txAmount").value = String(t.amount);
        document.getElementById("txSubmit").textContent = "Save changes";
        document.getElementById("txCancel").hidden = false;
        document.getElementById("txDesc").focus();
        window.scrollTo(0, 0);
      }
      if (delBtn) {
        var delId = delBtn.getAttribute("data-del");
        state.transactions = state.transactions.filter(function (x) { return x.id !== delId; });
        saveState(state);
        document.getElementById("txMsg").textContent = "Transaction deleted.";
        render();
      }
    });
    document.getElementById("budgetEditor").addEventListener("change", function (e) {
      var input = e.target.closest("[data-budget]");
      if (!input) return;
      var val = Number(input.value);
      if (!(val >= 0)) { input.value = String(state.budgets[input.getAttribute("data-budget")] || 0); return; }
      state.budgets[input.getAttribute("data-budget")] = val;
      saveState(state);
      render();
    });
    document.getElementById("goalGrid").addEventListener("click", function (e) {
      var addBtn = e.target.closest("[data-addbtn]");
      var delBtn = e.target.closest("[data-delgoal]");
      if (addBtn) {
        var gid = addBtn.getAttribute("data-addbtn");
        var input = document.querySelector('[data-add="' + gid + '"]');
        var amt = input ? Number(input.value) : 0;
        if (!(amt > 0)) { if (input) input.focus(); return; }
        state.goals.forEach(function (g) { if (g.id === gid) g.saved += amt; });
        saveState(state);
        render();
      }
      if (delBtn) {
        var delId = delBtn.getAttribute("data-delgoal");
        state.goals = state.goals.filter(function (g) { return g.id !== delId; });
        saveState(state);
        render();
      }
    });
    document.getElementById("resetBtn").addEventListener("click", function () {
      if (!window.confirm("Reset all data back to the demo household? Your edits will be lost.")) return;
      state = seedState();
      saveState(state);
      fillMonthSelect();
      resetTxForm();
      render();
    });
    document.getElementById("exportBtn").addEventListener("click", function () {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "homeledger-data.json";
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    window.addEventListener("hashchange", function () { showView(currentView()); });
    showView(currentView());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
