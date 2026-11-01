import { describe, expect, it } from "vitest";
import { STRATEGY_CHAPTERS } from "../../../components/strategies/strategy-chapters.ts";
import {
  CONFLUENCE_GROUPS,
  MISTAKES,
} from "../../../db/trade-tag-definitions.ts";
import { DRAWDOWN_TYPES } from "../../../domain/account-rules.ts";
import {
  ANALYTICS_METRICS,
  ANALYTICS_QUESTIONS,
  DIMENSION_IDS,
  NOTED_DIMENSIONS,
} from "../../../domain/analytics.ts";
import { BADGE_DEFINITIONS } from "../../../domain/badges.ts";
import { ECON_IMPACTS, ECON_TABS } from "../../../domain/econ.ts";
import { EXCURSION_KINDS, OUTCOMES } from "../../../domain/execution.ts";
import { BROKER_OWNED_FIELDS } from "../../../domain/import/outcome.ts";
import { INVALID_REASONS, STOP_NOTICES } from "../../../domain/import/types.ts";
import { EXPENSE_CATEGORIES, LEDGER_KINDS } from "../../../domain/ledger.ts";
import { PROGRAM_FIELD_LABELS } from "../../../lib/prop-firms/parse.ts";
import { CHECKLIST_PHASES } from "../../../schemas/checklist.ts";
import { importShapeEnum } from "../../../schemas/import.ts";
import { feltEnum, resultEnum } from "../../../schemas/trades.ts";
import de from "../messages/de.json";
import en from "../messages/en.json";

/** Every leaf as `dotted.key → value`, so two dictionaries compare as sets. */
function leaves(node: unknown, prefix = ""): Map<string, unknown> {
  const out = new Map<string, unknown>();
  if (node !== null && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      for (const [leafKey, leaf] of leaves(
        value,
        prefix ? `${prefix}.${key}` : key,
      )) {
        out.set(leafKey, leaf);
      }
    }
  } else {
    out.set(prefix, node);
  }
  return out;
}

describe("dictionaries, spec → Dictionaries", () => {
  const english = leaves(en);
  const german = leaves(de);

  it("German has exactly the English keys", () => {
    expect([...german.keys()].sort()).toEqual([...english.keys()].sort());
  });

  it("no value is empty or anything but text", () => {
    for (const [key, value] of [...english, ...german]) {
      expect(typeof value, key).toBe("string");
      expect(String(value).trim(), key).not.toBe("");
    }
  });
});

describe("fixed lists, spec → Fixed lists", () => {
  const dictionaries = { en, de };

  describe.each(Object.entries(dictionaries))("%s", (_language, messages) => {
    const text = leaves(messages);

    it("names every confluence group and confluence the seeder writes", () => {
      for (const group of CONFLUENCE_GROUPS) {
        expect(
          text.has(`fixedLists.confluenceGroups.${group.key}`),
          group.key,
        ).toBe(true);
        for (const tag of group.tags) {
          expect(text.has(`fixedLists.confluences.${tag.key}`), tag.key).toBe(
            true,
          );
        }
      }
    });

    it("names every mistake the seeder writes", () => {
      for (const tag of MISTAKES) {
        expect(text.has(`fixedLists.mistakes.${tag.key}`), tag.key).toBe(true);
      }
    });

    it("titles and describes every badge", () => {
      for (const badge of BADGE_DEFINITIONS) {
        expect(text.has(`badges.defs.${badge.key}.title`), badge.key).toBe(
          true,
        );
        expect(
          text.has(`badges.defs.${badge.key}.description`),
          badge.key,
        ).toBe(true);
      }
    });
  });

  it("English reads like the stored labels and badge texts", () => {
    for (const group of CONFLUENCE_GROUPS) {
      expect(en.fixedLists.confluenceGroups).toHaveProperty(
        [group.key],
        group.label,
      );
      for (const tag of group.tags) {
        expect(en.fixedLists.confluences).toHaveProperty([tag.key], tag.label);
      }
    }
    for (const tag of MISTAKES) {
      expect(en.fixedLists.mistakes).toHaveProperty([tag.key], tag.label);
    }
    for (const badge of BADGE_DEFINITIONS) {
      expect(en.badges.defs).toHaveProperty([badge.key], {
        title: badge.title,
        description: badge.description,
      });
    }
  });
});

