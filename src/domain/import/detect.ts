// What kind of export a file is, and which column holds what.
//
// Detection reads the header row and nothing else. It is deliberately strict:
// a file it half-recognises would be worse than one it rejects, because the
// preview would show plausible rows built from the wrong columns.
//
// The formats are a fixed list, each built against a real export: a
// Tradovate fills export and an FTMO (MetaTrader) account history. A header
// has to match exactly one of them. The round-trip and TradingView headers are
// not written down anywhere yet, and a detector against guessed column names
// would be built against a guess; they join the list once real exports exist.

import type { ImportShape } from "./types.ts";

/** Where each field the fill importer needs sits in a row. */
export interface FillColumns {
  fillId: number;
  timestamp: number;
  action: number;
  quantity: number;
  price: number;
  contract: number;
  /**
   * `_orderId`, when the export has it. Optional, so a file without it still
   * imports; it is only needed to join a Tradovate Orders export.
   */
  orderId: number | null;
  /**
   * `commission`, when the export has it: what the broker charged per fill.
   * Optional like `orderId` — a file without it still imports, with the
   * commission left to the account's rate.
   */
  commission: number | null;
}

export interface DetectedFills {
  shape: Extract<ImportShape, "fills">;
  columns: FillColumns;
}

/** Where each field of an FTMO row sits. Every row is a whole round trip. */
export interface FtmoColumns {
  ticket: number;
  openTime: number;
  type: number;
  lots: number;
  symbol: number;
  entryPrice: number;
  stopLoss: number;
  closeTime: number;
  exitPrice: number;
  swap: number;
  commission: number;
  profit: number;
}

export interface DetectedFtmo {
  shape: Extract<ImportShape, "ftmo">;
  columns: FtmoColumns;
}

export type DetectedShape = DetectedFills | DetectedFtmo;

/**
 * The columns the fill shape is recognised by, lowercased.
 *
 * These are the machine-readable columns of a Tradovate fills export, not its
 * display columns. The display pair (`Fill ID`, `Timestamp`, `B/S`) carries
 * the same values formatted for a human — and `Timestamp` is rendered in
 * whatever zone the platform is set to, which is exactly what the import must
 * not depend on. `_timestamp` is unambiguous UTC.
 */
const FILL_COLUMNS: Record<
  Exclude<keyof FillColumns, "orderId" | "commission">,
  string
> = {
  fillId: "_id",
  timestamp: "_timestamp",
  action: "_action",
  quantity: "_qty",
  price: "_price",
  contract: "contract",
};

const FILL_ORDER_ID = "_orderid";
const FILL_COMMISSION = "commission";

/**
 * The columns an FTMO export is recognised by, lowercased, as the German
 * MetaTrader history writes them. `Preis` appears twice — the open price and
 * the close price — so it is resolved by position, not by name.
 */
const FTMO_COLUMNS: Record<
  Exclude<keyof FtmoColumns, "entryPrice" | "exitPrice">,
  string
> = {
  ticket: "ticket",
  openTime: "öffnen",
  type: "typ",
  lots: "lots",
  symbol: "symbol",
  stopLoss: "sl",
  closeTime: "schließung",
  swap: "swap",
  commission: "kommission",
  profit: "gewinn",
};

const FTMO_PRICE = "preis";

/** The FTMO header as the error names it. */
const FTMO_EXPECTED = [
  "Ticket",
  "Öffnen",
  "Typ",
  "Lots",
  "Symbol",
  "Preis",
  "SL",
  "Schließung",
  "Preis",
  "Swap",
  "Kommission",
  "Gewinn",
];

/** How many headers the error names before it gives up. */
const MAX_LISTED_HEADERS = 25;

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

function indexHeader(header: string[]): Map<string, number> {
  const byName = new Map<string, number>();
  header.forEach((name, index) => {
    const key = normalizeName(name);
    // First occurrence wins: a duplicated header is the file's problem, and
    // silently preferring the later one would be surprising.
    if (key !== "" && !byName.has(key)) byName.set(key, index);
  });
  return byName;
}

function describe(header: string[]): FoundHeaders {
  const listed = header.slice(0, MAX_LISTED_HEADERS).map((name) => name.trim());
  return { listed, more: header.length - listed.length };
}

function detectFills(byName: Map<string, number>): DetectedFills | null {
  const columns = {} as FillColumns;
  for (const [field, name] of Object.entries(FILL_COLUMNS)) {
    const index = byName.get(name);
    if (index === undefined) return null;
    columns[field as keyof typeof FILL_COLUMNS] = index;
  }
  columns.orderId = byName.get(FILL_ORDER_ID) ?? null;
  columns.commission = byName.get(FILL_COMMISSION) ?? null;
  return { shape: "fills", columns };
}

