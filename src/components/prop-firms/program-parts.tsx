import { ExternalLink, Link2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { PropFirmRow } from "@/db/queries/prop-firms";
import type { ProgramFieldKey } from "@/lib/prop-firms/parse";
import { formatNumericDate } from "@/lib/time";

// What the card, the firm sheet and the compare panel share (Design.md §3.9).
// Every rule is shown as the file writes it; nothing here reads a rule. Field
// labels are interface text (`propFirms.fields`, `propFirms.keyFigures`).

type Program = PropFirmRow["program"];
type Firm = PropFirmRow["firm"];

/** The six figures a trader scans first, in this order. */
export const KEY_FIELDS = [
  "accountSize",
  "profitTarget",
  "maxDrawdown",
  "dailyLossLimit",
  "minTradingDays",
  "profitSplit",
] as const satisfies readonly ProgramFieldKey[];

// Numbers are mono with tabular figures (Design.md §2, Type). Decided per
// field, never per value: sniffing whether a value looks numeric would be the
// app reading the rule. The price is that "None" in these fields is mono too.
export const NUMERIC_FIELDS: ReadonlySet<ProgramFieldKey> = new Set([
  "accountSize",
  "profitTarget",
  "maxDrawdown",
  "dailyLossLimit",
  "minTradingDays",
  "maxPayoutCycle",
  "profitSplit",
]);

// A missing rule is stated, not hidden: the gap is the point
// (project-overview.md — the app never invents a rule). It is not a number,
// so it keeps the sans face in a mono field.
export function RuleValue({ value }: { value: string | null }) {
  const t = useTranslations("propFirms");
  if (value === null) {
    return (
      <span className="font-sans text-muted-foreground italic">
        {t("notRecorded")}
      </span>
    );
  }
  return value;
}

/**
 * The six key figures, truncated with the full text on hover. Spans only, so
 * the grid may sit inside the card's button.
 */
export function KeyFigures({ program, id }: { program: Program; id?: string }) {
  const t = useTranslations("propFirms.keyFigures");
  return (
    <span id={id} className="grid grid-cols-3 gap-x-4 gap-y-2">
      {KEY_FIELDS.map((key) => (
        <span key={key} className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[11px] text-muted-foreground">{t(key)}</span>
          <span
            className="truncate font-mono text-[13px] tabular-nums"
            title={program[key] ?? undefined}
          >
            <RuleValue value={program[key]} />
          </span>
        </span>
      ))}
    </span>
  );
}

export function Tags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <span className="flex flex-wrap gap-1">
      {tags.map((tag) => (
        <span
          key={tag}
          className="rounded-sm bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
        >
          {tag}
        </span>
      ))}
    </span>
  );
}

/** The real accounts on this program, named, never by colour alone. */
export function LinkedBadge({ names }: { names: string[] }) {
  const t = useTranslations("propFirms");
  if (names.length === 0) return null;
  return (
    <span
      title={t("linkedTo", { names: names.join(", ") })}
      className="inline-flex max-w-full items-center gap-1 self-start rounded-full border px-2 py-0.5 text-[11px] text-foreground"
    >
      <Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span className="sr-only">{t("linkedToPrefix")}</span>
      <span className="truncate">{names.join(", ")}</span>
    </span>
  );
}

export function FirmMeta({ firm }: { firm: Firm }) {
  const t = useTranslations("propFirms");
  const language = useLocale();
  return (
    <div className="flex flex-wrap items-center gap-3 text-muted-foreground text-xs">
      {/* The seeder only accepts https websites (parse.ts). */}
      {firm.website ? (
        <a
          href={firm.website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 underline-offset-4 hover:text-foreground hover:underline"
        >
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
          {t("website")}
        </a>
      ) : (
        <span className="italic">{t("websiteNotRecorded")}</span>
      )}
      {firm.lastVerifiedAt ? (
        <span>
          {t.rich("verified", {
            date: formatNumericDate(firm.lastVerifiedAt, language),
            mono: (chunks) => (
              <span className="font-mono text-foreground tabular-nums">
                {chunks}
              </span>
            ),
          })}
        </span>
      ) : (
        <span className="italic">{t("neverVerified")}</span>
      )}
    </div>
  );
}
