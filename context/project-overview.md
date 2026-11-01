## Trading-Journal — Project Specifications

📓 Trade Journal for prop-firm futures traders

---

## 📌 Problem (Core Idea)

Prop-firm futures traders lose money for reasons that have nothing to do with their
setup being wrong:

- Trades logged in a spreadsheet that never gets reviewed
- Screenshots buried in a phone camera roll
- Confluences remembered, not recorded, so nobody knows which ones actually pay
- Missed setups forgotten entirely, so the same hesitation repeats
- Prop firm rules scattered across FAQs, T&Cs and Discord threads that contradict each other
- Journaling abandoned after two weeks because nothing rewards the habit

The result is **no feedback loop**: a trader with 200 trades and no data about them
is a trader on trade one.

➡️ **This app turns journaling into a habit with a scoreboard, and the scoreboard
never rewards profit.**

---

## 🧑‍💻 Users

| Persona | Needs |
| --- | --- |
| Funded / evaluation trader | Log fast, see whether the edge is real, stay inside firm rules |
| Consistency builder | A streak and a score that reward showing up, not winning |
| Multi-account trader | Separate demo, evaluation, backtest and live accounts, one journal |
| Habit builder | Badges and a consistency score that reward showing up |

---

## ✨ Core Features

### A) Trades & Missed Setups

Every entry is either **taken** or **missed**. A missed setup counts for streak and
badges and is excluded from every P&L, win rate and R figure.

Fields per trade: date, instrument, contracts, accounts it belongs to, entry/exit
time, session, direction, setup type, entry model, entry / exit / stop price, MFE and
MAE in R, points captured, P&L override, result, grade, felt, by-the-book flag, notes,
screenshots, links.

**By the book** is an optional assessment of whether a taken trade followed the
trader's own plan and rules. Unanswered, Yes and No are distinct values. New trades
start unanswered; editing preserves the answer and lets the trader clear it.

**Post-exit MFE** is a separate manual field, shown only when a stop price is set. It
cannot be derived, because deriving it would need price data after the exit and market
data is out of scope.

P&L and R multiple are derived live from the prices and the instrument's point value,
and stay editable.

### A2) Accounts

The user creates and names their own accounts — for example Demo, Propfirm-Eval,
Propfirm-Eval-2, Backtesting, Live. Names are free text, there is no fixed list, and
accounts can be renamed, reordered and archived.

Every trade is assigned to **one or more** accounts. Assigning one trade to several
accounts is the copy-trading case: the same execution ran on several accounts at once.
A trade must belong to at least one account.

Each account carries one switch, **Practice account** (`is_practice`), off by default.
On means the account is for practice — Backtesting, Demo — and its entries no longer
feed streak, consistency score or badges. It is a plain toggle in
account settings, set per account and changeable at any time — except that an account
with ledger entries cannot be switched to practice, because ledger money belongs to real
accounts only (`docs/adr/0002`). The account name stays
free text; nothing is ever inferred from what an account is called, because a user may
well name a live account "Backtest results".

Consequences that follow from this and are not optional:

- **Account selector** in the app shell, remembered per user. "All accounts" means all
  real accounts; a practice account is only ever visible when selected on its own.
  The selector is also the journal list's account filter — the list has no second
  one. Plus "By account" as an eleventh analytics dimension.
- **Import** asks which account(s) a file's rows belong to before the preview is
  confirmed.
- **Settings** holds account management and the default account selection for new
  trades, replacing the old default account count.
- **Archiving is the only way out while trades exist.** Archiving keeps every trade and
  all history, and the account disappears from pickers. Hard deletion is offered only
  for an account with zero assigned trades and zero ledger entries (ledger spec). Since a trade must always have at least one
  account, there is no path that leaves an orphan and no destructive surprise.

### B) Confluences & Mistakes

Tag taxonomy in six groups — Session, Volume Profile, ICT, Derived, Continuation,
Other — plus a Mistakes list (chased entry, moved stop, cut winner early, oversized,
no confluence, traded news, revenge trade, broke daily limit, traded outside session,
ignored higher timeframe). Both are join tables so they aggregate properly.

### C) Screenshots & Links

**Uploads:** up to three screenshots per trade, resized to 1600px and compressed in the
browser before upload. Private to the account, served through signed URLs only.

**Links:** any number of external URLs per trade with an optional label — a TradingView
snapshot, a chart layout, a recorded review. Stored as a URL, never fetched or embedded
server-side, opened in a new tab. HTTPS only.

Both are optional, and both count toward journaling completeness in the consistency
score. A trade may have neither, either or both.

### D) CSV Import

**Export** is always the whole journal, never the current view: one row per trade,
assigned accounts as a semicolon-separated column, plus an `is_practice` column so the
real/practice split survives a re-import. An export that depends on a UI filter is not
a backup.

**Import** takes a broker, prop platform or TradingView export. Shape is auto-detected (round-trip rows,
individual fills, TradingView trade list). File or paste, up to 2000 rows, nothing
saved until the preview is confirmed. Imports are grouped into batches and can be
undone; a batch removal deletes only untouched imported trades, and anything since
enriched by hand is kept. Sessions can be derived from entry time, never overwriting a
session the user picked.

### E) Dashboard

Net P&L, win rate, trades logged, profit factor, expectancy, max drawdown, avg winner,
avg loser, avg R, current streak, best day, worst day, today. Plus logging streak,
consistency score, badge count, a P&L calendar heatmap, recent trades,
and the pre-market plan with an optional end-of-day review.

### F) Analytics

