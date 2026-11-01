import { useTranslations } from "next-intl";
import { PASTED_ROWS_FILENAME } from "@/schemas/import";

/**
 * An import's filename as the wizard and the batch list show it. Pasted rows
 * are stored under a fixed name and read in the interface language; a real
 * file keeps its own name.
 */
export function useFilenameLabel() {
  const t = useTranslations("import.file");

  return (filename: string): string =>
    filename === PASTED_ROWS_FILENAME ? t("pastedName") : filename;
}
