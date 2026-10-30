"use client";

import { Upload } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { FieldLabel } from "@/components/trades/form-blocks";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  detectOrders,
  detectShape,
  type UnrecognisedFile,
  UnrecognisedFileError,
} from "@/domain/import/detect";
import { pairFills } from "@/domain/import/fills";
import { readFtmoRows } from "@/domain/import/ftmo";
import {
  type InstrumentRef,
  normalizeFills,
  normalizeTrades,
} from "@/domain/import/normalize";
import { applyOrderStops, readOrders } from "@/domain/import/tradovate-orders";
import { decodeByHeader, headerOf } from "@/lib/csv/decode";
import { parseDelimited } from "@/lib/csv/parse";
import { formatFixed } from "@/lib/numbers";
import {
  MAX_IMPORT_BYTES,
  MAX_IMPORT_ROWS,
  PASTED_ROWS_FILENAME,
} from "@/schemas/import";
import type { ParsedFile } from "./import-wizard";
import { StepError } from "./step-error";

interface FileStepProps {
  instruments: InstrumentRef[];
  timeZone: string;
  onParsed: (file: ParsedFile) => void;
}

const MAX_MB = Math.round(MAX_IMPORT_BYTES / (1024 * 1024));

/**
 * Whether a header belongs to a known export. Used to pick the encoding: an
 * FTMO file comes as UTF-8, Windows-1252 or Mac Roman, and only its header
 * tells which (src/lib/csv/decode.ts).
 */
function isKnownHeader(header: string[]): boolean {
  if (detectOrders(header) !== null) return true;
  try {
    detectShape(header);
    return true;
  } catch {
    return false;
  }
}

/** What a chosen file is, told by its header alone. */
type FileKind = "orders" | "trades" | "unknown";

/** A chosen file, decoded and classified once. */
interface ChosenFile {
  name: string;
  text: string;
  kind: FileKind;
}

function kindOf(text: string): FileKind {
  let header: string[];
  try {
    header = headerOf(text);
  } catch {
    return "unknown";
  }
  if (detectOrders(header) !== null) return "orders";
  try {
    detectShape(header);
    return "trades";
  } catch {
    return "unknown";
  }
}

/**
 * Step one: get the rows out of a file, in the browser.
 *
 * The whole pipeline runs here — parse, detect, normalise, pair, normalise
 * again — so that the file itself never travels. Every stage is a pure module
 * with its own tests; this component only sequences them and turns a thrown
 * detection error into a line the user can read.
 */