Aggregation across eleven dimensions: account, setup type, entry model, session,
instrument, weekday, hour of day, confluence, emotional state, execution grade,
mistake. Each with
trades, win rate, net P&L and avg R. Plus hold time, risk calibration from MFE/MAE,
exit efficiency from post-exit MFE, and a separate missed-setups section that touches
no P&L number.

### G) Progress

Streak, consistency score, twelve badges in four categories (Getting started, Volume,
Streaks, Craft). All of it is personal — nothing is ranked against other users and
nothing is published.

### H) Prop Firm Rules

15 firms with 2026 rule sets, one program per account size of each firm's existing
product lines, 18 rule fields each. Size first, one card per program at that size,
search and tag chips, the firm's page with all rules in a sheet, compare of up to three
programs, firm website link and a "last verified" date.

**Source of record: `context/PropFirmsData.md`.** Curated by hand, no API. The app
never invents a rule; if a field is unknown it says so, and conflicts between a firm's
own pages are carried through as text rather than resolved.

Loaded by an **idempotent seeder** (`pnpm db:seed:propfirms`) that parses the file and
upserts by firm plus program, re-runnable any time, taking `last_verified_at` from the
file. Not a migration, because rules change when firms change them and migrations
should stay immutable. Not read at build time, because the page needs search and
filtering, and that is database work. Two clean-up items before
seeding: four of the fifteen blocks have lost their firm name, and the headings use
`##Name` without a space so they do not parse as markdown.

A program no longer in the file is marked discontinued at the next seed: it leaves the
catalogue, stays linkable, and a linked account shows it as no longer sold. A monthly
data refresh keeps the file current (`operations.md` → Prop firm data refresh).

### I) Econ Calendar

This week / next week / both, high-impact filter, currency, forecast and previous value.

**Times render in the signed-in user's own timezone.** It is stored on `users`,
prefilled from the browser when the account is created, and changeable in settings, so
the calendar follows the person and not the device they happen to be on. This is the
only place a timezone is applied: trade entry and exit times are the user's chart clock
and stay unconverted.

**Source: the weekly Forex Factory JSON feed**, whose two endpoints map exactly onto
the "this week" and "next week" tabs. It is free and field-for-field what the UI needs,
but it is unofficial and carries no guarantee. Two consequences that are part of the
design, not caveats:

- The cron job writes into `econ_events`. **The app never calls the feed at request
  time**, so a feed outage costs freshness, never a page.
- The fetch and parse live behind an adapter in `src/lib/econ/`. If the feed changes
  shape or disappears, one file is replaced and nothing else moves.

### J) Settings

Profile, immutable username, Discord handle, account management (create, rename,
reorder, archive, practice toggle, set default for new trades), password change, TOTP
two-factor, timezone, interface language (Decisions → Interface language), CSV export,
account deletion. The theme is not a setting here: it is picked per device from the
sidebar (Decisions → Light mode).

---

## 📊 The Rules (Product Core)

> These are the product, not implementation details. They live in tested, DB-free
> modules under `src/domain/`.

**Streak.** A logged day is a trading day with at least one entry, taken or missed.
Counting requires logging within 48h of the trade date; later backfills count for
every other stat and for trade-count badges, but never manufacture a streak. Saturdays
are skipped. Sunday belongs to the new week because Globex opens Sunday evening, so a
Sunday-dated trade lands on Monday. One grace day per calendar month; a second skipped
weekday in the same month breaks the streak. Today never counts against the user until
it is over.

**Consistency score.** Monthly, out of 100 — showing up 40, journaling completeness 20,
plan adherence 25, review habit 15. Entries are averaged **per day first**, so twenty
trades in one day count exactly as much as one. P&L, win rate and R affect nothing.

**Accounts.** Figures default to all accounts combined and are switchable to a single
account.

- **Practice accounts are excluded from every combined figure**, not only from Net P&L.
  "All accounts" means all real accounts. Money, counts, calendar, equity curve, streak,
  score and badges all ignore them. A practice account's numbers are
  visible only when that account is selected on its own, and then they are complete.
  A mixed "real plus practice" view is deliberately not offered — one number that
  blends real and simulated results is worse than no number.
- **Money multiplies per account.** A trade assigned to several accounts is one
  copy-trading execution, so Net P&L, best and worst day, max drawdown and the equity
  curve count it once *per assigned account*. In the combined view the multiplier counts
  only the real accounts it is assigned to, so adding a practice account to an existing
  trade never moves a single figure. Filtered to one account, the per-account value is
  used with no multiplication.
- **Counts do not multiply.** Trades logged, win rate, avg R, hold time and MFE/MAE
  treat it as one trade, because it was one decision.
- **Nothing disappears silently.** A trade logged only to practice accounts still exists
  in the journal, keeps its notes, screenshots and links, and is fully editable. In the
  combined journal view it is hidden with a visible count and a one-click way to show
  it, so a saved entry is never simply absent.

**Currency.** Trades are stored in USD. Figures are shown in the currency of the
accounts they cover (decided 2026-09-24/25, display-currency): a selected account in its
own, "All accounts" in the one currency every real account shares — archived ones
included — else USD. A trade whose file reported its P&L in that currency shows exactly
that amount (`pnl_source`); any other trade is its USD P&L divided by the ECB rate of its
trade date — the last stored rate on or before it, without a seven-day limit, the
earliest stored one for a trade older than all of them. Rounded per trade, then summed.
The CSV export and prop firm limits stay in USD.

---

## 🗄️ Data Model (Rough Draft)

> Starting point, **will evolve**. The Drizzle schema lives in `src/db/schema/`.

