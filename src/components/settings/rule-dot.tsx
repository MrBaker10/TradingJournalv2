import { useTranslations } from "next-intl";
import type { RuleState } from "@/domain/rule-status";
import { cn } from "@/lib/utils";

// The rule dot of Design.md §3.8: the worst state of a linked account's
// checked rules. Amber is a calm warning, never a loss; a breach takes
// `negative`. The label (`settings.accounts.ruleDot`) carries the meaning,
// the colour only repeats it.

const TONE: Record<RuleState | "unknown", string> = {
  ok: "bg-positive/70",
  close: "bg-practice",
  breached: "bg-negative",
  unknown: "bg-muted-foreground/40",
};

export function RuleDot({
  state,
  className,
}: {
  /** null when the attempt could not be read. */
  state: RuleState | null;
  className?: string;
}) {
  const t = useTranslations("settings.accounts.ruleDot");
  const key = state ?? "unknown";
  const tone = TONE[key];
  const label = t(key);
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        tone,
        className,
      )}
    />
  );
}
