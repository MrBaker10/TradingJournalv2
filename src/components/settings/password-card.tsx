"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { AuthSubmit } from "@/components/auth/auth-submit";
import { AuthTextField } from "@/components/auth/auth-text-field";
import { Button } from "@/components/ui/button";
import { notifyError } from "@/components/ui/toast";
import { useMessage } from "@/hooks/use-message";
import { authClient } from "@/lib/auth/auth-client";
import { changePasswordSchema } from "@/schemas/auth";
import { ROW_ACTION, SettingsRow } from "./settings-row";

const SUCCESS_HOLD_MS = 800;

type Field = "currentPassword" | "newPassword" | "confirmPassword";

export function PasswordCard({
  locked = false,
}: {
  /** The shared demo account: the row shows, its action does not. */
  locked?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<Field, string>>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const message = useMessage();
  const t = useTranslations("settings.security.password");
  const tCommon = useTranslations("common");

  function update(field: Field, value: string) {
    setValues({ ...values, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = changePasswordSchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        next[issue.path[0] as Field] ??= message(issue.message);
      }
      setErrors(next);
      return;
    }

    startTransition(async () => {
      const { error } = await authClient.changePassword({
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        // Any other device still signed in with the old password is signed
        // out; this one keeps its session.
        revokeOtherSessions: true,
      });
      if (error) {
        if (error.code === "INVALID_PASSWORD") {
          setErrors({ currentPassword: t("notCurrent") });
        } else {
          // The fields keep their input; only the attempt failed (Design.md §3.11).
          notifyError(t("failed"));
        }
        return;
      }
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setOpen(false);
        setValues({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }, SUCCESS_HOLD_MS);
    });
  }

  return (
    <SettingsRow
      title={t("title")}
      hint={t("hint")}
      action={
        !open &&
        !locked && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setOpen(true)}
            className={ROW_ACTION}
          >
            {t("change")}
          </Button>
        )
      }
    >
      {open && (
        <form
          onSubmit={handleSubmit}
          className="flex max-w-sm flex-col gap-4"
          noValidate
        >
          <AuthTextField
            label={t("current")}
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            value={values.currentPassword}
            onChange={(event) => update("currentPassword", event.target.value)}
            error={errors.currentPassword}
            disabled={isPending || success}
          />
          <AuthTextField
            label={t("new")}
            name="newPassword"
            type="password"
            autoComplete="new-password"
            value={values.newPassword}
            onChange={(event) => update("newPassword", event.target.value)}
            error={errors.newPassword}
            disabled={isPending || success}
          />
          <AuthTextField
            label={t("repeat")}
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={(event) => update("confirmPassword", event.target.value)}
            error={errors.confirmPassword}
            disabled={isPending || success}
          />
          <div className="flex items-center gap-3">
            <AuthSubmit
              pending={isPending}
              success={success ? t("changed") : null}
              pendingLabel={tCommon("saving")}
              fullWidth={false}
            >
              {t("change")}
            </AuthSubmit>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setErrors({});
              }}
              disabled={isPending || success}
              className="text-muted-foreground text-sm hover:text-foreground"
            >
              {tCommon("cancel")}
            </button>
          </div>
        </form>
      )}
    </SettingsRow>
  );
}
