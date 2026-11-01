# 10: Strategies, ledger, prop firms, econ calendar and remaining settings in German

**What to build:** Under `/de` every interface text reads German on trading strategies and revisions, the ledger, prop firm programs, account rules and rule status, the econ calendar (econ event titles stay as the source names them), and every Settings section not covered in 02. Established
trading terms stay English (`GLOSSARY.md` → German interface); user-entered text and
outside data stay unchanged. English wording is unchanged.

**Blocked by:** 01, 03, 05.

Status: done

## Acceptance

- [x] No English interface text left on these pages under `/de`, including empty
      states, buttons, dialogs, tooltips, accessible labels and page titles.
- [x] Completeness test passes for every new key.
- [x] Ordered verification gate passes; browser check of these pages in both
      languages, both themes and at phone width, no new console errors.

## Review

- Gate: lint, typecheck, test (109 files, 1749 tests, none skipped), build — green.
- Browser (dev server :3000, Demo Trader, no console errors; `pnpm job:econ` loaded 116
  events into the local DB): `/de/strategies` table, sheet, edit form, reactivate and
  archive of "Trend Pullback (retired)" with both toasts, state restored;
  `/de/ledger` table, totals, entry sheet, new-entry form; `/de/econ-calendar` tabs,
  table, impact levels, sr "Vorbei:", event sheet; `/de/prop-firms` filters, cards,
  compare of two programs (sr ", Wortlaut weicht ab", remove labels), firm sheet;
  `/de/settings` accounts table, TOC, archived list and sheet, linked account sheet
  with rule status lines, form, commissions, program link, actions, checklist labels,
  data, language, security rows. `/en` of the same pages reads as before. Dark and light
  on desktop; 390 px iframe light (ledger, settings, prop firms) and dark (econ,
  strategies, en/ledger), no overflow; theme set back to dark.
- Checked statically only: password change, two-factor setup and backup codes, account
  deletion (locked on the demo account) and the unsaved-changes `window.confirm`
  (blocks browser automation). No English literals left in them.
- Decisions: econ impact levels (High, Medium, Low, Holiday) are interface words and
  translated; an unknown level shows as the feed writes it (`isEconImpact`). Prop firm
  field labels are translated, values and summary tags stay as in
  `context/PropFirmsData.md`; `parse.ts` keeps the file labels and a test pins the English
  labels to them. Verified date and decimal placeholders follow the language
  (`formatNumericDate`, `formatFixed`).
- Code review (standards + spec): fixed — the English new-step label read "New Pre-market
  step"; now one key per phase, "New pre-market step" as before; JSDoc of
  `STRATEGY_CHAPTERS` merged. Not changed: `STRATEGY_CHAPTERS` stays an object array (its
  users destructure `key`); `HIGH_IMPACT` and `FOLDER_TONE` stay string-typed (older code);
  `formatFixed(0, 2, language)` repeated in three forms; bare "Firm" in German running
  text, as in six existing strings.
- Outside this ticket: the starting balance field shows the stored "50000.00" in German
  too (`formatCentsPlain`, decimal input of ticket 04).
