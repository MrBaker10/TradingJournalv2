import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import de from "../i18n/messages/de.json";
import en from "../i18n/messages/en.json";
import { TERM_EXPLANATIONS, type TermKey } from "../terms.ts";

// GLOSSARY.md stays the source of truth and is never read at runtime; this
// check is what keeps the in-app explanations tied to it.
const glossary = readFileSync(join(process.cwd(), "GLOSSARY.md"), "utf8");
const entries = new Set(
  [...glossary.matchAll(/^\*\*(.+?)\*\*:\s*$/gm)].map((match) => match[1]),
);

const keys = Object.keys(TERM_EXPLANATIONS) as TermKey[];

describe("TERM_EXPLANATIONS", () => {
  it("explains the eleven terms the spec names", () => {
    expect(keys.map((key) => en.terms[key].name)).toEqual([
      "Missed setup",
      "By the book",
      "Practice account",
      "Copy trade",
      "Streak",
      "Grace day",
      "Consistency score",
      "Chart clock",
      "R multiple",
      "MFE / MAE",
      "Ledger net",
    ]);
  });

  it.each(keys)("finds every glossary entry behind %s", (key) => {
    for (const entry of TERM_EXPLANATIONS[key].glossaryEntries) {
      expect(entries).toContain(entry);
    }
  });

  it.each(keys)("explains %s in English and German", (key) => {
    for (const messages of [en, de]) {
      expect(messages.terms[key].name.length).toBeGreaterThan(0);
      expect(messages.terms[key].text.length).toBeGreaterThan(20);
    }
  });
});
