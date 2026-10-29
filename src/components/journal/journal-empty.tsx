import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/lib/i18n/navigation";
import {
  activeJournalFilterCount,
  buildJournalHref,
  CLEARED_JOURNAL_FILTERS,
  type JournalSearchParams,
} from "@/lib/journal/href";

const ACTION_CLASS = buttonVariants({
  variant: "outline",
  className: "h-10",
});

interface JournalEmptyProps {
  searchParams: JournalSearchParams;
}

// Design.md §1 (empty states teach): two calm empty states, told apart by the
// same "filter active" rule as the filter menu's Clear — nothing logged yet,
// or nothing matching. No illustration, no accent colour.
export function JournalEmpty({ searchParams }: JournalEmptyProps) {
  const filtered = activeJournalFilterCount(searchParams) > 0;
  const t = useTranslations("journal");

  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed px-4 py-12 text-center">
      <p className="max-w-sm text-muted-foreground text-sm">
        {filtered ? t("emptyFiltered") : t("emptyFresh")}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {filtered ? (
          <Link
            href={buildJournalHref(searchParams, CLEARED_JOURNAL_FILTERS)}
            className={ACTION_CLASS}
          >
            {t("clearFilters")}
          </Link>
        ) : (
          <>
            <Link href="/journal/new" className={ACTION_CLASS}>
              {t("logTrade")}
            </Link>
            <Link href="/journal/import" className={ACTION_CLASS}>
              {t("import")}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
