"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import {
  addLedgerEntry,
  editLedgerEntry,
  removeLedgerEntry,
} from "@/actions/ledger";
import { MetricRow } from "@/components/dashboard/metric-row";
import { DrawnCheck } from "@/components/trades/form-blocks";
import { Button } from "@/components/ui/button";
import { PendingIndicator } from "@/components/ui/pending-indicator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { runWithToast } from "@/components/ui/toast";
import type { LedgerAccount, LedgerEntryRow } from "@/db/queries/ledger";
import { signedLedgerCents } from "@/domain/ledger";
import type { IsoDate } from "@/domain/streak";
import { type LedgerDraft, useLedgerDraft } from "@/hooks/use-ledger-draft";
import { useMessage } from "@/hooks/use-message";
import { useRetainedTarget } from "@/hooks/use-retained-target";
import { useTwoClickConfirm } from "@/hooks/use-two-click-confirm";
import { moneyTone } from "@/lib/dashboard/sign-tone";
import type { Language } from "@/lib/i18n/languages";
import { formatCents, formatCentsPlain } from "@/lib/money";
import { formatDecimalString } from "@/lib/numbers";
import { formatDateWithYear } from "@/lib/time";
import {
  LEDGER_DELETE_FAILED,
  LEDGER_SAVE_FAILED,
  LEDGER_UPDATE_FAILED,
} from "@/schemas/ledger";
import {
  type LedgerAccountOption,
  LedgerEntryFields,
} from "./ledger-entry-fields";
import { useLedgerEntryLabel } from "./ledger-labels";

/** What the sheet shows: one entry, or the empty form for a new one. */
export type LedgerSheetTarget =
  | { kind: "entry"; entry: LedgerEntryRow }
  | {
      kind: "new";
    };

/** An entry as the form starts it; the amount with the language's separator. */
function draftOf(entry: LedgerEntryRow, language: Language): LedgerDraft {
  return {
    kind: entry.kind,
    category: entry.category ?? "",
    accountId: entry.accountId === null ? "" : String(entry.accountId),
    entryDate: entry.entryDate,
    amount: formatDecimalString(formatCentsPlain(entry.amountCents), language),
    note: entry.note ?? "",
  };
}

/**
 * The active real accounts, plus the account the entry already has when it
 * is no longer one of them, tagged, or saving would silently drop it. An
 * archived real account stays pickable; a practice one shows but cannot be
 * picked, so the trader sees why saving it is refused. `tags` words the two
 * suffixes in the interface language.
 */
function accountOptions(
  accounts: LedgerAccount[],
  entry: LedgerEntryRow | null,
  tags: { practice: string; archived: string },
): LedgerAccountOption[] {
  if (
    entry === null ||
    entry.accountId === null ||
    entry.accountName === null ||
    accounts.some((account) => account.id === entry.accountId)
  ) {
    return accounts;
  }
  return [
    ...accounts,
    entry.accountIsPractice
      ? {
          id: entry.accountId,
          name: `${entry.accountName} · ${tags.practice}`,
          disabled: true,
        }
      : {
          id: entry.accountId,
          name: `${entry.accountName} · ${tags.archived}`,
        },
  ];
}

/** Which state of one target the sheet is in. */
type Mode =
  | { kind: "detail" }
  | { kind: "form" }
  | { kind: "saved"; edited: boolean; draft: LedgerDraft };

/**
 * The ledger's one sheet (Design.md §3.4, §3.10, medium): an entry's detail
 * read from its row, the entry form for a new or an existing entry, and the
 * saved state that confirms the action and offers the next one.
 */