export function FileStep({ instruments, timeZone, onParsed }: FileStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pasted, setPasted] = useState("");
  const [error, setError] = useState<string | null>(null);
  const t = useTranslations("import");
  const language = useLocale();
  const limits = { maxRows: MAX_IMPORT_ROWS, maxMb: String(MAX_MB) };

  /** What was looked for and what was there, in the interface language. */
  function unrecognised(detail: UnrecognisedFile): string {
    const { listed, more } = detail.found;
    const found =
      listed.length === 0
        ? t("file.detect.noColumns")
        : more > 0
          ? t("file.detect.more", {
              listed: listed.join(", "),
              more: more,
            })
          : listed.join(", ");
    if (detail.kind === "ambiguous") {
      return t("file.detect.ambiguous", {
        shapes: detail.shapes.map((shape) => t(`shapes.${shape}`)).join(", "),
        found,
      });
    }
    const missing = (names: string[]) =>
      names.join(", ") || t("file.detect.noneMissing");
    return t("file.detect.unknown", {
      fillColumns: detail.fillColumns.join(", "),
      fillMissing: missing(detail.fillMissing),
      ftmoColumns: detail.ftmoColumns.join(", "),
      ftmoMissing: missing(detail.ftmoMissing),
      found,
    });
  }

  function read(text: string, filename: string, ordersText: string | null) {
    setError(null);

    let rows: string[][];
    try {
      rows = parseDelimited(text);
    } catch {
      setError(t("file.errors.notDelimited"));
      return;
    }

    const [header, ...data] = rows;
    if (header === undefined || data.length === 0) {
      setError(t("file.errors.noRows"));
      return;
    }

    // Counted before anything is built, and never silently truncated.
    if (data.length > MAX_IMPORT_ROWS) {
      setError(t("file.errors.tooManyRows", { rows: data.length, ...limits }));
      return;
    }

    let detected: ReturnType<typeof detectShape>;
    try {
      detected = detectShape(header);
    } catch (thrown) {
      setError(
        thrown instanceof UnrecognisedFileError
          ? unrecognised(thrown.detail)
          : t("file.errors.unrecognised"),
      );
      return;
    }

    if (ordersText !== null && detected.shape !== "fills") {
      setError(t("file.errors.ordersWrongPartner"));
      return;
    }

    // A fill-level file is paired into round trips first; an FTMO row
    // already is one. Both then meet the same instrument resolution.
    const { trades: paired, invalid: unreadable } =
      detected.shape === "fills"
        ? (() => {
            const read = normalizeFills(data, detected.columns, timeZone);
            return { trades: pairFills(read.fills), invalid: read.invalid };
          })()
        : readFtmoRows(data, detected.columns, timeZone);

    // The Orders export adds stops and nothing else: every trade comes from
    // the fills file (tradovate-orders.ts).
    let trades = paired;
    if (ordersText !== null) {
      let orderRows: string[][];
      try {
        orderRows = parseDelimited(ordersText);
      } catch {
        setError(t("file.errors.ordersNotDelimited"));
        return;
      }
      const [orderHeader, ...orderData] = orderRows;
      const columns =
        orderHeader === undefined ? null : detectOrders(orderHeader);
      if (columns === null) {
        setError(t("file.errors.ordersUnrecognised"));
        return;
      }
      if (orderData.length > MAX_IMPORT_ROWS) {
        setError(
          t("file.errors.ordersTooManyRows", {
            rows: orderData.length,
            ...limits,
          }),
        );
        return;
      }
      trades = applyOrderStops(paired, readOrders(orderData, columns));
    }

    const { rows: normalized, invalid: unknown } = normalizeTrades(
      trades,
      instruments,
    );

    if (normalized.length === 0) {
      setError(t("file.errors.noTrades"));
      return;
    }

    onParsed({
      filename,
      shape: detected.shape,
      sourceRows: data.length,
      rows: normalized,
      invalid: [...unreadable, ...unknown].sort(
        (a, b) => a.sourceRow - b.sourceRow,
      ),
    });
  }

  /**
   * One file, or a Tradovate fills export together with its Orders export.
   * Which is which is told by the header, not by the order they were picked in.
   */
  function readChosen(files: ChosenFile[]) {
    const orders = files.filter((file) => file.kind === "orders");
    const others = files.filter((file) => file.kind !== "orders");

    if (others.length === 0) {
      setError(
        files.length === 1
          ? t("file.errors.ordersAlone")
          : t("file.errors.oneOrTwo"),
      );
      return;
    }

    if (others.length === 2) {
      // Two files and no Orders export among them. When one of them is a
      // known export, the other was meant to be its Orders export: say which
      // file that is, rather than rejecting the pair without a reason.
      const unknown = others.filter((file) => file.kind === "unknown");
      setError(
        unknown.length === 1
          ? t("file.errors.notOrders", { name: unknown[0].name })
          : t("file.errors.oneOrTwo"),
      );
      return;
    }

    read(others[0].text, others[0].name, orders[0]?.text ?? null);
  }

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    // Cleared so picking the same file again still fires a change.
    event.target.value = "";
    if (files.length === 0) return;

    if (files.length > 2) {
      setError(t("file.errors.oneOrTwo"));
      return;
    }

    // Checked on the size, before a single byte is read into memory.
    const tooLarge = files.find((file) => file.size > MAX_IMPORT_BYTES);
    if (tooLarge !== undefined) {
      setError(
        t("file.errors.tooLarge", {
          name: tooLarge.name,
          size: formatFixed(tooLarge.size / (1024 * 1024), 1, language),
          ...limits,
        }),
      );
      return;
    }

    Promise.all(
      files.map((file) =>
        file.arrayBuffer().then((bytes): ChosenFile => {
          const text = decodeByHeader(bytes, isKnownHeader);
          return { name: file.name, text, kind: kindOf(text) };
        }),
      ),
    ).then(readChosen, () => setError(t("file.errors.unopenable")));
  }

  function handlePaste() {
    if (pasted.trim() === "") return;
    read(pasted, PASTED_ROWS_FILENAME, null);
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold text-lg">{t("file.heading")}</h2>
        <p className="text-muted-foreground text-xs">
          {t("file.intro", limits)}
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
        multiple
        className="hidden"
        onChange={handleFile}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="group flex h-28 flex-col items-center justify-center gap-2 rounded-xl border border-input border-dashed text-muted-foreground outline-none transition-[color,background-color,border-color,translate] duration-150 hover:-translate-y-px hover:border-foreground/30 hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Upload className="size-5" aria-hidden="true" />
        <span className="text-sm">{t("file.select")}</span>
      </button>

      <div className="flex flex-col gap-1">
        <FieldLabel htmlFor="import-paste">{t("file.pasteLabel")}</FieldLabel>
        <Textarea
          id="import-paste"
          rows={4}
          value={pasted}
          onChange={(event) => setPasted(event.target.value)}
          placeholder={t("file.pastePlaceholder")}
          className="min-h-24 font-mono text-[13px]"
        />
      </div>
      <Button
        type="button"
        size="lg"
        variant="outline"
        className="h-10 self-start px-4"
        disabled={pasted.trim() === ""}
        onClick={handlePaste}
      >
        {t("file.readPasted")}
      </Button>

      <StepError message={error} />
    </section>
  );
}
