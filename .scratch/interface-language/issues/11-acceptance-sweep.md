# 11: Acceptance sweep and German text review

**What to build:** The whole feature checked end to end: every Acceptance step of the
spec, and a review of the German texts per area by the maintainer, with corrections
applied. After this the spec can be marked done and the branch merged.

**Blocked by:** 02, 03, 04, 05, 06, 07, 08, 09, 10.

Status: done

## Acceptance

- [x] Spec Acceptance steps 1–14 pass in the browser; results recorded here under
      `## Review`.
- [x] A search of the interface code finds no hard-coded English interface text
      outside the dictionaries.
- [x] The maintainer has reviewed the German texts per area; corrections applied.
- [x] `context/project-overview.md` → Decisions records the interface language
      decision with a pointer to ADR 0008.
- [x] Full ordered verification gate passes once on the final state; database tests
      executed, none skipped.

## Review

Browser run 2026-11-01 (dev server :3000, Chrome sending `Accept-Language: de-DE`; two
test users registered for the run and deleted through Settings → Konto löschen at the
end, confirmed gone in the DB; no console errors on any page).

1. Signed out, no cookie: `/` → `/de`, German, `<html lang="de">`. With
   `Accept-Language: fr-FR` (fetch, no cookie): `/en`, English, `lang="en"`.
2. `/de/login` footer "English" → `/en/login` in English, cookie `en`; `/login` → `/en/login`.
3. Registered on `/de/register` → `/de/dashboard` in German; DB `language = 'de'`.
4. A user registered on `/en`, signed out, signed in through `/de/login` → `/en/dashboard`
   in English; DB `en`.
5. Settings → Deutsch → `/de/settings` in German, DB `de`; signed out and in through
   `/en/login` → `/de/dashboard`.
6. `/en/journal` in English; `/en/settings` still shows Deutsch as the stored choice.
7. `/journal` → `/de/journal`.
8. Entry `21234,50`, exit `21240.25`: stored `21234.50000` / `21240.25000`, P&L +115,00 $;
   detail shows `21234,5` and `21240,25`. `1.234,5` refused: "Gib den Preis als Zahl ein".
9. Trade form: mistakes and confluence group headings German, Confluence level names,
   Trade, Missed setup, Long/Short, By the book English; By-the-book popover German.
10. All app pages under `/de` (dashboard, journal, analytics, progress, weekly review,
    ledger, prop firms, econ calendar, strategies, settings, import) scanned for English
    words: only prop firm data and "By the book". Rich-data pages checked in ticket 10.
11. As the demo user, `/api/export/trades` with cookie `de` and `en`: byte-identical
    (38,954 bytes, same SHA-256, 150 lines).
12. Not re-run: ticket 09 imported the same Tradovate CSV in both languages (13 trades,
    17 columns identical); no import code changed since `97266aa`.
13. Demo user switched to Deutsch in Settings → `/de/settings`, cookie `de`; DB row stays
    `en`. "Second browser" simulated by fetch with the session but no language cookie:
    `Accept-Language: en` and `fr` both → `/en/dashboard`. A second browser set to German
    gets German by design (cookie → Accept-Language, docs/adr/0008).
14. Step 5 repeated in a 390 px iframe in the light theme (English → Deutsch →
    `/de/settings`); all step-10 pages at 390 px light: no horizontal overflow, no errors.
    Theme set back to dark.

Also exercised with a test user (locked on the demo account): password change with a
wrong current password, two-factor setup up to the QR step with a wrong password and a
wrong code, account deletion with an empty and a wrong password — all messages German.

Fixed during the sweep:
- Trade form saved state showed the ISO date (`2026-10-30 · NQ`) in German; now
  `formatNumericDate` (`30.10.2026`; English unchanged).
- Toaster region label read "Notifications alt+T" in German; now `shell.notifications`
  ("Benachrichtigungen alt+T").
- Counts in dashboard, journal, progress and weekly review messages (`ofTaken`,
  `doneOf`, `milestone`, `counts`, streak and badge summaries, `progressLabel`, …) now use
  `{n, number}` (thousands separator by language), as noted open in ticket 09. English
  reads the same below 1,000 and gains its separator above.

Search for hard-coded English: JSX text, labels, titles, placeholders, toasts and errors
across `src/components`, `src/app`, `src/hooks` — none left in the interface. Not
interface text: JSON errors of `/api/*`, the unused `Close` of `ui/dialog.tsx` (no
caller sets `showCloseButton`) and the defaults of `CommandDialog` (the palette passes
its own).

Docs: `context/project-overview.md` → Decisions → Interface language (pointer to
ADR 0008); J) Settings lists the interface language.


Maintainer review of the German texts (all 29 areas, EN/DE side by side): OK, with two
corrections applied — every mistake label starts uppercase ("Keine Confluence",
"Außerhalb der Session gehandelt", "Höheren Timeframe ignoriert"), and an ellipsis
never has a space before it (five auth and palette strings). Bare "Firm" in running
text, the English group headings Volume Profile and ICT, and "Wäh." stay as they are.

Code review (standards + spec): fixed — four count messages the first pass missed
(`doneOf`, streak and badge summaries, `progressLabel`); the decimal-input rule added to
the Decisions entry; the two overview paragraphs rewrapped. Not changed: page counters
such as "Schritt 2 von 5" stay without number format (single digits); step 4 used a user
registered during the run, the migration default `en` is covered by the DB tests.

Maintainer decisions after the review:
- Demo user without a cookie follows `Accept-Language`, like a signed-out visitor; spec
  step 13 now reads "a second browser set to English", the Decisions entry says so.
- Stored amounts and decimals prefill their inputs with the language's separator
  (`formatDecimalString`): account starting balance, commission rates, account rules,
  ledger amount, the trade form's commission and every decimal of a trade being edited
  (`formStateFromTrade(trade, language)`, tested in both languages).
- Limits in validation messages are numbers read as `{limit, number}` (`use-message.ts`),
  so the import limit reads "2.000" like the import intro.
- Checked in the browser with a third throwaway user (deleted the same way, confirmed in
  the DB): starting balance `50000,5` and commission `1,25` come back as `50000,50` and
  `1,25` under `/de` and as `50000.50` / `1.25` under `/en`, the editor reads "Keine
  Änderungen"; ledger amount `39,9` comes back as `39,90`.

Gate on the final state: lint, typecheck, test (109 files, 1752 tests, none skipped),
build — green.