describe("trade values, spec → Dictionaries", () => {
  // The values tradeValueLabel translates; a missing entry would fall back to
  // the stored English without anyone noticing.
  const translated = {
    felt: feltEnum.options,
    result: resultEnum.options,
    setupType: ["Others"],
    entryModel: ["Other"],
  } as const;

  it.each(Object.entries({ en, de }))(
    "%s names every translated value",
    (_language, messages) => {
      const text = leaves(messages);
      for (const [field, values] of Object.entries(translated)) {
        for (const value of values) {
          expect(
            text.has(`tradeValues.${field}.${value}`),
            `${field}.${value}`,
          ).toBe(true);
        }
      }
    },
  );
});

describe("import and analytics codes, spec → Dictionaries", () => {
  // The import and Analytics name rows, reasons and dimensions by code; each
  // code is worded by the dictionary, so a code without text would show the
  // key itself.
  const coded = {
    "import.preview.invalid": INVALID_REASONS,
    "import.preview.stopNotices": STOP_NOTICES,
    "import.preview.fields": BROKER_OWNED_FIELDS,
    "import.shapes": importShapeEnum.options,
    "analytics.dimensions": DIMENSION_IDS.flatMap((id) => [
      `${id}.title`,
      `${id}.name`,
    ]),
    "analytics.questions": ANALYTICS_QUESTIONS.flatMap(({ id }) => [
      `${id}.title`,
      `${id}.hint`,
    ]),
    "analytics.notes": NOTED_DIMENSIONS,
    "analytics.metrics": ANALYTICS_METRICS,
    "analytics.execution.outcomes": OUTCOMES,
    "analytics.execution.kinds": EXCURSION_KINDS,
  } as const;

  it.each(Object.entries({ en, de }))(
    "%s words every code",
    (_language, messages) => {
      const text = leaves(messages);
      for (const [prefix, codes] of Object.entries(coded)) {
        for (const code of codes) {
          expect(text.has(`${prefix}.${code}`), `${prefix}.${code}`).toBe(true);
        }
      }
    },
  );
});

describe("remaining pages' codes, spec → Dictionaries", () => {
  // Strategies, ledger, prop firms, econ calendar and settings word these
  // codes by the dictionary; the program fields keep their file labels in
  // parse.ts and read as interface text on the page.
  const coded = {
    "strategies.chapters": STRATEGY_CHAPTERS.map(({ key }) => key),
    "strategies.placeholders": STRATEGY_CHAPTERS.map(({ key }) => key),
    "ledger.kinds": LEDGER_KINDS,
    "ledger.categories": EXPENSE_CATEGORIES,
    "econ.tabs": ECON_TABS,
    "econ.impacts": ECON_IMPACTS,
    "propFirms.fields": PROGRAM_FIELD_LABELS.map(([key]) => key),
    "settings.program.drawdownTypes": DRAWDOWN_TYPES,
    "settings.program.drawdownHelp": DRAWDOWN_TYPES,
    "checklist.phases": CHECKLIST_PHASES,
    "settings.checklist.newStep": CHECKLIST_PHASES,
  } as const;

  it.each(Object.entries({ en, de }))(
    "%s words every code",
    (_language, messages) => {
      const text = leaves(messages);
      for (const [prefix, codes] of Object.entries(coded)) {
        for (const code of codes) {
          expect(text.has(`${prefix}.${code}`), `${prefix}.${code}`).toBe(true);
        }
      }
    },
  );

  it("English names the program fields as the data file labels them", () => {
    for (const [key, label] of PROGRAM_FIELD_LABELS) {
      expect(en.propFirms.fields).toHaveProperty([key], label);
    }
  });
});