```sql
users                (id, username UNIQUE, display_name, discord_username,
                      timezone,
                      selected_account_id NULL,   -- remembered account selector,
                                                   -- NULL = "All accounts"
                      email UNIQUE,   -- placeholder <username>@users.invalid,
                                      -- never shown, never mailed (P2.1)
                      display_username, email_verified, image,
                      two_factor_enabled, created_at, updated_at)
                      -- also Better Auth's user table; credentials and TOTP
                      -- live in auth_accounts / auth_two_factors, sessions in
                      -- auth_sessions (src/db/schema/auth.ts)

accounts             (id, user_id, name, sort_order,
                      is_default_for_new_trades BOOLEAN,
                      is_practice BOOLEAN DEFAULT false,
                      archived_at NULL, created_at)
                      -- name is user-supplied free text, no fixed types
                      -- is_practice on = practice account: excluded from every
                      --   combined figure, visible only when selected alone

trade_accounts       (trade_id, account_id)
                      -- one trade can belong to several accounts (copy trading)
                      -- at least one row per trade, enforced in the domain layer

instruments          (id, symbol, name, asset_class, profit_currency,
                      point_value NUMERIC(12,4), tick_size NUMERIC(12,5))
                      -- asset_class: future · index · forex · metal · commodity · crypto
                      -- profit_currency: what points × quantity × point value is in

trades               (id, user_id, trade_date DATE, instrument_id,
                      taken BOOLEAN,                 -- false = missed setup
                      contracts INT,
                      entry_time TIME, exit_time TIME,   -- chart clock, never converted
                      session, direction, setup_type, entry_model,
                      entry_price NUMERIC(12,4), exit_price NUMERIC(12,4),
                      stop_price NUMERIC(12,4),
                      mfe_r NUMERIC(8,2), mae_r NUMERIC(8,2), post_exit_mfe_r NUMERIC(8,2),
                      points NUMERIC(12,4), pnl_override NUMERIC(14,2),
                      result, grade, felt, by_the_book BOOLEAN, notes TEXT,
                      import_batch_id NULL, created_at, updated_at)

confluence_tags      (id, group, label)
trade_confluences    (trade_id, confluence_tag_id)
mistake_tags         (id, label)
trade_mistakes       (trade_id, mistake_tag_id)
trade_screenshots    (id, trade_id, storage_key, sort_order)   -- max 3, private
trade_links          (id, trade_id, url, label NULL, sort_order) -- https only

daily_notes          (id, user_id, note_date DATE, premarket_plan, eod_review)

import_batches       (id, user_id, filename, row_count, created_at)

badge_defs           (id, key, category, title, description)
user_badges          (user_id, badge_def_id, earned_at)
monthly_scores       (user_id, month, score, showing_up, completeness,
                      plan_adherence, review_habit)

prop_firms           (id, name, website, last_verified_at)
prop_firm_programs   (id, firm_id, name, account_size, profit_target,
                      max_drawdown, daily_loss_limit, min_trading_days,
                      consistency_rule, consistency_when_funded, news_trading,
                      overnight, copy_trading, first_payout, payout_cycle,
                      max_payout_cycle, profit_split, live_program, scaling,
                      end_of_day_rule, notes)

econ_events          (id, occurs_at TIMESTAMPTZ, currency, title, impact,
                      forecast, previous)
fx_rates             (currency, rate_date DATE, rate_vs_usd)
```

Two decisions worth stating once: a missed setup is `trades.taken = false`, not a
second table; confluences use a join table, not a JSON column, because "By confluence"
in Analytics is a real `GROUP BY`.

---

## 🧱 Tech Stack

Decided. Pinned versions and the reasoning behind each line live in
`context/coding-standards.md`. Do not upgrade a line except in its own commit.

| Category | Choice |
| --- | --- |
| Framework | **Next.js 16.3** (App Router) |
| Language | TypeScript 7.0 |
| UI | React 19.2 |
| Database | PostgreSQL 18 |
| ORM | Drizzle 0.45 + drizzle-kit 0.31 |
| Auth | Better Auth 1.7 (username, password, TOTP) |
| CSS/UI | Tailwind CSS v4 + shadcn/ui (Radix) |
| Charts | Recharts 3 |
| Motion | motion 13.2 (ex framer-motion) |
| Forms | React Hook Form + Zod, schema shared with the server |
| File storage | Local disk (dev) → Cloudflare R2 (prod, no egress fees) |
| DB hosting | Local Postgres 18 (dev) → Neon (prod) |
| Jobs | Route handlers under `/api/cron/*` + Vercel Cron |
| FX rates | frankfurter (ECB reference rates, no key) |
| Econ calendar | Weekly Forex Factory JSON feed, cached in `econ_events` |
| Lint / format | Biome 2.5, not ESLint — see coding standards |
| Testing | Vitest for domain rules, Playwright for flows |
| Local dev | Postgres 18 locally, seeded single user, no auth |
| Deployment | Vercel (phase 2) |
| Monitoring | Later |

### Why Next.js and not Laravel

The New Trade form derives P&L and R **live while typing**, which has to run in the
browser. Persistence, CSV import and every analytics aggregation need the same
calculation on the server. With a PHP backend that arithmetic exists twice, in two
languages, in the most correctness-critical function of a P&L tool. Here the client
component and the server action import the same `src/domain/pnl.ts`. One
implementation, one test suite. Same for validation: one Zod schema for form and
action.

Laravel would have been the better answer for extending the existing app. That option
is closed by decision — see Not Building.

### What Next.js does not hand us for free

Four things a Laravel backend would have brought structurally, written down here so
they do not get forgotten:

1. **Jobs** — three cron route handlers (FX daily, econ sync, month close), protected
   by a secret header, runnable locally via `pnpm job:*`.
