# 06: Mistakes, confluences and badges translated

**What to build:** The fixed lists the app ships read in the interface language
wherever they appear (trade form, trade detail, journal row, analytics groupings,
progress badges). Mistakes and confluences get a stable `key` like badges already
have; the interface shows the dictionary text for the key. The stored English label
stays as reference and is what CSV export writes.

**Blocked by:** 01 (Routing under a language prefix and language resolution).

Status: done

## Acceptance

- [x] Generated migration adds `key` (not null, unique) to `mistake_tags` and
      `confluence_tags`, filled for existing rows; the trade tag seeder sets keys and
      stays idempotent on them.
- [x] Every mistake, confluence and badge key has an English and a German entry;
      the completeness test checks the seed data against the dictionaries.
- [x] Under `/de` all tags and badges read German; Confluence and Mistake stay English
      as terms (`GLOSSARY.md` → German interface).
- [x] CSV export of trades with tags is byte-identical in both languages.
- [x] Real Postgres tests: unique keys, re-seeding changes nothing; none skipped.
- [x] Ordered verification gate passes; browser check of trade form, trade detail,
      analytics by tag and progress in both languages.

## Review

- Gate: lint, typecheck, test (109 files, 1733 tests, none skipped, DB tests on real
  Postgres), build — green.
- `mistake_tags.key` and `confluence_tags.key` (not null, unique), migration 0035
  hand-edited to fill existing rows from the label before NOT NULL with the rule of
  `tagKey`. The lists moved to `src/db/trade-tag-definitions.ts`; `seedTradeTags`
  (`src/db/queries/trade-tags.ts`) inserts idempotent on `key`. Locally, re-seeding
  after the migration inserted nothing.
- Trade form (chips, group headings), trade detail, journal row, analytics by
  confluence/mistake, week summary top mistakes and progress badges (title,
  description, category) show `fixedLists.*` / `badges.*` by key; an unknown key falls
  back to the stored label (analytics: to the key). CSV export unchanged, writes
  `label`, reads no language.
- Code review (standards + spec): fixed — "Consistency Score" → "Konsistenz-Score"
  (not on the GLOSSARY keep-English list), "Einstieg nachgejagt"; analytics comment
  now states the key fallback. Not changed: shared `t.has` fallback helper (three
  small copies), one shared tag type, badge categories keyed by their English text
  (`src/domain/badges.ts` out of scope), file placement of `tagKey`; week-summary ties
  still sort by English label; surrounding English texts ("Mistakes", sr-only
  "Mistake:") belong to tickets 07–10.
- Maintainer decision at the checkpoint: every confluence level stays English in the
  German interface, descriptive ones included (Prev Day High, not Vortageshoch); only
  the group headings Derived/Continuation/Other and the tag "Other" are German. Pinned
  by a test in `src/lib/i18n/__tests__/fixed-lists.test.ts`.
- Migration risk: on a database whose rows produce the same key twice, 0035 fails on
  UNIQUE; check preview/production rows before migrating there.
- Browser (dev server :3000, user `local`, nothing saved, no console errors): `/de`
  trade detail showed "Vorwochenhoch" and "Gewinner zu früh geschlossen"
  (before the maintainer kept levels English; rechecked below); edit form
  (Why, Reflect): German confluence chips and group headings (Session, Volume Profile,
  ICT, Abgeleitet, Fortsetzung, Sonstige), all ten mistakes German; journal rows
  German under `/de`, English under `/en`; analytics by confluence/mistake German
  under `/de`, English under `/en`, no raw keys; progress badges, categories and
  descriptions German under `/de`, English under `/en`. CSV export fetched from a
  `/de` and an `/en` page: same SHA-256, English labels. Not exercised in the
  browser: week summary top mistakes (covered by the weekly review query test).
- Recheck after the decision: `/de/journal/46698` shows "Prev Week High" beside
  "Gewinner zu früh geschlossen"; no console errors.
