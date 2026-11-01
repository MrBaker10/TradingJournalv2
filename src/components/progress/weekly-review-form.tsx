"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, useTransition } from "react";
import { saveWeeklyReview } from "@/actions/weekly-reviews";
import { FieldLabel } from "@/components/trades/form-blocks";
import { Button } from "@/components/ui/button";
import { PendingIndicator } from "@/components/ui/pending-indicator";
import { Textarea } from "@/components/ui/textarea";
import { runWithToast } from "@/components/ui/toast";
import type { WeeklyReview } from "@/db/queries/weekly-reviews";
import { useMessage } from "@/hooks/use-message";
import { cn } from "@/lib/utils";
import {
  MAX_REVIEW_FIELD_LENGTH,
  WEEKLY_REVIEW_SAVE_FAILED,
} from "@/schemas/weekly-reviews";

interface WeeklyReviewFormProps {
  weekStart: string;
  review: WeeklyReview | null;
}

/** How long the button shows "Saved" before it returns (Design.md §3.11). */
const SAVED_HOLD_MS = 1500;

// Label and placeholder are weeklyReview.form.<key> and <key>Placeholder.
const FIELDS = [
  { key: "whatWorked", id: "weekly-what-worked" },
  { key: "whatDidNotWork", id: "weekly-what-did-not-work" },
  { key: "focusNextWeek", id: "weekly-focus-next-week" },
] as const;

type FieldKey = (typeof FIELDS)[number]["key"];

/**
 * The review's three answers as the form blocks of Design.md §3.5, on one
 * page. Every field is optional; the action checks the week and the length.
 * Saving confirms the action — "Review saved" — on the button and as a toast;
 * a failed save is an error toast and the text stays in the fields.
 */
export function WeeklyReviewForm({ weekStart, review }: WeeklyReviewFormProps) {
  const [values, setValues] = useState<Record<FieldKey, string>>({
    whatWorked: review?.whatWorked ?? "",
    whatDidNotWork: review?.whatDidNotWork ?? "",
    focusNextWeek: review?.focusNextWeek ?? "",
  });
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();
  const message = useMessage();
  const t = useTranslations("weeklyReview.form");
  const common = useTranslations("common");

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), SAVED_HOLD_MS);
    return () => clearTimeout(timer);
  }, [saved]);

  function save() {
    if (isPending || saved) return;
    startTransition(async () => {
      const ok = await runWithToast(
        () => saveWeeklyReview({ weekStart, ...values }),
        { success: t("savedToast"), failed: WEEKLY_REVIEW_SAVE_FAILED },
        message,
      );
      if (ok) setSaved(true);
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      aria-label={t("label")}
      className="flex flex-col gap-4"
    >
      {FIELDS.map((field) => (
        <div key={field.key} className="flex flex-col gap-1">
          <FieldLabel htmlFor={field.id}>{t(field.key)}</FieldLabel>
          <Textarea
            id={field.id}
            rows={4}
            maxLength={MAX_REVIEW_FIELD_LENGTH}
            value={values[field.key]}
            placeholder={t(`${field.key}Placeholder`)}
            disabled={isPending}
            onChange={(event) => {
              setValues((current) => ({
                ...current,
                [field.key]: event.target.value,
              }));
              setSaved(false);
            }}
            className="min-h-24"
          />
        </div>
      ))}

      <Button
        type="submit"
        size="lg"
        disabled={isPending || saved}
        // Pending and saved are states of the button, not "unavailable".
        className={cn(
          "h-10 min-w-36 self-start px-4",
          (isPending || saved) && "disabled:opacity-100",
        )}
      >
        {isPending ? (
          <PendingIndicator label={common("saving")} />
        ) : saved ? (
          <>
            <Check aria-hidden="true" />
            {common("saved")}
          </>
        ) : (
          t("save")
        )}
      </Button>
    </form>
  );
}
