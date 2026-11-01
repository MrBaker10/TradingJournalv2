"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { Toggle } from "@/components/ui/toggle";
import { useRouter } from "@/lib/i18n/navigation";
import {
  buildPropFirmsHref,
  MAX_COMPARE,
  type PropFirmsState,
  toggleCompare,
} from "@/lib/prop-firms/href";

/**
 * Puts a program into the compare selection in the URL or takes it out. Off,
 * on, and full: disabled at three unless it is one of them.
 */
export function CompareToggle({
  state,
  programId,
  label,
}: {
  state: PropFirmsState;
  programId: number;
  /** "Firm · Program", so the toggle names what it compares. */
  label: string;
}) {
  const t = useTranslations("propFirms.compare");
  const router = useRouter();
  const selected = state.compare.includes(programId);
  const full = state.compare.length >= MAX_COMPARE;

  return (
    <Toggle
      variant="outline"
      size="sm"
      pressed={selected}
      disabled={full && !selected}
      aria-label={t("toggle", { label })}
      title={full && !selected ? t("full") : undefined}
      onPressedChange={() =>
        router.push(
          buildPropFirmsHref(state, {
            compare: toggleCompare(state.compare, programId),
          }),
          { scroll: false },
        )
      }
      className="h-10 shrink-0 font-normal text-muted-foreground aria-pressed:text-foreground lg:h-7"
    >
      {selected && <Check aria-hidden="true" />}
      {selected ? t("inCompare") : t("add")}
    </Toggle>
  );
}
