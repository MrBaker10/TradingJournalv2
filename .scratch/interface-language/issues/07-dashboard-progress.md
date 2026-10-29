# 07: Dashboard and progress in German

**What to build:** Under `/de` every interface text reads German on the dashboard (cards, calendar, setup guide, empty states) and the progress page (streak, consistency score, badges view, weekly review, daily checklist, pre-market plan). Established
trading terms stay English (`GLOSSARY.md` → German interface); user-entered text and
outside data stay unchanged. English wording is unchanged.

**Blocked by:** 01, 03.

Status: done

## Acceptance

- [x] No English interface text left on these pages under `/de`, including empty
      states, buttons, dialogs, tooltips, accessible labels and page titles.
- [x] Completeness test passes for every new key.
- [x] Ordered verification gate passes; browser check of these pages in both
      languages, both themes and at phone width, no new console errors.

## Review

- Gate: lint, typecheck, test (109 files, 1734 tests, none skipped), build — green.
- Dashboard (setup guide, calendar, money metrics, equity curve, recent entries, rule
  status card heading, streak, process metrics, plan, daily checklist), progress
  (streak column, score ring, review card, next up, heatmap, badges) and the weekly
  review (page, week nav, form, summary) read their texts from new dictionary areas
  `common`, `checklist`, `dashboard`, `progress`, `weeklyReview`; aria labels,
  placeholders and toasts included. English wording unchanged. Counts use ICU
  plurals; figures inside sentences use `t.rich` with `<num>`.
- Browser (dev server :3000, user `local`, nothing saved, no console errors):
  `/de/dashboard`, `/de/progress`, `/de/progress/weekly-review` (also a week with the
  summary filled) German, `/en` English as before; light theme on `/de/progress`;
  390 px via iframe on all three `/de` pages, no horizontal overflow; theme set back
  to dark. Left English by boundary: info popovers ("About Streak", ticket 08), rule
  status lines (ticket 10), stored direction values long/short, user-entered
  checklist steps.
- Code review (standards + spec): fixed — German plural of the orb label, "Längste:
  14 Tage", "{count}-Tage-Streak", "Vor Handelsbeginn" for the pre-market phase,
  "Rückblick dieser Woche", "Vollständigkeit" for the completeness part,
  "Journalführung" in the badge summary, smoother no-entries hint; the day cell label
  is one ICU message (no sentence fragments) and is built once per heatmap; weekday
  letters come from `weekdayLabels` instead of a comma-separated message; the rich
  tag is `<num>`, not `<figure>`. Grace day → "Joker-Tag", confirmed by the
  maintainer at the checkpoint; ticket 08's popover must use the same word. Not changed: new top-level `common`
  and `checklist` areas (shared across pages), `CHECKLIST_PHASE_LABELS` still used
  by Settings until ticket 10 switches to `checklist.phases`, setup-guide step
  sr-only fragments, mixed translator access styles, repeated `num` renderer.