2. **Ownership** — every query filters by the current user, and `account_id` values
   from the client are verified against them. Public route exceptions are limited to
   those in `coding-standards.md` → “Visibility”; journals remain private.
3. **Money** — integer minor units in the domain, `numeric` in the database, no
   `number` arithmetic on money, property-based tests on `pnl.ts`.
4. **Import** — parsed client-side for the preview, written server-side in a chunked
   transaction. A background job only if a function limit is actually hit.

---

## 💰 Monetization

**Open question — nothing decided.** The feature set is community-shaped (badges,
badges) with no pricing, plan or billing surface
anywhere. Do not build billing, plan limits or a payment provider until this section
says otherwise.

---

## 🎨 UI / UX

**Defined in `context/Design.md`.** That document is authoritative for anything
visual; nothing here overrides it. The screenshots are reference material for scope
and information density, not a design spec.

Its governing rule, because it constrains features and not only styling:

> **Money is shown, never rewarded.**

Streak, consistency, badges, by-the-book and reviews are process metrics: they carry
the one process colour, and only a process moment (a badge earned, a streak extended,
a review written) gets expressive animation, in proportion to the moment. Net P&L,
average winner and loser, expectancy, best and worst day and drawdown are money
metrics: sign colour and nothing else — no glow, no highlight, no celebration. Feedback
confirms the action ("Trade logged"), never the outcome, so a winning and a losing
trade are confirmed alike. Rule limits and the practice-account marker are amber and
calm. A profitable day triggers nothing.

Also settled there and load-bearing elsewhere:

- **Dark first.** Dark is the default; Light is a second palette of the same design.
- **Monospace numerals** with tabular figures for every number, so columns align.
- Colours are `@theme` tokens; no hex or `rgba()` literal in a component.
- A **practice account is marked permanently** while selected, because its numbers
  render in the same green and red as real money: an amber fog over the content area
  and the amber stripe on the account.
- Responsive web only. A sidebar of three groups (Daily, Review, Set up) behind login;
  route exceptions are defined in `coding-standards.md` → “Visibility”.
- Empty states carry the rules, since a new account has no data to show.

---

## 🔌 Architecture

```mermaid
graph TD;
  Browser[React 19 client] <--> Next[Next.js 16 · RSC + Server Actions]
  Next --> PG[(PostgreSQL 18 · Drizzle)]
  Next --> Store[(Screenshot storage · signed URLs)]
  Cron[Vercel Cron] --> Jobs["/api/cron/*"]
  Jobs --> FX[frankfurter FX]
  Jobs --> Econ[Econ calendar source]
  Jobs --> PG
```

---

## 🔐 Auth Flow

```mermaid
flowchart LR
  User --> Login[Username + password]
  Login --> TOTP{2FA enabled?}
  TOTP -->|yes| Code[6-digit code]
  TOTP -->|no| Session
  Code --> Session
  Session --> App[Journal]
```

User data requires a session and ownership checks. The complete route exceptions and
their protections are in `coding-standards.md` → “Visibility”. No public journal token.

Application code reaches the current user through `getCurrentUser()`, backed by Better
Auth. Components and queries do not read sessions directly; the proxy and auth
infrastructure perform their own checks.

---

## 🔥 Consistency Flow

```mermaid
flowchart TD
  Entry[Trade or missed setup logged] --> Within48h{Within 48h?}
  Within48h -->|yes| Streak[Streak + all stats]
  Within48h -->|no| StatsOnly[Stats + volume badges only]
  Streak --> Score[Monthly consistency score]
  StatsOnly --> Score
  Score --> Badges
```

---

## 🗂️ Development Workflow

See `context/ai-interaction.md` for the full loop. Short version: document the feature
with its "Do not build" list, branch, implement, pass typecheck + domain tests +
build, verify in the browser, ask before committing, record in history.

One branch per feature: `feature/[name]` or `fix/[name]`.

Context files: `project-overview.md` (this file), `project-structure.md`,
`coding-standards.md`, `ai-interaction.md`, `Design.md`,
`PropFirmsData.md`.

---

## 🧭 Roadmap

### **Phase 0 — before code**

- ~~`Design.md` written and agreed~~ — done
- `PropFirmsData.md` cleaned up (missing firm names, heading format)
- Scaffold and reconcile the command list in `CLAUDE.md` with the real `package.json`

### **Phase 1 — local, no auth**

- Instruments and point values
- Accounts: create, rename, reorder, archive, default for new trades
- Trades and missed setups, full form with derived P&L and account assignment
- Trade links (TradingView and similar), screenshots on local disk
- Journal list with filters and expandable rows
- Dashboard KPIs, calendar, pre-market plan and review
- Analytics dimensions
- Progress: streak, score, badges
- Prop firm rules seeded from `PropFirmsData.md`
- CSV import with preview and batch undo, CSV export

### **Phase 2 — Vercel, with auth**

- Better Auth: username, password, TOTP, account deletion
- Screenshots on object storage with signed URLs
- Econ calendar sync, FX rate job, month-close job (monthly score snapshot)

### **Phase 3 — after account-settings-redesign**

Decided 2026-10-18. Ordered by correctness, then usability, then dependencies; one spec
and branch per item. Terms in `GLOSSARY.md`.

1. **FX fetch coverage (bugfix).** Store the date ranges actually fetched per currency;
   a date is settled only inside a fetched range. Fixes the `datesNeedingFetch` gap
   under Open Questions. Fixed and merged 2026-10-18.
2. **Mobile app shell.** Below `lg`: a top bar with page title, the always-visible
   account selector (practice edge stripe included) and a menu button that opens the
   existing sidebar as a drawer. Built and merged 2026-10-19.
