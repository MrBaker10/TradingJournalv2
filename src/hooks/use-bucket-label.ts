import { useLocale, useTranslations } from "next-intl";
import type { DimensionId } from "@/domain/analytics";
import { formatWeekdayBucket } from "@/lib/analytics/format";
import { useTradeValueLabel } from "@/lib/i18n/trade-values";

/** A row of Analytics as far as its label goes. */
interface LabelledRow {
  label: string;
  isNotSet: boolean;
}

/**
 * An Analytics bucket as the page shows it, in the interface language. The
 * domain keeps the stored or English label, which it sorts and places columns
 * by; only the text changes here. Not set and weekdays read in the language,
 * felt and the catch-alls of setup type and entry model as the trade form
 * shows them (tradeValues); confluences and mistakes arrive translated
 * already, everything else is shown as stored.
 */
export function useBucketLabel() {
  const t = useTranslations("analytics");
  const language = useLocale();
  const tradeValue = useTradeValueLabel();

  return (dimension: DimensionId, row: LabelledRow, short = false): string => {
    if (row.isNotSet) return t("notSet");
    switch (dimension) {
      case "weekday":
        return formatWeekdayBucket(row.label, language, short);
      case "felt":
      case "setupType":
      case "entryModel":
        return tradeValue(dimension, row.label);
      default:
        return row.label;
    }
  };
}
