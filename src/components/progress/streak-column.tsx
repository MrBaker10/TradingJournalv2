import { useLocale, useTranslations } from "next-intl";
import { StreakOrb } from "@/components/dashboard/streak-orb";
import { TermInfo } from "@/components/terms/term-info";
import type { HeatmapCell } from "@/domain/progress";
import { weekdayLabels } from "@/lib/time";
import { DAY_CELL_CLASS, TODAY_RING, useDayCellLabel } from "./day-cell";

/**
 * The streak as the dashboard's orb (Design.md §3.6), this week's trading
 * days under it and the longest streak. The week is the heatmap's last week,
 * so both always agree on what a logged day is.
 */
export function StreakColumn({
  current,
  longest,
  week,
  moment,
}: {
  current: number;
  longest: number;
  week: HeatmapCell[];
  /** Play the orb's gathering once. */
  moment: boolean;
}) {
  const t = useTranslations("progress.streak");
  const dayCellLabel = useDayCellLabel();
  // Monday to Friday, one letter each, from the language's own day names.
  const weekdayLetters = weekdayLabels(useLocale())
    .slice(0, 5)
    .map((label) => label.charAt(0));
  return (
    <section
      aria-label={t("heading")}
      className="flex flex-col items-center gap-3"
    >
      {/* The icon beside the heading, not in it: its label would join the
          heading's name. */}
      <div className="flex items-center gap-1.5 self-start">
        <h2 className="text-muted-foreground text-xs">{t("heading")}</h2>
        <TermInfo term="streak" />
      </div>
      <StreakOrb streak={current} longest={longest} moment={moment} />
      <ol aria-label={t("thisWeek")} className="flex gap-1.5">
        {week.map((cell, index) => (
          <li key={cell.date} className="flex flex-col items-center gap-1">
            <span
              role="img"
              aria-label={dayCellLabel(cell)}
              title={dayCellLabel(cell)}
              className={`h-7 w-7 rounded-md ${DAY_CELL_CLASS[cell.state]} ${
                cell.isToday ? TODAY_RING : ""
              }`}
            />
            <span
              aria-hidden="true"
              className="text-[10px] text-muted-foreground"
            >
              {weekdayLetters[index]}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-muted-foreground text-xs">
        {t.rich("summary", {
          current,
          longest,
          num: (chunks) => (
            <span className="font-mono text-foreground tabular-nums">
              {chunks}
            </span>
          ),
        })}
      </p>
    </section>
  );
}