3. **Ledger.** Own page `/ledger`, an eighth nav item. A ledger entry belongs to the user
   and optionally to one real account, never a practice account. Two kinds: expense
   (evaluation, reset, activation, subscription, data, other) and payout, entered by
   hand, stored in USD, shown per the display-currency rule. The ledger net is never
   combined with trading P&L (`docs/adr/0002`). Built and merged 2026-10-19.
4. **Account ↔ prop firm program link.** Real accounts only. The user enters the account
   rules when linking, with the program's rule text as reference (`docs/adr/0001`).
   v1 checks profit target, max drawdown (static or EOD trailing, optional lock level;
   intraday trailing is shown as not checkable), daily loss limit, consistency percentage
   and minimum trading days. An attempt runs from the evaluation start or the latest
   reset expense (a free reset is logged at $0); payouts lower the balance for rule
   checks. Days are trading days as in the streak rule; copy trades count per account,
   unmultiplied. A funded account is its own account with its own rules — no phase
   field, no automatic archiving. A "Rule status" card (ok, close in amber, breached in
   red) shows on the dashboard only when exactly one linked account is selected; detail
   lives in account settings. No push notifications, no celebration, no score effect.
   Overnight and news flags stay deferred. Built and merged 2026-10-20.
5. **Weekly review.** A review week runs Sunday to Friday in `users.timezone`. Three free
   text fields (what worked, what did not, focus next week) beside a read-only summary
   over all real accounts: logged days, by-the-book share, top three mistakes, missed
   setups and Net P&L as a neutral figure. Belongs to the user, not an account. No effect
   on the consistency score; a badge is decided in its own spec. Built and merged
   2026-10-20.

### **Future**

- Landing page — the only public surface, own document

---

## 🚫 Not Building

- **The existing Laravel/Inertia trading journal is out of scope.** This is a ground-up
  rebuild. Do not read from it, copy code or schema out of it, migrate its data, or
  modify it in any way. The only artefacts carried over are `PropFirmsData.md` and the
  screenshots, both as reference material.
- **No sharing of any kind.** No public links, no member-to-member shares, no
  leaderboard, no `/shared` route, no read-only views. The journal is visible to its
  owner and to nobody else. If this ever returns it needs a dedicated read model, so it
  is a feature and not a toggle. The seeded demo account is the one exception
  (Decisions → Demo account).
- **No public journal data.** Route exceptions are defined in
  `coding-standards.md` → “Visibility”. A fuller landing page requires its own design
  and review; the existing front page only offers sign-in and registration.
- **No raffle, no prizes, no rewards outside the app.** Streak, score and badges are the
  whole feedback loop, and all three are self-contained.
- No native mobile app — responsive web only
- No broker API integration; trades arrive by hand or CSV
- No live market data, price feeds or charts
- No automated trading, signals or trade suggestions
- No billing or payment provider
- No AI features
- No Redis or queue infrastructure beyond what Phase 1 needs
- Nothing under "Do not build" in the active spec `.scratch/<feature>/spec.md`

---

## ✅ Decisions

All settled 2026-09-08 unless noted otherwise. Reopen one by editing this section, not
by picking a different answer while coding.

- **Stack** — Next.js, ground-up rebuild, local first, Vercel later.
- **Accounts** — user-created and freely named; figures default to all accounts and are
  switchable to one; money counts per assigned account, counts do not.
- **Practice accounts** — the `is_practice` toggle excludes an account from every
  combined figure, and its numbers are visible only when it is selected alone.
- **Account deletion** — archive only while trades or ledger entries exist; hard delete
  only at zero assigned trades and zero ledger entries.
- **Econ calendar** — weekly Forex Factory JSON feed, unofficial, always read from
  `econ_events`, fetch and parse behind an adapter.
- **Econ calendar weeks and sync** (2026-09-28, econ-calendar) — the page opens on
  "Today", the user's calendar day in `users.timezone`; the week tabs are the feed
  weeks, Sunday to Sunday `America/New_York`, not weeks in the user's zone; times and
  day headings are the user's zone. A past event stays listed, dimmed and struck
  through, decided at request time. `job:econ` runs once a day (Vercel Cron, 06:00
  UTC) and replaces the whole table with both feed weeks in one transaction, or writes
  nothing when a fetch fails. Next week's file answers 404 until Forex Factory
  publishes it mid-week; that is "not published yet", not a failure. Impact is a
  filled folder icon in its own tokens (yellow Low, orange Medium, red High, grey
  Holiday — not the loss red, not the practice amber) plus the word; Holiday events
  are shown, "High impact only" hides them. Reasoning: `context/decisions.md`, the econ-calendar entry.
- **Prop firm rules** — idempotent seeder from `PropFirmsData.md`, not a migration.
- **Post-exit MFE** — separate manual field, shown only when a stop price is set.
- **CSV export** — the whole journal every time, with account and `is_practice` columns.
- **Storage and DB hosting** — Cloudflare R2 and Neon in phase 2. Neon project `tradingjournal` in
  aws-eu-central-1 (PG 18), Vercel functions in fra1; previews run against the fixed Neon
  branch `preview` (2026-09-22, P2.2), reset from production before each rehearsal
  (ADR 0006).
- **Account ↔ prop firm link** — deferred to Future, no column in Phase 1.
- **Sharing** — dropped entirely, including the leaderboard and the raffle.
  Single-owner journal, self-contained feedback loop.
- **Demo account** (2026-10-28, demo-account) — the user `demo`, seeded with made-up
  data (`pnpm db:seed:demo`), may run in production with a shared password so the
  journal can be shown. It is the one exception to "No sharing of any kind": no real
  user's data, no link, no read-only view. On it, changing the password, two-factor,
  deleting the account, signing other sessions out and screenshot uploads are refused;
  nobody can register `demo`. It is reset by hand only. Rules:
  `coding-standards.md` → "Visibility".
