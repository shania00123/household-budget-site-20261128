// Small SVG chart builders for Runway Budget. Pure string functions:
// they take numbers and return inline SVG markup, no canvas, no network.

import { money } from "./store.js";

function scale(value, min, max, from, to) {
  if (max === min) return (from + to) / 2;
  return from + ((value - min) / (max - min)) * (to - from);
}

// December projected-balance line with the lowest point labelled.
export function runwayChart(points, lowest) {
  const width = 640;
  const height = 124;
  const padLeft = 56;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 22;
  const balances = points.map((p) => p.balance);
  const min = Math.min(...balances, 0);
  const max = Math.max(...balances);
  const x = (day) => scale(day, 0, 31, padLeft, width - padRight);
  const y = (bal) => scale(bal, min, max, height - padBottom, padTop);
  const line = points.map((p) => x(p.day).toFixed(1) + "," + y(p.balance).toFixed(1)).join(" ");
  const area = padLeft + "," + (height - padBottom) + " " + line + " " + (width - padRight) + "," + (height - padBottom);
  const zeroY = y(0);
  const lowX = x(lowest.day);
  const lowY = y(lowest.balance);
  const labelX = Math.min(Math.max(lowX - 70, padLeft), width - 180);
  return (
    '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="December projected balance chart" class="chart">' +
    '<polygon points="' + area + '" fill="#0e7c6b" opacity="0.14"></polygon>' +
    '<line x1="' + padLeft + '" y1="' + zeroY + '" x2="' + (width - padRight) + '" y2="' + zeroY + '" stroke="#b7c9c2" stroke-dasharray="4 4"></line>' +
    '<polyline points="' + line + '" fill="none" stroke="#0e7c6b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>' +
    '<circle cx="' + lowX + '" cy="' + lowY + '" r="5" fill="#c2410c"></circle>' +
    '<text x="' + labelX + '" y="' + Math.min(lowY + 22, height - padBottom - 4) + '" class="chart-label chart-low">Lowest: ' + money(lowest.balance) + " on Dec " + lowest.day + "</text>" +
    '<text x="' + padLeft + '" y="' + (padTop - 6) + '" class="chart-label">' + money(max) + "</text>" +
    '<text x="6" y="' + (zeroY + 4) + '" class="chart-label">$0</text>' +
    '<text x="' + padLeft + '" y="' + (height - 8) + '" class="chart-label">Dec 1</text>' +
    '<text x="' + (width - 52) + '" y="' + (height - 8) + '" class="chart-label">Dec 31</text>' +
    "</svg>"
  );
}

// Horizontal category bars for the selected month.
export function categoryBars(totals, ceilings) {
  const rows = Object.keys(totals)
    .map((name) => ({ name, spent: totals[name], ceiling: ceilings[name] || 0 }))
    .sort((a, b) => b.spent - a.spent);
  const max = Math.max(...rows.map((r) => Math.max(r.spent, r.ceiling)), 1);
  return rows
    .map((r) => {
      const pct = Math.round((r.spent / max) * 100);
      const over = r.ceiling > 0 && r.spent > r.ceiling;
      const warn = !over && r.ceiling > 0 && r.spent >= r.ceiling * 0.85;
      const cls = over ? "bar-fill over" : warn ? "bar-fill warn" : "bar-fill";
      return (
        '<div class="bar-row"><span class="bar-name">' + r.name + '</span>' +
        '<span class="bar-track"><span class="' + cls + '" style="width:' + pct + '%"></span></span>' +
        '<span class="bar-amount">' + money(r.spent) + "</span></div>"
      );
    })
    .join("");
}

// A slim progress bar used for savings goals.
export function goalBar(pct) {
  const clamped = Math.max(0, Math.min(100, pct));
  return '<span class="goal-track"><span class="goal-fill" style="width:' + clamped.toFixed(1) + '%"></span></span>';
}
