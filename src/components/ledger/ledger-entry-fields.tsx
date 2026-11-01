"use client";

import { Banknote, Receipt } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId } from "react";
import {
  CardChoice,
  Choice,
  FieldError,
  TextField,
} from "@/components/trades/form-blocks";
import type { LedgerAccount } from "@/db/queries/ledger";
import { EXPENSE_CATEGORIES, type LedgerKind } from "@/domain/ledger";
import type { LedgerDraft, LedgerFieldErrors } from "@/hooks/use-ledger-draft";
import { formatFixed } from "@/lib/numbers";
import { MAX_LEDGER_NOTE_LENGTH } from "@/schemas/ledger";

/** An account the form offers; `disabled` shows it without letting it be picked. */
export type LedgerAccountOption = LedgerAccount & { disabled?: boolean };

/**
 * The ledger entry's fields as the form blocks of Design.md §3.5, on one page:
 * the kind as two cards, category and account as loose choices, then date,
 * amount and note. The draft and its check live in `useLedgerDraft`; every
 * error sits at its field.
 */
export function LedgerEntryFields({
  draft,
  errors,
  onChange,
  accounts,
  disabled,
}: {
  draft: LedgerDraft;
  errors: LedgerFieldErrors;
  onChange: (values: Partial<LedgerDraft>) => void;
  /** What the account choice offers; none picked is "No account". */
  accounts: LedgerAccountOption[];
  disabled: boolean;
}) {
  const id = useId();
  const t = useTranslations("ledger");
  const tCommon = useTranslations("common");
  const language = useLocale();
  const kindOptions = [
    {
      value: "expense",
      title: t("kinds.expense"),
      hint: t("fields.expenseHint"),
      icon: <Receipt className="size-4" aria-hidden="true" />,
    },
    {
      value: "payout",
      title: t("kinds.payout"),
      hint: t("fields.payoutHint"),
      icon: <Banknote className="size-4" aria-hidden="true" />,
    },
  ] as const satisfies readonly {
    value: LedgerKind;
    title: string;
    hint: string;
    icon: React.ReactNode;
  }[];
  const accountIds = accounts.map((account) => String(account.id));
  const accountName = (accountId: string) =>
    accounts.find((account) => String(account.id) === accountId)?.name ??
    accountId;

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <CardChoice
        label={t("fields.kind")}
        options={kindOptions}
        value={draft.kind}
        onChange={(kind) => onChange({ kind })}
        disabled={disabled}
      />

      {draft.kind === "expense" && (
        <div className="flex flex-col gap-1">
          <Choice
            label={t("fields.category")}
            options={EXPENSE_CATEGORIES}
            value={draft.category}
            onChange={(category) => onChange({ category })}
            invalid={Boolean(errors.category)}
            disabled={disabled}
            render={(category) => t(`categories.${category}`)}
          />
          <FieldError message={errors.category} />
        </div>
      )}

      {accounts.length > 0 && (
        <div className="flex flex-col gap-1">
          <Choice
            label={t("fields.account")}
            options={accountIds}
            value={draft.accountId}
            onChange={(accountId) => onChange({ accountId })}
            invalid={Boolean(errors.accountId)}
            disabled={disabled}
            // A practice account the entry already has can be cleared, never
            // picked again.
            isOptionDisabled={(accountId) =>
              accountId !== draft.accountId &&
              accounts.some(
                (account) =>
                  String(account.id) === accountId && account.disabled,
              )
            }
            render={accountName}
          />
          <FieldError message={errors.accountId} />
          {!errors.accountId && (
            <p className="text-muted-foreground text-xs">
              {t("fields.noAccountHint")}
            </p>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id={`${id}-date`}
          label={t("fields.date")}
          type="date"
          numeric
          required
          value={draft.entryDate}
          onChange={(entryDate) => onChange({ entryDate })}
          error={errors.entryDate}
          disabled={disabled}
        />
        <TextField
          id={`${id}-amount`}
          label={t("fields.amount")}
          numeric
          required
          value={draft.amount}
          onChange={(amount) => onChange({ amount })}
          placeholder={formatFixed(0, 2, language)}
          hint={t("fields.amountHint")}
          error={errors.amount}
          disabled={disabled}
        />
      </div>

      <TextField
        id={`${id}-note`}
        label={tCommon("optional", { label: t("fields.note") })}
        value={draft.note}
        onChange={(note) => onChange({ note })}
        placeholder={t("fields.notePlaceholder")}
        maxLength={MAX_LEDGER_NOTE_LENGTH}
        error={errors.note}
        disabled={disabled}
      />
    </div>
  );
}