- **Timezone** — stored per user, prefilled from the browser, applied only to econ
  events.
- **Account selector memory** — a nullable `selected_account_id` column on `users`,
  not browser storage. `NULL` means "All accounts".
- **Name** — Trading-Journal.
- **Design** — `Design.md` is authoritative. Dark first; Light since 2026-10-29
  (Decisions → Light mode). `motion` 13.2
  planned, with `MotionConfig reducedMotion="user"` mandatory. Missed setups,
  by-the-book and current streak added to the metric panel; "room to daily loss"
  struck, since it needs the deferred prop firm link.
- **"Do not build"** — two lists with two homes: permanent limits under Not Building
  above, the per-branch fence in the active spec `.scratch/<feature>/spec.md`.
- **Fonts** — `next/font/local` with font files vendored in the repo, never
  `next/font/google`. "Self-hosted" means no network request to a third party at all,
  not even once at build time — `next/font/google` still fetches from Google's servers
  during the build even though the browser never does. Source the vendored files from
  the font's official foundry repo (e.g. GitHub releases), not from Google.
- **Postgres driver** (2026-09-09, P0.4) — `postgres` (postgres.js), not `pg` or
  `@neondatabase/serverless`. Not pinned in `coding-standards.md` before this; works
  unchanged against local Postgres 18 and Neon in phase 2.
- **Primary keys** (2026-09-09, P0.4) — integer identity columns
  (`generatedAlwaysAsIdentity()`, the non-deprecated successor to `serial()`)
  project-wide, not UUID. Applies to every table, not only `users`.
- **`users` table scope** (2026-09-09, P0.4) — built with the full draft column set from
  the Data Model section below in P0.4, not deferred to a phase-1 subset. Columns tied
  to features not yet built stay nullable and unused until their slice lands:
  `selected_account_id` has no FK constraint yet (`accounts` doesn't exist),
  `password_hash`/`totp_secret` stay empty until Better Auth. Reasoning and the exact
  slice: `context/decisions.md`, P0.4 entry.
- **Vitest environment loading** (2026-09-12, S5) — `vitest.config.mts` loads
  `.env.local` via a `setupFiles` entry (`vitest.setup.ts`, `process.loadEnvFile`),
  mirroring the `--env-file` flag the `db:*` scripts already use. Without it, `pnpm
  test` never saw `DATABASE_URL`; any test importing `src/db/index.ts` failed at
  import time regardless of whether Postgres was actually running. Project-wide, not
  specific to one slice. Reasoning: `context/decisions.md`, S5 entry.
- **Per-user pages are dynamic** (2026-09-12, S8; moved to the layout 2026-09-13) —
  `src/app/(app)/layout.tsx` carries `export const dynamic = "force-dynamic"`, and route
  segment config in a layout applies to every segment below it. That covers all seven
  pages behind the session at once, including the ones that are still empty and the ones
  that do not exist yet: a new page under `(app)` cannot forget the rule. Individual
  pages therefore do **not** repeat the line.
  Without it, Next 16 prerenders at build time: one user's figures get frozen into the
  bundle, and the build itself needs a reachable database. This is the request-time half
  of the existing "do not enable `cacheComponents`" rule, and it applies to every page
  behind the session, not only to the ones that show money. `src/app/page.tsx` stays
  static — it sits outside `(app)` and reads nothing. Reasoning: `context/decisions.md`,
  S8 and the Dynamic-Rendering fix.
- **Chart colours come from CSS, never from a chart prop** (2026-09-16, Equity-Kurve) —
  a CSS variable does not resolve inside an SVG presentation attribute, so handing a
  token to a Recharts colour prop is silently ignored. Every chart colour, `stop-color`
  on a gradient stop included, is set by a CSS rule on the element from `globals.css`;
  a rule on the element beats its own presentation attribute. That keeps "no colour
  literals in a component" and "no inline styles" intact for charts without an
  exception to either. Details: `context/coding-standards.md`, Charts.
- **A money chart never glows** (2026-09-16, Equity-Kurve) — `Design.md` §4.15 extends
  §1 to charts: an equity or P&L curve gets the semantic colours and nothing else. The
  calendar's exception in §4.8, where a coloured glow encodes density on a small tile,
  does not carry over to a large plotted surface. Applies to every chart still to come,
  Analytics included.
- **A grouping that fans out per account is itself the multiplier** (2026-09-18, S12a) —
  the money rule stays "multiply by the assigned real accounts", with one mechanical
  exception: when a query joins `trade_accounts` and groups by account, each trade
  already contributes one row per account, so that branch sums the **unmultiplied**
  per-trade P&L. Applying the multiplier on top counts a three-account copy-trade nine
  times. The rule is not "By account is special" but "multiply exactly once" — whoever
  writes the next per-account aggregate has to decide which of the two does it, the
  `JOIN` or the expression. First and so far only case:
  `getDimensionBreakdowns` in `src/db/queries/analytics.ts`, pinned by
  `src/db/queries/__tests__/analytics.test.ts`. The shared scope helpers live in
  `src/db/queries/scope.ts`. Details: `context/decisions.md`, S12a.
- **Auth data model** (2026-09-22, P2.1) — `users` is Better Auth's user table, with
  integer ids (`generateId: "serial"`). `password_hash` and `totp_secret` are gone
  (migration 0012): the password hash lives in `auth_accounts`, the encrypted TOTP
  secret and backup codes in `auth_two_factors`, sessions in `auth_sessions`. The app
  has no email; Better Auth requires one, so `users.email` holds the placeholder
  `<username>@users.invalid`, set server-side, never shown and never mailed. Better
  Auth's "account" is a credential, hence the `auth_` prefix — it is never a trading
  account. Details: `context/decisions.md`, P2.1.
- **Deleting a user is a cascade** (2026-09-22, P2.1) — every foreign key onto
  `users.id` carries `ON DELETE CASCADE`, so account deletion is one DELETE and nothing
  is left behind. **A new table with a `user_id` needs the cascade too.** The one key
  without it is `trade_accounts → accounts`, on purpose: an account with trades is
  archived, never deleted. That key is `DEFERRABLE INITIALLY DEFERRED` (hand-written
  migration 0013), so the user cascade can remove the assignments through `trades`
  before the check runs; a plain account delete with trades still fails at commit.
  Pinned by `src/db/queries/__tests__/user-deletion.test.ts`.
- **A `minimumReleaseAgeExclude` entry means the supply-chain guard was bypassed**
  (2026-09-23, P2.2 Storage) — when `pnpm add` writes into that list in
  `pnpm-workspace.yaml`, the package was too freshly published for pnpm's minimum
  release age and pnpm excused it rather than refusing. That is not noise to commit
  along: pick a version that has already aged past the window and reset the file, so
  the guard stays sharp for every later install too. Found with
  `@aws-sdk/client-s3@3.1138.0`, four hours old, which pulled 19 exclusions with it;
  `3.1132.0` installs with none. The rule is about any dependency, not this one.
  Reasoning: `context/decisions.md`, the P2.2 Storage entry.
- **Account currency** (2026-09-24, account-currency) — an account is kept in USD
  (default) or EUR, changeable only while no trade is assigned to it. Trades stay
  stored in USD; an import converts an amount from the account currency exactly once,
  with the ECB reference rate of the trade date.
- **FX rates on demand** (2026-09-24, account-currency) — rates are fetched when an
  import needs them (`ensureFxRates`, only the missing days, upserted into
  `fx_rates`), not by a daily job. This replaces "FX daily" under Jobs for now; a daily
  job is not decided.
- **FX source is frankfurter with `providers=ecb`** (2026-09-24, account-currency) —
  the v2 API blends 98 sources and returns weekend values unless scoped to the ECB, and
  the project specifies ECB reference rates. Reasoning: `context/decisions.md`, the
  account-currency entry.
- **Trade quantity is `numeric(12,4)`** (2026-09-25, ftmo-import) — contracts for a
  future, lots like 1.88 for a CFD. It enters `pnl.ts` scaled like a price, never as a
  float factor; `coding-standards.md` § Money says the same.
- **Cron routes authenticate by secret, not by session** (2026-09-25, ftmo-import) —
  `/api/cron/*` is the fourth exception to "Nothing is shared" in `CLAUDE.md`: Vercel
  Cron calls it without a session, it checks `CRON_SECRET` in constant time and returns
  counts, never user data.
- **An imported value is the user's only once edited by hand** (2026-09-25,
  ftmo-import) — an import that writes its own stop or P&L marks them
  (`stop_imported`, `pnl_source`), and a batch undo may still remove such a trade. A
  hand edit that actually changes the value clears the mark; from then on the trade is
  protected, and the nightly FX correction leaves its P&L alone.
