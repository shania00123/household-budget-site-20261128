# Runway Budget — know what today can spend

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/shania00123/household-budget-site-20261128/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/shania00123/household-budget-site-20261128/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Bounty: [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Runway Budget answers one question for a household: **what is safe to spend today?**

The worked example follows June & Marcus Hartley and their twins Bea & Leo (7)
through Sep–Nov 2026. Every figure on the site — income, spending, savings rate,
category bars, the December runway and the daily safe-to-spend pool — is computed
from the ledger entries, so editing an entry, a ceiling or a goal updates the
whole site at once.

## Views

- **Today** — "Safe to spend today: $X a day" with the full arithmetic
  (December income − bills − essentials − goal set-asides = free pool ÷ 31),
  checking balance and days of essentials covered, next payday, emergency-fund
  months, KPI cards, a December projected-balance runway chart with its lowest
  point labelled, category spending bars, next bills and latest entries.
- **Plan & goals** — planned vs actual for 12 categories with editable ceilings
  (amber at 85%, red past the ceiling), a 50/30/20 check, a "Can we afford it?"
  checker that names the goal a too-big purchase would delay, and four savings
  goals with Add $25 / Take $25.
- **Ledger & bills** — add, search and delete entries, a December bill calendar
  with Mark paid toggles, and an avalanche debt-payoff slider showing months
  saved and interest saved versus minimums.

Hash routes: `#today`, `#plan`, `#ledger`. A month picker switches between
Sep, Oct and Nov 2026. Edits persist in `localStorage`; "Restore the worked
example" in the footer resets everything.

## Run it

Static site, no build step, no network requests. Serve the `app/` folder:

```sh
node serve.ts
# open http://localhost:8080
```

Or open `app/index.html` directly in a browser.

## Structure

- `app/index.html` — page shell, navigation, month picker, footer.
- `app/main.js` — routing and events; lazy-loads `views.js` via `import()`.
- `app/views.js` — the three views as state-to-HTML functions.
- `app/store.js` — state, persistence and all money maths.
- `app/charts.js` — small SVG chart builders.
- `app/data.js` — the Hartley worked-example seed data.
- `app/style.css` — teal/green theme, phone layout included.

## Screenshots

See `screenshots/` and `shots.json`: Today (cover), Plan, Ledger at 1280×800,
plus Today on a 390×844 phone.

## License

MIT — see `LICENSE`.
