// charts.js — pure-SVG charts for HomeLedger. No libraries, no network.
// Every function returns an SVG string; the app injects it into the page.

function chartDonut(segments, size) {
  // segments: [{label, value, color}] — values must be >= 0.
  var total = 0;
  for (var i = 0; i < segments.length; i++) total += segments[i].value;
  var cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 30;
  if (total <= 0) {
    return '<svg class="chart-svg" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="No spending yet">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#edf1ed" stroke-width="30"/>' +
      '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" font-size="15" fill="#5d6d62">No spending yet</text></svg>';
  }
  var parts = [];
  var start = -Math.PI / 2;
  for (var j = 0; j < segments.length; j++) {
    var seg = segments[j];
    if (seg.value <= 0) continue;
    var frac = seg.value / total;
    var end = start + frac * Math.PI * 2;
    var large = frac > 0.5 ? 1 : 0;
    var x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
    var x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
    var ix1 = cx + inner * Math.cos(start), iy1 = cy + inner * Math.sin(start);
    var ix2 = cx + inner * Math.cos(end), iy2 = cy + inner * Math.sin(end);
    parts.push('<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
      ' L ' + ix2.toFixed(1) + ' ' + iy2.toFixed(1) +
      ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + ix1.toFixed(1) + ' ' + iy1.toFixed(1) +
      ' Z" fill="' + seg.color + '"><title>' + seg.label + ': $' + seg.value.toFixed(2) + '</title></path>');
    start = end;
  }
  return '<svg class="chart-svg" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Spending by category">' +
    parts.join("") +
    '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="13" fill="#5d6d62">Total spent</text>' +
    '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="20" font-weight="700" fill="#1c2b22">$' + total.toFixed(0) + '</text></svg>';
}

function chartDailyBars(days, width, height) {
  // days: [{day: 1.., amount}] for the selected month.
  var max = 0;
  for (var i = 0; i < days.length; i++) if (days[i].amount > max) max = days[i].amount;
  var pad = 8, barW = (width - pad * 2) / Math.max(days.length, 1);
  var parts = [];
  for (var j = 0; j < days.length; j++) {
    var d = days[j];
    var h = max > 0 ? (d.amount / max) * (height - 34) : 0;
    var x = pad + j * barW + 1;
    var y = height - 22 - h;
    var fill = d.amount > 0 ? "#1d7a4f" : "#e3e8e3";
    parts.push('<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(barW - 2, 1).toFixed(1) +
      '" height="' + Math.max(h, d.amount > 0 ? 2 : 0).toFixed(1) + '" rx="2" fill="' + fill + '">' +
      '<title>Day ' + d.day + ': $' + d.amount.toFixed(2) + '</title></rect>');
  }
  parts.push('<text x="' + pad + '" y="' + (height - 6) + '" font-size="11" fill="#5d6d62">1</text>');
  parts.push('<text x="' + (width - pad - 14) + '" y="' + (height - 6) + '" font-size="11" fill="#5d6d62">' + days.length + '</text>');
  return '<svg class="chart-svg" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Daily spending">' + parts.join("") + '</svg>';
}

function chartMonthlyBars(months, width, height) {
  // months: [{label, income, expense}] — grouped bars, income green, expense red-ish.
  var max = 0;
  for (var i = 0; i < months.length; i++) {
    if (months[i].income > max) max = months[i].income;
    if (months[i].expense > max) max = months[i].expense;
  }
  var groupW = width / Math.max(months.length, 1);
  var barW = Math.min(34, groupW / 3);
  var parts = [];
  for (var j = 0; j < months.length; j++) {
    var m = months[j];
    var gx = j * groupW + groupW / 2;
    var ih = max > 0 ? (m.income / max) * (height - 44) : 0;
    var eh = max > 0 ? (m.expense / max) * (height - 44) : 0;
    parts.push('<rect x="' + (gx - barW - 3).toFixed(1) + '" y="' + (height - 26 - ih).toFixed(1) +
      '" width="' + barW + '" height="' + ih.toFixed(1) + '" rx="3" fill="#1d7a4f"><title>' + m.label + ' income: $' + m.income.toFixed(0) + '</title></rect>');
    parts.push('<rect x="' + (gx + 3).toFixed(1) + '" y="' + (height - 26 - eh).toFixed(1) +
      '" width="' + barW + '" height="' + eh.toFixed(1) + '" rx="3" fill="#b3261e"><title>' + m.label + ' spending: $' + m.expense.toFixed(0) + '</title></rect>');
    parts.push('<text x="' + gx.toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" font-size="12" fill="#1c2b22">' + m.label + '</text>');
    parts.push('<text x="' + (gx - barW / 2 - 3).toFixed(1) + '" y="' + (height - 32 - ih).toFixed(1) + '" text-anchor="middle" font-size="11" fill="#1d7a4f">$' + m.income.toFixed(0) + '</text>');
    parts.push('<text x="' + (gx + barW / 2 + 3).toFixed(1) + '" y="' + (height - 32 - eh).toFixed(1) + '" text-anchor="middle" font-size="11" fill="#b3261e">$' + m.expense.toFixed(0) + '</text>');
  }
  parts.push('<text x="4" y="14" font-size="12" fill="#1d7a4f">■ Income</text><text x="84" y="14" font-size="12" fill="#b3261e">■ Spending</text>');
  return '<svg class="chart-svg" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Income versus spending by month">' + parts.join("") + '</svg>';
}
