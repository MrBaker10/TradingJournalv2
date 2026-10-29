import { describe, expect, it } from "vitest";
import {
  CONFLUENCE_GROUPS,
  MISTAKES,
} from "../../../db/trade-tag-definitions.ts";
import { BADGE_DEFINITIONS } from "../../../domain/badges.ts";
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
