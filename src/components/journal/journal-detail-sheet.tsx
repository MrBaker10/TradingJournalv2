"use client";

import { Maximize2, Pencil } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { JournalTradeRow } from "@/db/queries/trades";
import { useRetainedTarget } from "@/hooks/use-retained-target";
import { Link } from "@/lib/i18n/navigation";
import type { DisplayCurrency } from "@/lib/money";
import { TradeDetailBody } from "./trade-detail-body";

type OpenEntry = (trade: JournalTradeRow, from: HTMLElement) => void;

const OpenEntryContext = createContext<OpenEntry | null>(null);

/** Opens an entry in the journal's detail sheet; null outside the journal. */
export function useOpenEntry(): OpenEntry | null {
  return useContext(OpenEntryContext);
}

const ACTION_CLASS = buttonVariants({
  variant: "outline",
  className: "h-10 lg:h-8",
});

/**
 * The journal's wide detail sheet (Design.md §3.3, §3.10). It shows the row
 * the card was rendered from, so opening it issues no query, and it is not in
 * the URL: the trade has its own page, one click away under "Open page". On
 * close, focus goes back to the card that opened it.
 */
export function JournalDetailSheet({
  currency,
  children,
}: {
  /** The display currency of the rows' `displayPnlCents` (display-currency). */
  currency: DisplayCurrency;
  children: ReactNode;
}) {
  // The open trade; null closes the sheet.
  const [target, setTarget] = useState<JournalTradeRow | null>(null);
  const trade = useRetainedTarget(target, (row) => row.id);
  const t = useTranslations();
  const opener = useRef<HTMLElement | null>(null);

  const openEntry = useCallback<OpenEntry>((next, from) => {
    opener.current = from;
    setTarget(next);
  }, []);

  return (
    <OpenEntryContext.Provider value={openEntry}>
      {children}
      <Sheet
        open={target !== null}
        onOpenChange={(next) => !next && setTarget(null)}
      >
        <SheetContent size="wide" finalFocus={opener}>
          {trade && (
            <div className="flex flex-col gap-4 p-4 lg:p-6">
              <div className="flex flex-wrap gap-2 pr-12">
                <Link href={`/journal/${trade.id}`} className={ACTION_CLASS}>
                  <Maximize2 aria-hidden="true" />
                  {t("journal.sheet.openPage")}
                </Link>
                <Link
                  href={`/journal/${trade.id}/edit`}
                  className={ACTION_CLASS}
                >
                  <Pencil aria-hidden="true" />
                  {t("common.edit")}
                </Link>
              </div>
              <TradeDetailBody
                trade={trade}
                currency={currency}
                Title={SheetTitle}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </OpenEntryContext.Provider>
  );
}
