import { Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ROW_ACTION, SettingsRow } from "./settings-row";

// A server component: nothing here is interactive. The download is a plain
// anchor to the route handler, so no client bundle and no JavaScript are
// needed to get the file.
export function ExportCard() {
  const t = useTranslations("settings.data");
  return (
    <SettingsRow
      title={t("exportTitle")}
      hint={t("exportHint")}
      action={
        <a
          href="/api/export/trades"
          download
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            ROW_ACTION,
          )}
        >
          <Download aria-hidden="true" />
          {t("download")}
        </a>
      }
    />
  );
}
