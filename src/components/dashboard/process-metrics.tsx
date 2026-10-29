import { useTranslations } from "next-intl";
import { TermInfo } from "@/components/terms/term-info";
import { MetricRow } from "./metric-row";

interface ProcessMetricsProps {
  score: number;
  loggedDays: number;
  elapsedTradingDays: number;
  /** No entry this month yet — the score explains itself instead of a day count. */
  hasEntriesThisMonth: boolean;
  badgesEarned: number;
  badgesTotal: number;
  byTheBook: number;
  tradesLogged: number;
  missedSetups: number;
}

/**
 * The process metrics beside the month (Design.md §3.2), the figure in the
 * process colour. Consistency, logged days and badges see real accounts only,
 * whatever the account selector says; by the book, the taken count and missed
 * setups are counted in the selected scope, as on the dashboard before.
 */
export function ProcessMetrics({
  score,
  loggedDays,
  elapsedTradingDays,
  hasEntriesThisMonth,
  badgesEarned,
  badgesTotal,
  byTheBook,
  tradesLogged,
  missedSetups,
}: ProcessMetricsProps) {
  const t = useTranslations("dashboard.process");
  const allTime = useTranslations("common")("allTime");
  return (
    <section aria-label={t("metrics")} className="text-sm">
      <dl>
        <MetricRow
          label={t("consistency")}
          info={<TermInfo term="consistencyScore" />}
          tone="text-process"
        >
          {score}
          <span className="text-muted-foreground">/100</span>
        </MetricRow>
        {hasEntriesThisMonth && (
          <MetricRow label={t("loggedDays")} tone="text-process">
            {loggedDays}
            <span className="text-muted-foreground">/{elapsedTradingDays}</span>
          </MetricRow>
        )}
        <MetricRow label={t("badges")} tone="text-process">
          {badgesEarned}
          <span className="text-muted-foreground">/{badgesTotal}</span>
        </MetricRow>
        <MetricRow
          label={t("byTheBook")}
          note={t("ofTaken")}
          tone="text-process"
        >
          {byTheBook}
          <span className="text-muted-foreground">/{tradesLogged}</span>
        </MetricRow>
        <MetricRow label={t("missedSetups")} note={allTime} tone="text-process">
          {missedSetups}
        </MetricRow>
      </dl>
      {!hasEntriesThisMonth && (
        <p className="mt-2 text-muted-foreground text-xs">
          {t("noEntriesThisMonth")}
        </p>
      )}
    </section>
  );
}
