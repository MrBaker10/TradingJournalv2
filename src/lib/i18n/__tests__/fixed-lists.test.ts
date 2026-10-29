import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import {
  CONFLUENCE_GROUPS,
  MISTAKES,
  tagKey,
} from "../../../db/trade-tag-definitions.ts";
import { fixedListLabels } from "../fixed-lists.ts";
import de from "../messages/de.json";
import en from "../messages/en.json";

function labelsFor(language: "en" | "de") {
  const t = createTranslator({
    locale: language,
    messages: language === "de" ? de : en,
    namespace: "fixedLists",
  });
  return fixedListLabels(t as Parameters<typeof fixedListLabels>[0]);
}

describe("trade tag definitions", () => {
  const confluences = CONFLUENCE_GROUPS.flatMap((group) => group.tags);

  // Migration 0035 filled existing rows with this rule; a key that broke it
  // would make the seeder insert a second row beside the migrated one.
  it.each([...confluences, ...MISTAKES])(
    "keys $label by the migration's rule",
    (tag) => {
      expect(tag.key).toBe(tagKey(tag.label));
    },
  );

  it("gives every confluence and every mistake its own key", () => {
    const confluenceKeys = confluences.map((tag) => tag.key);
    const mistakeKeys = MISTAKES.map((tag) => tag.key);
    expect(new Set(confluenceKeys).size).toBe(confluenceKeys.length);
    expect(new Set(mistakeKeys).size).toBe(mistakeKeys.length);
  });

  it("derives keys from odd labels", () => {
    expect(tagKey("PD 50%")).toBe("pd_50");
    expect(tagKey("5m 9EMA")).toBe("5m_9ema");
    expect(tagKey(" Prev  Day-High ")).toBe("prev_day_high");
  });
});

describe("fixedListLabels", () => {
  it("shows the German text for a stored tag", () => {
    const labels = labelsFor("de");
    expect(labels.mistake({ key: "moved_stop", label: "moved stop" })).toBe(
      "Stop verschoben",
    );
    expect(labels.confluence({ key: "other", label: "Other" })).toBe(
      "Sonstiges",
    );
    expect(labels.confluenceGroup("Derived")).toBe("Abgeleitet");
  });

  it("shows the English text in English", () => {
    const labels = labelsFor("en");
    expect(labels.mistake({ key: "moved_stop", label: "moved stop" })).toBe(
      "moved stop",
    );
    expect(labels.confluenceGroup("Volume Profile")).toBe("Volume Profile");
  });

  // Confluence levels are chart jargon and stay English in German; only the
  // catch-all "Other" is translated.
  it("keeps every confluence level English in German", () => {
    const labels = labelsFor("de");
    for (const tag of CONFLUENCE_GROUPS.flatMap((group) => group.tags)) {
      if (tag.key === "other") continue;
      expect(labels.confluence(tag)).toBe(tag.label);
    }
  });

  it("falls back to the stored label for a key the dictionary does not know", () => {
    const labels = labelsFor("de");
    expect(labels.mistake({ key: "hand_added", label: "hand added" })).toBe(
      "hand added",
    );
    expect(labels.confluence({ key: "hand_added", label: "Hand Added" })).toBe(
      "Hand Added",
    );
    expect(labels.confluenceGroup("Hand group")).toBe("Hand group");
  });
});
