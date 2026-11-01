import { getTranslations } from "next-intl/server";
import { EconEvents } from "@/components/econ/econ-events";
import { EconFilters } from "@/components/econ/econ-filters";
import {
  hasEconEvents,
  listEconCurrencies,
  listEconEvents,
} from "@/db/queries/econ";
import { groupByDay, tabRange } from "@/domain/econ";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { parseEconState } from "@/lib/econ/href";
import { Link } from "@/lib/i18n/navigation";

interface EconCalendarPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

// Reads `econ_events` only. The feed is the daily job's business and is never
// called from here, so a feed outage costs freshness, never this page
// (project-overview.md, I).
export default async function EconCalendarPage({
  searchParams,
}: EconCalendarPageProps) {
  const [user, raw] = await Promise.all([getCurrentUser(), searchParams]);
  const state = parseEconState(raw);
  const t = await getTranslations("econ");
  // One clock for the whole render: the range and the struck-through rows
  // must agree on what "now" is.
  const now = new Date();
  const range = tabRange(state.tab, now, user.timezone);

  const [events, currencies] = await Promise.all([
    listEconEvents({ ...range, ...state }),
    listEconCurrencies(range),
  ]);
  // Only an empty range asks whether anything was ever synced: that decides
  // which rule the empty state explains.
  const synced = currencies.length > 0 || (await hasEconEvents());

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="page-title">{t("title")}</h1>
        <p className="text-muted-foreground text-xs">
          {t.rich("intro", {
            timeZone: user.timezone,
            link: (chunks) => (
              <Link
                href="/settings"
                className="underline underline-offset-2 hover:text-foreground"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      </header>

      <EconFilters state={state} currencies={currencies} />

      {events.length > 0 ? (
        <EconEvents
          days={groupByDay(events, user.timezone)}
          timeZone={user.timezone}
          now={now}
        />
      ) : (
        <p className="mx-auto max-w-md py-10 text-center text-muted-foreground text-sm">
          {!synced
            ? t("empty.notSynced")
            : currencies.length > 0
              ? t("empty.filtered")
              : state.tab === "today"
                ? t("empty.today")
                : state.tab === "next"
                  ? t("empty.next")
                  : t("empty.this")}
        </p>
      )}
    </div>
  );
}
