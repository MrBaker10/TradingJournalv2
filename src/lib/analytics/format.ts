import {
  type AnalyticsMetric,
  type DimensionRow,
  WEEKDAY_COLUMN_ORDER,
} from "../../domain/analytics.ts";
import type { ExcursionBucket } from "../../domain/execution.ts";
import type { IsoDate } from "../../domain/streak.ts";
import { DEFAULT_LANGUAGE, type Language } from "../i18n/languages.ts";
import { type DisplayCurrency, formatCents } from "../money.ts";
import { formatDecimalString, formatFixed, formatPercent } from "../numbers.ts";
import { formatWeekdayLabel, weekdayLabels } from "../time.ts";

/** An R multiple with its sign, "+1.25R"; a dash where there is none. */
export function formatR(
  value: number | null,
  language: Language = DEFAULT_LANGUAGE,
): string {
  if (value === null) return "—";
  return `${value >= 0 ? "+" : ""}${formatFixed(value, 2, language)}R`;
}

/** A 0–1 share as a whole percent; a dash where there is none. */
export function formatShare(
  value: number | null,
  language: Language = DEFAULT_LANGUAGE,
): string {
  return value === null ? "—" : formatPercent(value, language);
}

/**
 * A weekday bucket — "Monday", as the domain names it — in the interface
 * language: "Montag", or "Mo" for a column axis. A label that is no weekday
 * is printed as it arrived, like `formatBucketLabel` does.
 */
export function formatWeekdayBucket(
  label: string,
  language: Language,
  short = false,
): string {
  const index = WEEKDAY_COLUMN_ORDER.indexOf(label);
  if (index === -1) return label;
  if (short) return weekdayLabels(language)[index];
  // 2026-01-05 is a Monday; the column order starts there.
  const date = `2026-01-${String(5 + index).padStart(2, "0")}` as IsoDate;
  return formatWeekdayLabel(date, language);
}

/**
 * An MAE or MFE bucket as its axis label, bounds in the language's number
 * format: "0.25 – 0.5R" or "0,25 – 0,5R". The open top bucket is worded by
 * the caller's dictionary (`over`), which receives the formatted bound.
 */
export function formatExcursionBucket(
  { from, to }: ExcursionBucket,
  language: Language,
  over: (bound: string) => string,
): string {
  const bound = (value: number) => formatDecimalString(value, language);
  return to === null ? over(bound(from)) : `${bound(from)} – ${bound(to)}R`;
}

/** A row's figure for the switched metric, as the detail sheet prints it. */
export function formatMetric(
  row: DimensionRow,
  metric: AnalyticsMetric,
  currency: DisplayCurrency,
  language: Language = DEFAULT_LANGUAGE,
): string {
  switch (metric) {
    case "pnl":
      return formatCents(row.netPnlCents, { signed: true, currency, language });
    case "winRate":
      return formatShare(row.winRate, language);
    case "avgR":
      return formatR(row.avgR, language);
    case "trades":
      return String(row.trades);
  }
}
