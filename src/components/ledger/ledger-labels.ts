import { useTranslations } from "next-intl";
import type { ExpenseCategory, LedgerKind } from "@/domain/ledger";

/** An entry's label, "Expense · Reset" or "Payout", in the interface language. */
export function useLedgerEntryLabel() {
  const t = useTranslations("ledger");

  return (kind: LedgerKind, category: ExpenseCategory | null): string =>
    category === null
      ? t(`kinds.${kind}`)
      : `${t(`kinds.${kind}`)} · ${t(`categories.${category}`)}`;
}