export function LedgerSheet({
  target,
  accounts,
  today,
  onClose,
}: {
  target: LedgerSheetTarget | null;
  accounts: LedgerAccount[];
  today: IsoDate;
  onClose: () => void;
}) {
  const view = useRetainedTarget(target, keyOf);

  return (
    <Sheet open={target !== null} onOpenChange={(next) => !next && onClose()}>
      <SheetContent size="medium" className="p-6">
        {view && (
          <LedgerSheetBody
            key={keyOf(view)}
            target={view}
            accounts={accounts}
            today={today}
            onClose={onClose}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function keyOf(target: LedgerSheetTarget): string {
  return target.kind === "new" ? "new" : `entry:${target.entry.id}`;
}

function LedgerSheetBody({
  target,
  accounts,
  today,
  onClose,
}: {
  target: LedgerSheetTarget;
  accounts: LedgerAccount[];
  today: IsoDate;
  onClose: () => void;
}) {
  const entry = target.kind === "entry" ? target.entry : null;
  const [mode, setMode] = useState<Mode>(
    entry ? { kind: "detail" } : { kind: "form" },
  );
  // Each "Add another" starts a fresh form from the last one.
  const [formKey, setFormKey] = useState(0);
  const language = useLocale();
  const t = useTranslations("ledger.sheet");
  const tCommon = useTranslations("common");
  const [nextDraft, setNextDraft] = useState<LedgerDraft | null>(null);

  if (mode.kind === "saved") {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-4 py-16 text-center"
      >
        <SheetTitle className="sr-only">{t("saved")}</SheetTitle>
        <DrawnCheck />
        <p className="font-semibold text-xl tracking-tight">{t("saved")}</p>
        <p className="font-mono text-muted-foreground text-sm tabular-nums">
          {formatDateWithYear(mode.draft.entryDate, language)}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {mode.edited ? (
            <Button
              size="lg"
              className="h-10 px-4"
              onClick={() => setMode({ kind: "detail" })}
            >
              {t("backTo")}
            </Button>
          ) : (
            <Button
              size="lg"
              className="h-10 px-4"
              onClick={() => {
                // A run of monthly entries is quick: kind, category,
                // account and date stay, amount and note clear.
                setNextDraft({ ...mode.draft, amount: "", note: "" });
                setFormKey((key) => key + 1);
                setMode({ kind: "form" });
              }}
            >
              {t("addAnother")}
            </Button>
          )}
          <Button
            size="lg"
            variant="outline"
            className="h-10 px-4"
            onClick={onClose}
          >
            {tCommon("close")}
          </Button>
        </div>
      </div>
    );
  }

  if (mode.kind === "form") {
    return (
      <LedgerForm
        key={formKey}
        entry={entry}
        initial={
          nextDraft ??
          (entry
            ? draftOf(entry, language)
            : {
                kind: "expense",
                category: "",
                accountId: "",
                entryDate: today,
                amount: "",
                note: "",
              })
        }
        accounts={accountOptions(accounts, entry, {
          practice: tCommon("practice"),
          archived: tCommon("archived"),
        })}
        onCancel={entry ? () => setMode({ kind: "detail" }) : onClose}
        onSaved={(draft) =>
          setMode({ kind: "saved", edited: entry !== null, draft })
        }
      />
    );
  }

  // Detail only exists for an entry.
  if (entry === null) return null;
  return (
    <LedgerDetail
      entry={entry}
      onEdit={() => setMode({ kind: "form" })}
      onDeleted={onClose}
    />
  );
}

function LedgerDetail({
  entry,
  onEdit,
  onDeleted,
}: {
  entry: LedgerEntryRow;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  const [isDeleting, startDelete] = useTransition();
  const message = useMessage();
  const deleteConfirm = useTwoClickConfirm();
  const language = useLocale();
  const t = useTranslations("ledger");
  const tCommon = useTranslations("common");
  const ledgerEntryLabel = useLedgerEntryLabel();
  const signed = signedLedgerCents(entry);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex min-h-10 flex-col gap-1 pr-10">
        <SheetTitle className="font-semibold text-lg">
          {ledgerEntryLabel(entry.kind, entry.category)}
        </SheetTitle>
        <SheetDescription className="font-mono tabular-nums">
          {formatDateWithYear(entry.entryDate, language)}
        </SheetDescription>
      </div>

      <dl className="text-[13px]">
        <MetricRow label={t("table.amount")} tone={moneyTone(signed)}>
          {formatCents(signed, { signed: true, language })}
        </MetricRow>
        <div className="flex items-baseline justify-between gap-4 border-b border-dashed py-1">
          <dt className="text-muted-foreground">{t("table.account")}</dt>
          <dd className="text-right">
            {entry.accountName ?? (
              <span className="text-muted-foreground">{t("noAccount")}</span>
            )}
          </dd>
        </div>
      </dl>

      {entry.note && (
        <div className="flex flex-col gap-1">
          <h3 className="font-medium text-muted-foreground text-xs">
            {t("fields.note")}
          </h3>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {entry.note}
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          size="lg"
          variant="outline"
          className="h-10 px-4"
          disabled={isDeleting}
          onClick={onEdit}
        >
          <Pencil aria-hidden="true" />
          {tCommon("edit")}
        </Button>
        <Button
          size="lg"
          variant="destructive"
          className="ml-auto h-10 px-4"
          disabled={isDeleting}
          onClick={() =>
            deleteConfirm.press(() =>
              startDelete(async () => {
                const deleted = await runWithToast(
                  () => removeLedgerEntry({ entryId: entry.id }),
                  { success: t("sheet.deleted"), failed: LEDGER_DELETE_FAILED },
                  message,
                );
                if (deleted) onDeleted();
              }),
            )
          }
        >
          <Trash2 aria-hidden="true" />
          {deleteConfirm.armed ? tCommon("confirmDelete") : tCommon("delete")}
        </Button>
      </div>
    </div>
  );
}

function LedgerForm({
  entry,
  initial,
  accounts,
  onCancel,
  onSaved,
}: {
  entry: LedgerEntryRow | null;
  initial: LedgerDraft;
  accounts: LedgerAccountOption[];
  onCancel: () => void;
  onSaved: (draft: LedgerDraft) => void;
}) {
  const { draft, errors, change, validate, formRef } = useLedgerDraft(
    () => initial,
  );
  const [isPending, startTransition] = useTransition();
  const message = useMessage();
  const t = useTranslations("ledger");
  const tCommon = useTranslations("common");

  function save() {
    if (isPending) return;
    const input = validate();
    if (input === null) return;
    startTransition(async () => {
      const saved = entry
        ? await runWithToast(
            () => editLedgerEntry({ ...input, entryId: entry.id }),
            { failed: LEDGER_UPDATE_FAILED },
            message,
          )
        : await runWithToast(
            () => addLedgerEntry(input),
            { failed: LEDGER_SAVE_FAILED },
            message,
          );
      if (saved) onSaved(draft);
    });
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="flex flex-col gap-6"
    >
      <div className="flex min-h-10 flex-col gap-1 pr-10">
        <SheetTitle className="font-semibold text-lg">
          {entry ? t("sheet.editTitle") : t("sheet.newTitle")}
        </SheetTitle>
        <SheetDescription>{t("sheet.formHint")}</SheetDescription>
      </div>
      <LedgerEntryFields
        draft={draft}
        errors={errors}
        onChange={change}
        accounts={accounts}
        disabled={isPending}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          size="lg"
          className="h-10 min-w-32 px-4"
          disabled={isPending}
        >
          {isPending ? (
            <PendingIndicator label={tCommon("saving")} />
          ) : entry ? (
            t("sheet.save")
          ) : (
            t("add")
          )}
        </Button>
        <Button
          type="button"
          size="lg"
          variant="ghost"
          className="h-10 px-4"
          disabled={isPending}
          onClick={onCancel}
        >
          {tCommon("cancel")}
        </Button>
      </div>
    </form>
  );
}
