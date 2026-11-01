# 09: Import wizard and analytics in German

**What to build:** Under `/de` every interface text reads German on the CSV import wizard (steps, mapping, preview, results) and the analytics page (filters, charts, axis and legend labels). Established
trading terms stay English (`GLOSSARY.md` → German interface); user-entered text and
outside data stay unchanged. English wording is unchanged.

**Blocked by:** 01, 03, 05.

Status: done

## Acceptance

- [x] No English interface text left on these pages under `/de`, including empty
      states, buttons, dialogs, tooltips, accessible labels and page titles.
- [x] Completeness test passes for every new key.
- [x] Importing the same broker CSV in both languages yields the same trades.
- [x] Ordered verification gate passes; browser check of these pages in both
      languages, both themes and at phone width, no new console errors.

## Review

- Gate: lint, typecheck, test (109 files, 1745 tests, none skipped), build — green.
- Browser (dev server :3000, Demo Trader, no console errors): `/de/journal/import`
  with the fixture `tradovate-fills-lucid-2026-10.csv` pasted, steps 1–4, import into
  Practice, undo by the two-click button; the same CSV under `/en` gives the same 13
  trades (17 columns compared in the DB, identical); both test batches undone, nothing
  left since the run started. `/de/analytics`: text, aria labels, SVG titles, weekday
  sheet, info popovers, empty states (range 2000-01). Dark and light on desktop, 390 px
  iframe in both themes for both pages in both languages; theme set back to dark.
- Also fixed: steps 2 and 3 showed the stored name "Pasted rows"; `useFilenameLabel`
  now words it for the wizard and the batch list.
- Code review (standards + spec): fixed — counts reach the dictionary as numbers and
  read `{n, number}` or `plural` ("bis 2.000 Zeilen", "1 Trade importieren"; English
  now "2,000" and "Import 1 trade"); `formatExcursionBucket` moved out of the
  component and tested in both languages; test for `isNotedDimension`. Not changed:
  `formatWeekdayBucket` builds its date by hand; `PASTED_ROWS_FILENAME` stays in
  `src/schemas/import.ts`; `.filter().join()` twice in `preview-step.tsx`;
  `unrecognised()` stays inside `FileStep`; `EXCURSION_KINDS` and the `StopNotice`
  aliases kept for tests; English `import.preview.fields.*` keep their identifiers
  (English wording unchanged).
- Maintainer decision: "Round Trips" is translated as Trades ("13 Trades aus 33
  Zeilen"; GLOSSARY.md avoids "Position"); Session and MAE/MFE with their long forms
  stay English, recorded in GLOSSARY.md → German interface.
- Outside this ticket: dashboard and progress messages (`ofTaken`, `milestone`,
  `doneOf` …) pass counts without number format; the global toaster keeps Sonner's
  aria label "Notifications alt+T".