- **An import fills an empty stop, it never changes one** (2026-09-26,
  tradovate-orders-stop) — a re-import that matches an existing trade without a stop
  sets the file's stop (marked `stop_imported`); a stop already on the trade, typed or
  imported, stays. The stop is not a broker-owned field; the guard sits in
  `decideOutcome` and in the writing statement (`stop_price is null`).
- **Nightly FX correction job** (2026-09-25, ftmo-import) — narrows "FX rates on
  demand" above: rates are still fetched when an import needs them, but an import made
  before the ECB publishes the day's rate converts provisionally, and `job:fx` (Vercel
  Cron, 03:00 UTC) converts those trades again once their final rate exists. It fetches
  nothing when no trade is provisional. Reasoning: `context/decisions.md`, the
  ftmo-import entry.
- **The equity curve starts at the starting balance** (2026-09-25, account-balance) —
  replaces "the accumulator starts at 0". An account has an optional starting balance
  in its own currency; a selected account starts at its own, "All accounts" at the sum
  over the real accounts, archived ones included, practice ones never. The starting
  line takes every role the zero line had: colour change, fill boundary, y-domain. A
  foreign balance is converted once when set, at that day's ECB rate, and the rate
  date is stored. Reasoning: `context/decisions.md`, the account-balance entry.
  Since 2026-09-26 (net-pnl-all-time) the curve also plots that balance as its own
  first point, "Start", before the first day moves it.
- **Dashboard Net P&L is all time** (2026-09-26, net-pnl-all-time) — the sum since the
  first trade in the scope, so it equals the curve's last point minus the starting
  balance.
