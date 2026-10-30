"use client";

import { useTranslations } from "next-intl";
import type { ImportResult } from "@/actions/import";
import { DrawnCheck } from "@/components/trades/form-blocks";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

interface ResultStepProps {
  result: ImportResult;
  onAnother: () => void;
}

/**
 * Step four: what actually happened, confirmed as the action — "Imported 12
 * trades" — with the trade form's drawn check and no P&L (Design.md §3.11).
 *
 * The counters come from the transaction, not from the preview — the journal
 * may have changed between the two, and the number that gets reported has to
 * be the one that was written. Written means new and updated, as the confirm
 * button counted them.
 */
export function ResultStep({ result, onAnother }: ResultStepProps) {
  const written = result.new + result.update;
  const t = useTranslations("import.result");
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 py-12 text-center">
      <DrawnCheck />
      {/* Only the confirmation is announced, not the buttons below it. */}
      <div role="status">
        <h2 className="font-semibold text-xl tracking-tight">
          {t("heading", { count: written })}
        </h2>
      </div>
      <p className="font-mono text-muted-foreground text-sm tabular-nums">
        {t("summary", {
          new: result.new,
          update: result.update,
          skip: result.skip,
        })}
      </p>
      <p className="text-muted-foreground text-xs">{t("skippedNote")}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Button size="lg" className="h-10 px-4" onClick={onAnother}>
          {t("another")}
        </Button>
        <Link
          href="/journal"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-10 px-4",
          )}
        >
          {t("viewJournal")}
        </Link>
      </div>
    </div>
  );
}
