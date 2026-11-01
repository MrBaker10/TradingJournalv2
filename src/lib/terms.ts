// The terms behind the info icons (Design.md, Info popover). Name and text
// live in the dictionaries (terms.<key> in src/lib/i18n/messages/), worded
// from GLOSSARY.md, which stays the source of truth and is never read at
// runtime; src/lib/__tests__/terms.test.ts checks that every entry named here
// still exists there and that both languages explain every term.

export interface TermExplanation {
  /** The GLOSSARY.md entries the text is worded from. */
  glossaryEntries: readonly string[];
}

export const TERM_EXPLANATIONS = {
  missedSetup: { glossaryEntries: ["Missed setup"] },
  byTheBook: { glossaryEntries: ["By the book"] },
  practiceAccount: { glossaryEntries: ["Practice account"] },
  copyTrade: { glossaryEntries: ["Copy trade"] },
  streak: { glossaryEntries: ["Streak"] },
  graceDay: { glossaryEntries: ["Grace day"] },
  consistencyScore: { glossaryEntries: ["Consistency score"] },
  chartClock: { glossaryEntries: ["Chart clock"] },
  rMultiple: { glossaryEntries: ["R multiple"] },
  mfeMae: { glossaryEntries: ["MFE", "MAE"] },
  ledgerNet: { glossaryEntries: ["Ledger net"] },
} as const satisfies Record<string, TermExplanation>;

export type TermKey = keyof typeof TERM_EXPLANATIONS;
