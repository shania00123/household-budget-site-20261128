// Runway Budget entry point. Keeps the first load small: state and routing
// live here, the heavier views module is lazy-loaded with import().

import { loadState, resetState, saveState } from "./store.js";

let state = loadState();
let viewsModule = null;

function currentRoute() {
  const hash = window.location.hash.replace("#", "");
  if (hash === "plan" || hash === "ledger") return hash;
  return "today";
}

function markActiveNav(route) {
  for (const link of document.querySelectorAll("[data-nav]")) {
    link.classList.toggle("active", link.getAttribute("data-nav") === route);
  }
}

async function render() {
  if (!viewsModule) viewsModule = await import("./views.js");
  const route = currentRoute();
  markActiveNav(route);
  const app = document.getElementById("app");
  app.innerHTML = viewsModule.renderRoute(state, route);
  bindViewEvents(route);
  const picker = document.getElementById("month-picker");
  if (picker) picker.value = state.month;
}

function update(mutator) {
  mutator(state);
  saveState(state);
  render();
}

function bindViewEvents(route) {
  if (route === "plan") bindPlanEvents();
  if (route === "ledger") bindLedgerEvents();
}

function bindPlanEvents() {
  for (const input of document.querySelectorAll("[data-ceiling]")) {
    input.addEventListener("change", () => {
      const name = input.getAttribute("data-ceiling");
      const value = Math.max(0, Number(input.value) || 0);
      update((s) => {
        s.ceilings[name] = value;
      });
    });
  }
  const afford = document.getElementById("afford-input");
  if (afford) {
    afford.addEventListener("change", () => {
      const value = Math.max(0, Number(afford.value) || 0);
      update((s) => {
        s.affordAmount = value;
      });
    });
  }
  for (const button of document.querySelectorAll("[data-goal-add]")) {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-goal-add");
      update((s) => {
        const goal = s.goals.find((g) => g.id === id);
        if (goal) goal.saved = Math.min(goal.target, goal.saved + 25);
      });
    });
  }
  for (const button of document.querySelectorAll("[data-goal-take]")) {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-goal-take");
      update((s) => {
        const goal = s.goals.find((g) => g.id === id);
        if (goal) goal.saved = Math.max(0, goal.saved - 25);
      });
    });
  }
}

function bindLedgerEvents() {
  const form = document.getElementById("add-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const label = String(data.get("label") || "").trim();
      const amount = Math.max(0, Number(data.get("amount")) || 0);
      const category = String(data.get("category") || "Groceries");
      if (!label || amount <= 0) return;
      update((s) => {
        s.entries.push({ id: "e" + s.nextId++, date: s.month + "-15", label, amount, kind: "expense", category });
      });
    });
  }
  const search = document.getElementById("search-input");
  if (search) {
    search.addEventListener("input", () => {
      state.search = search.value;
      saveState(state);
      render().then(() => {
        const again = document.getElementById("search-input");
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      });
    });
  }
  for (const button of document.querySelectorAll("[data-delete]")) {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-delete");
      update((s) => {
        s.entries = s.entries.filter((e) => e.id !== id);
      });
    });
  }
  for (const button of document.querySelectorAll("[data-bill-toggle]")) {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-bill-toggle");
      update((s) => {
        s.paidBills[id] = !s.paidBills[id];
      });
    });
  }
  const slider = document.getElementById("debt-slider");
  if (slider) {
    slider.addEventListener("input", () => {
      state.extraDebt = Number(slider.value) || 0;
      saveState(state);
      render();
    });
  }
}

function bindShellEvents() {
  const picker = document.getElementById("month-picker");
  if (picker) {
    picker.addEventListener("change", () => {
      update((s) => {
        s.month = picker.value;
      });
    });
  }
  const restore = document.getElementById("restore-example");
  if (restore) {
    restore.addEventListener("click", () => {
      state = resetState();
      render();
    });
  }
  window.addEventListener("hashchange", render);
}

bindShellEvents();
render();