- **The whole dashboard metric panel is all time, except Today** (2026-09-26,
  dashboard-all-time; replaces "every other dashboard metric stays the running
  month"). Win rate, trades logged, profit factor, expectancy, max drawdown, averages,
  avg R, best and worst day, missed setups and by the book run since the first trade in
  the scope. The consistency score, the streak and the P&L calendar are unchanged.
- **Every conversion to USD goes through `convertToUsd`** (2026-09-25,
  account-balance) — `src/lib/fx/convert.ts` fetches the missing ECB rates and
  converts each amount with the rate of its own date; the import and the starting
  balance use it, and a later caller does too instead of a third copy of the flow.

- **Figures in the accounts' own currency** (2026-09-25, display-currency) — replaces
  "one daily ECB rate applied to every figure, including historical ones". The rules
  are under Currency above; `users.currency_display` is gone, the display currency is
  always derived from the accounts, never set by hand. Reasoning: `context/decisions.md`,
  the display-currency entry.

- **Asset class on the instrument** (2026-09-26, ftmo-cfd-instruments) — answers
  "CFD or futures — on the account or on the instrument?": the instrument carries
  `asset_class` (`future · index · forex · metal · commodity · crypto`); there is no
  account type. The trade form groups the instrument select by it.
- **Instruments settle in a profit currency** (2026-09-26, ftmo-cfd-instruments) — P&L
  from prices is in the instrument's `profit_currency` (USDJPY in yen, GER40.cash in
  euro) and is converted to USD at request time with the ECB rate of the trade date,
  the same "last rate on or before" rule the display conversion uses. The override is
  USD and never converted. This narrows "every conversion to USD goes through
  `convertToUsd`": that stays the path for stored conversions; a profit-currency
  conversion is not stored, it is read with the rate like the display currency.
- **Prices have five decimals** (2026-09-26, ftmo-cfd-instruments) — `numeric(13,5)`
  for prices and points, `numeric(12,5)` for tick size, `PRICE_SCALE` 100,000 in
  `pnl.ts`; forex majors quote five. `fx_rates.rate_vs_usd` is `numeric(18,10)`, and
  every rate but EUR is crossed through the ECB's euro table, because frankfurter
  rounds its own cross rates to five significant figures.
- **FTMO CFDs except equities are instruments** (2026-09-26, ftmo-cfd-instruments) —
  106 symbols from FTMO's symbol list, snapshot in `src/db/seed-instruments.ts`;
  USD/CNH is left out because the ECB publishes no CNH rate.
- **Month close** (2026-09-28, month-close) — a daily job freezes each user's
  previous month into `monthly_scores` once the 48h grace is over, from the 3rd of
  the new month in `users.timezone`. On that close day a repeated run overwrites; from
  the 4th on it writes only a missing row, so a failed close day is caught up and a
  written month stays frozen. Every month from the registration month on gets a row,
  a zero month included; no month before the deployment is backfilled. `score_90`
  reads the best frozen month and is awarded in the write paths, never by the job.
- **Future list trimmed** (2026-10-29) — dropped the Prop Firm Rules rule detail table,
  the richer prop firm compare and per-account equity curves side by side: the firm
  sheet, the compare panel, the single-account equity curve and the analytics "By
  account" dimension cover them. Dropped the personal rulebook: trading strategies and
  the by-the-book assessment carry the trader's own rules.
- **Light mode** (2026-10-29, light-mode) — lifts "dark only". The user picks Dark,
  Light or System; Dark is the default. The pick is stored per device in a cookie, not
  on the user, because the shared demo account would otherwise let one visitor change
  the theme for all (`docs/adr/0007`). It applies to every page, signed-out ones too.
  The switch sits in the sidebar footer and the command palette, not in Settings.
  Light is palette "Warm paper" from the prototype; both themes meet WCAG 2.2 AA.
- **Interface language** (2026-11-01, interface-language) — the app speaks English and
  German. Every page lives under a language prefix (`/en/…`, `/de/…`); the choice is
  stored on the user (`users.language`), set only in Settings, and decides where an
  unprefixed path and the redirect after sign-in lead. Signed out, a cookie, then the
  browser's `Accept-Language`, then English decide. The shared demo user's row is never
  written; its visitors switch through the URL and cookie, and without a cookie follow
  the browser's language. Numbers, money and dates follow the language; CSV import and
  export do not. Number inputs accept a comma or a dot as decimal separator in either
  language and no thousands separator. User-entered text, econ event titles, prop firm,
  program and instrument names and the prop firm data stay as written; the terms in
  `GLOSSARY.md` → German interface stay English (`docs/adr/0008`).


---

## ❓ Open Questions

- **Mobile layout of the app shell.** Below roughly 500px the sidebar takes the
  full width and squeezes the content to nothing — the shell has no mobile layout
  at all (collapsed sidebar, drawer or bottom nav: not decided). Found on the trade
  detail page on 2026-09-24; it affects every page behind the session, so it is a
  slice of its own, not a fix inside a page. "Responsive web only" in
  `project-structure.md` makes it a gap, not a scope question. Scheduled 2026-09-25
  as its own slice at the end, after the feature slices. Layout decided 2026-10-18:
  top bar plus drawer, Phase 3 item 2. Built and merged 2026-10-19.

- **`datesNeedingFetch` can settle a day that was never fetched.** Found on 2026-09-25
  while testing display-currency; the rule comes from account-currency. A date counts as
  settled once any later rate is stored and `rateFor` finds an earlier one within seven
  days — even when the days in between were never fetched (an old file imported after
  newer rates were stored). Such a day then gets a rate up to seven days old, for an
  import's conversion as much as for display. Not fixed; needs its own small slice that
  records which date ranges were actually fetched, or re-checks the gap. Decided
  2026-10-18: record fetched ranges, Phase 3 item 1. Fixed and merged 2026-10-18.

New questions belong in the Open questions block of the active spec `.scratch/<feature>/spec.md` while
a feature is in progress, and move up here once they affect the project as a whole.

---

## 📌 Status

- Stack decided 2026-09-08: Next.js, ground-up rebuild, local first, Vercel later
- Design v2 in `context/Design.md` (redesign, ADR 0004); v1 archived as
  `context/Design-v1.md`
- Specification derived from the screenshots; `PropFirmsData.md` is the rules source

---

📓 **Trading-Journal — Log It. Then Trust It.**
