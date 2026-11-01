"use client";

import { ArchiveRestore, ArrowDown, ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import {
  archiveAccount,
  hardDeleteAccount,
  moveAccount,
  setDefaultAccount,
  unarchiveAccount,
} from "@/actions/accounts";
import { Button } from "@/components/ui/button";
import { notifyError, notifyProcess } from "@/components/ui/toast";
import { useMessage } from "@/hooks/use-message";
import { useTwoClickConfirm } from "@/hooks/use-two-click-confirm";
import { PART_HEADING } from "./fields";
import { ROW_ACTION, SettingsRow } from "./settings-row";

type ActionResult = { success: true } | { success: false; error: string };

/** Runs one account action and confirms it as the action (Design.md §3.11). */
function useAccountAction() {
  const [isPending, startTransition] = useTransition();
  const message = useMessage();
  const t = useTranslations("settings.actions");
  function run(
    action: () => Promise<ActionResult>,
    done: string,
    onDone?: () => void,
  ) {
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.success) {
          notifyError(message(result.error));
          return;
        }
        notifyProcess(done);
        onDone?.();
      } catch {
        notifyError(t("failed"));
      }
    });
  }
  return { isPending, run };
}

/**
 * The account's own actions under the editor: they take effect at once and
 * are not part of the draft. Archiving keeps the sheet on the account, which
 * then shows its archived actions.
 */
export function ActiveAccountActions({
  accountId,
  isDefault,
  isFirst,
  isLast,
  /** Archiving swaps the editor away; a dirty draft must agree first. */
  confirmDiscard,
}: {
  accountId: number;
  isDefault: boolean;
  isFirst: boolean;
  isLast: boolean;
  confirmDiscard: () => boolean;
}) {
  const { isPending, run } = useAccountAction();
  const archiveConfirm = useTwoClickConfirm();
  const t = useTranslations("settings.actions");

  return (
    <section
      aria-labelledby="account-actions"
      className="flex flex-col border-t pt-6"
    >
      <h3 id="account-actions" className={PART_HEADING}>
        {t("heading")}
      </h3>
      <div className="flex flex-col divide-y">
        <SettingsRow
          title={t("defaultTitle")}
          hint={isDefault ? t("defaultHintOn") : t("defaultHintOff")}
          action={
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className={ROW_ACTION}
                disabled={isPending || isDefault}
                onClick={() =>
                  run(() => setDefaultAccount({ accountId }), t("defaultSet"))
                }
              >
                {isDefault ? t("isDefault") : t("makeDefault")}
              </Button>
            </div>
          }
        />
        <SettingsRow
          title={t("orderTitle")}
          hint={t("orderHint")}
          action={
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className="size-10"
                aria-label={t("moveUp")}
                disabled={isPending || isFirst}
                onClick={() =>
                  run(
                    () => moveAccount({ accountId, direction: "up" }),
                    t("moved"),
                  )
                }
              >
                <ArrowUp aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className="size-10"
                aria-label={t("moveDown")}
                disabled={isPending || isLast}
                onClick={() =>
                  run(
                    () => moveAccount({ accountId, direction: "down" }),
                    t("moved"),
                  )
                }
              >
                <ArrowDown aria-hidden="true" />
              </Button>
            </div>
          }
        />
        <SettingsRow
          title={t("archiveTitle")}
          hint={t("archiveHint")}
          action={
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className={ROW_ACTION}
                disabled={isPending}
                onClick={() =>
                  archiveConfirm.press(() => {
                    if (!confirmDiscard()) return;
                    run(() => archiveAccount({ accountId }), t("archived"));
                  })
                }
              >
                {archiveConfirm.armed ? t("confirmArchive") : t("archive")}
              </Button>
            </div>
          }
        />
      </div>
    </section>
  );
}

/** An archived account in the sheet: restore it, or delete it if unused. */
export function ArchivedAccountActions({
  accountId,
  inUse,
  onDeleted,
}: {
  accountId: number;
  /** Trades or ledger entries point at it: it can only stay archived. */
  inUse: boolean;
  /** The account is gone, so the sheet's parameter must go too. */
  onDeleted: () => void;
}) {
  const { isPending, run } = useAccountAction();
  const deleteConfirm = useTwoClickConfirm();
  const t = useTranslations("settings.actions");
  const tCommon = useTranslations("common");

  return (
    <div className="flex flex-col divide-y">
      <SettingsRow
        title={t("restoreTitle")}
        hint={t("restoreHint")}
        action={
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className={ROW_ACTION}
              disabled={isPending}
              onClick={() =>
                run(() => unarchiveAccount({ accountId }), t("restored"))
              }
            >
              <ArchiveRestore aria-hidden="true" />
              {t("restore")}
            </Button>
          </div>
        }
      />
      <SettingsRow
        title={t("deleteTitle")}
        hint={inUse ? t("deleteHintInUse") : t("deleteHint")}
        action={
          <div className="flex gap-2">
            {!inUse && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className={`${ROW_ACTION} border-negative/50 text-negative hover:bg-negative/10 hover:text-negative`}
                disabled={isPending}
                onClick={() =>
                  deleteConfirm.press(() =>
                    run(
                      () => hardDeleteAccount({ accountId }),
                      t("deleted"),
                      onDeleted,
                    ),
                  )
                }
              >
                {deleteConfirm.armed
                  ? tCommon("confirmDelete")
                  : t("deleteTitle")}
              </Button>
            )}
          </div>
        }
      />
    </div>
  );
}