function detectFtmo(
  header: string[],
  byName: Map<string, number>,
): DetectedFtmo | null {
  const named = {} as Omit<FtmoColumns, "entryPrice" | "exitPrice">;
  for (const [field, name] of Object.entries(FTMO_COLUMNS)) {
    const index = byName.get(name);
    if (index === undefined) return null;
    named[field as keyof typeof named] = index;
  }

  // The first `Preis` is the open price, the second the close price. Both
  // are checked against the time column they belong to, so a file that has
  // them the other way round is rejected instead of read backwards.
  const prices = header.flatMap((name, index) =>
    normalizeName(name) === FTMO_PRICE ? [index] : [],
  );
  if (prices.length !== 2) return null;
  const [entryPrice, exitPrice] = prices;
  if (
    !(named.openTime < entryPrice && entryPrice < named.closeTime) ||
    !(named.closeTime < exitPrice)
  ) {
    return null;
  }

  return { shape: "ftmo", columns: { ...named, entryPrice, exitPrice } };
}

/** The headers a file has, as far as the error names them. */
export interface FoundHeaders {
  listed: string[];
  /** How many headers follow the listed ones. */
  more: number;
}

/**
 * Why a header matched no known export, or more than one. Data, not a
 * sentence: the file step words it in the interface language, and it says
 * what was looked for as well as what was there — "unrecognised file" alone
 * leaves the user with nothing to compare.
 */
export type UnrecognisedFile =
  | { kind: "ambiguous"; shapes: ImportShape[]; found: FoundHeaders }
  | {
      kind: "unknown";
      fillColumns: string[];
      /** Empty when every name is there but the columns are not in place. */
      fillMissing: string[];
      ftmoColumns: string[];
      ftmoMissing: string[];
      found: FoundHeaders;
    };

export class UnrecognisedFileError extends Error {
  constructor(readonly detail: UnrecognisedFile) {
    super(`unrecognised file: ${detail.kind}`);
    this.name = "UnrecognisedFileError";
  }
}

/**
 * The shape of a file, or a thrown `UnrecognisedFileError` naming the headers
 * it did find. Exactly one format has to match.
 */
export function detectShape(header: string[]): DetectedShape {
  const byName = indexHeader(header);
  const matches = [detectFills(byName), detectFtmo(header, byName)].filter(
    (match): match is DetectedShape => match !== null,
  );

  if (matches.length === 1) return matches[0];

  if (matches.length > 1) {
    throw new UnrecognisedFileError({
      kind: "ambiguous",
      shapes: matches.map((match) => match.shape),
      found: describe(header),
    });
  }

  const missing = (names: string[]) =>
    [...new Set(names)].filter((name) => !byName.has(normalizeName(name)));

  throw new UnrecognisedFileError({
    kind: "unknown",
    fillColumns: Object.values(FILL_COLUMNS),
    fillMissing: missing(Object.values(FILL_COLUMNS)),
    ftmoColumns: FTMO_EXPECTED,
    ftmoMissing: missing(FTMO_EXPECTED),
    found: describe(header),
  });
}

/** Where each field of a Tradovate Orders export sits. One row is one order. */
export interface OrderColumns {
  orderId: number;
  side: number;
  contract: number;
  type: number;
  stopPrice: number;
  fillTime: number;
  lastChange: number;
}

/**
 * The columns a Tradovate Orders export is recognised by, lowercased.
 *
 * It has no UTC column: `Fill Time` and `Timestamp` are in the platform's
 * display zone. That is why the file never supplies a trade, only a stop —
 * and why its two times are only ever compared with each other
 * (tradovate-orders.ts). `Timestamp` is the time of the order's last change,
 * not of its creation.
 */
const ORDER_COLUMNS: Record<keyof OrderColumns, string> = {
  orderId: "orderid",
  side: "b/s",
  contract: "contract",
  type: "type",
  stopPrice: "stop price",
  fillTime: "fill time",
  lastChange: "timestamp",
};

/**
 * The columns of a Tradovate Orders export, or null when the header is not
 * one. Kept apart from `detectShape` on purpose: an Orders export is never a
 * file of trades on its own, so it must not become a shape the import can be.
 */
export function detectOrders(header: string[]): OrderColumns | null {
  const byName = indexHeader(header);
  const columns = {} as OrderColumns;
  for (const [field, name] of Object.entries(ORDER_COLUMNS)) {
    const index = byName.get(name);
    if (index === undefined) return null;
    columns[field as keyof OrderColumns] = index;
  }
  return columns;
}
