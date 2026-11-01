# 08: Journal, trade form and info popovers in German

**What to build:** Under `/de` every interface text reads German on the journal list and filters, trade detail and edit, the new trade and missed setup form, screenshots and links, and every info popover; the popover texts move into the dictionaries and the check that each names existing `GLOSSARY.md` entries stays. Established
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

- Gate: lint, typecheck, test (109 files, 1737 tests, none skipped), build — green.
- Info popovers: name and text in `terms.<key>` of both dictionaries; `src/lib/terms.ts`
  keeps only the GLOSSARY.md entries, and `terms.test.ts` still checks them and now
  checks both languages. Journal list, filters, pagination, day heads, entry rows,
  detail sheet, lightbox, trade detail and edit/new pages, the five form steps, rail,
  commissions, screenshots and links read their texts from `journal`, `tradeDetail`,
  `tradeForm`, `common`. `missingInStep` returns field keys (the form names them via
  `tradeForm.fields`); `stepEcho` takes the words of the interface language.
- Maintainer decisions: stored felt, result and the catch-alls Others/Other are
  translated (`tradeValues`, `useTradeValueLabel`); session, other setup types, entry
  models and long/short stay as stored. "genommen" in running text, "missed" in
  counts, Entry/Exit/Stop stay English — recorded in GLOSSARY.md → German interface.
  Strategy chapter labels on the trade detail come from `strategies.chapters`
  (ticket 10 switches the strategy form to the same keys).
- Also fixed: the journal's Import link used the unprefixed `next/link`.
- Browser (dev server :3000, user `local`, nothing saved, no console errors): `/de`
  journal (counts, filter menu), detail 46698 (result "Verlust", felt "Frustriert",
  blocks, price band aria "bei"), edit 46698 (all five steps, rail, labels,
  placeholders, aria labels), new (popover "Info zu Missed setup"; Weiter on an empty
  step → "Noch nötig: Datum, Instrument, Richtung, Konten"); `/en` unchanged; light
  theme and 390 px iframe on the three `/de` pages; theme set back to dark. Pre-existing,
  not from this ticket: `/journal/new` is 18 px wider than 390 px in both languages.
- Code review (standards + spec): fixed — sheet close button sr-only text, English
  "Only N more screenshot(s) fit." restored word for word, completeness test for the
  translated trade values, German wording of three popovers, `RequiredField` derived
  from one list. Not changed: `formatHoldTime` keeps "1h 35m", English default words
  in `stepEcho`, repeated "Grade {grade}"/Long/Short values across areas, separators
  inside a few messages, `ASSET_CLASS_LABELS`/`STRATEGY_CHAPTERS` labels still used by
  code outside this ticket (import, analytics, strategy form); the shared range chips
  also translate the analytics range filter (ticket 09).
