"use client";

import { SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RANGE_PRESETS } from "@/components/ui/range-preset-chips";
import { groupByAssetClass } from "@/domain/instruments";
import { useRouter } from "@/lib/i18n/navigation";
import {
  activeJournalFilterCount,
  buildJournalHref,
  CLEARED_JOURNAL_FILTERS,
  type JournalSearchParams,
} from "@/lib/journal/href";
import { narrowingPreset } from "@/lib/time";

interface InstrumentOption {
  id: number;
  symbol: string;
  assetClass: string;
}

/** A typed `from`/`to` range, which the menu shows but cannot type. */
const CUSTOM_RANGE = "custom";
const ALL_INSTRUMENTS = "all";

// The label is journal.filter.sorts.<key>.
const SORTS = [
  { value: "date:desc", key: "dateDesc" },
  { value: "date:asc", key: "dateAsc" },
  { value: "r:desc", key: "rDesc" },
  { value: "r:asc", key: "rAsc" },
] as const;

// Design.md §3.3: one "Filter" menu for range, instrument and sort, writing the
// same search parameters as the filter bar it replaced. Any choice goes back
// to page 1. A preset and typed dates never both apply: a preset clears the
// dates. Typed dates arrive by link (a dashboard calendar day) and show here as
// a custom range until a preset replaces them.
export function JournalFilterMenu({
  instruments,
}: {
  instruments: InstrumentOption[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("journal");
  const common = useTranslations("common");
  const current: JournalSearchParams = Object.fromEntries(
    searchParams.entries(),
  );
  // 117 symbols in one flat list are not findable (ftmo-cfd-instruments).
  const instrumentGroups = useMemo(
    () => groupByAssetClass(instruments),
    [instruments],
  );

  const activeCount = activeJournalFilterCount(current);
  const hasDates = Boolean(current.from || current.to);
  const range = hasDates
    ? CUSTOM_RANGE
    : (narrowingPreset(current.range) ?? "all");
  const instrument = instruments.find(
    (item) => String(item.id) === current.instrument,
  );
  const sort = `${current.sort === "r" ? "r" : "date"}:${
    current.dir === "asc" ? "asc" : "desc"
  }`;

  function update(overrides: JournalSearchParams) {
    router.push(buildJournalHref(current, { ...overrides, page: undefined }));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={buttonVariants({
          variant: "outline",
          className: "h-10 lg:h-8",
        })}
      >
        <SlidersHorizontal aria-hidden="true" />
        {t("filter.button")}
        {activeCount > 0 && (
          <span className="rounded-full bg-foreground px-1.5 font-mono text-[11px] text-background tabular-nums">
            {activeCount}
            <span className="sr-only">{t("filter.active")}</span>
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{common("ranges.label")}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={range}
            onValueChange={(value: string) =>
              update({
                range: value === "all" ? undefined : value,
                from: undefined,
                to: undefined,
              })
            }
          >
            {RANGE_PRESETS.map((preset) => (
              <DropdownMenuRadioItem
                key={preset.value}
                value={preset.value}
                closeOnClick
              >
                {common(`ranges.${preset.value}`)}
              </DropdownMenuRadioItem>
            ))}
            {hasDates && (
              <DropdownMenuRadioItem value={CUSTOM_RANGE} disabled>
                <span className="font-mono text-xs tabular-nums">
                  {current.from ?? "…"} – {current.to ?? "…"}
                </span>
              </DropdownMenuRadioItem>
            )}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            {t("filter.instrument")}
            <span className="ml-auto pl-3 text-muted-foreground">
              {instrument?.symbol ?? t("filter.all")}
            </span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="max-h-80 min-w-44">
            <DropdownMenuRadioGroup
              value={instrument ? String(instrument.id) : ALL_INSTRUMENTS}
              onValueChange={(value: string) =>
                update({
                  instrument: value === ALL_INSTRUMENTS ? undefined : value,
                })
              }
            >
              <DropdownMenuRadioItem value={ALL_INSTRUMENTS} closeOnClick>
                {t("filter.allInstruments")}
              </DropdownMenuRadioItem>
              {instrumentGroups.map((group) => (
                <DropdownMenuGroup key={group.assetClass}>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>
                    {common(`assetClasses.${group.assetClass}`)}
                  </DropdownMenuLabel>
                  {group.instruments.map((item) => (
                    <DropdownMenuRadioItem
                      key={item.id}
                      value={String(item.id)}
                      closeOnClick
                    >
                      {item.symbol}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuGroup>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t("filter.sort")}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={sort}
            onValueChange={(value: string) => {
              const [by, dir] = value.split(":");
              update({ sort: by, dir });
            }}
          >
            {SORTS.map((option) => (
              <DropdownMenuRadioItem
                key={option.value}
                value={option.value}
                closeOnClick
              >
                {t(`filter.sorts.${option.key}`)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        {activeCount > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => update(CLEARED_JOURNAL_FILTERS)}>
              {t("clearFilters")}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
