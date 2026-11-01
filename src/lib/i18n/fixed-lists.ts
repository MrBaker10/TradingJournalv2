import { useTranslations } from "next-intl";
import { confluenceGroupKey } from "../../db/trade-tag-definitions.ts";

// Confluences and mistakes are stored with a stable `key` and an English
// `label`; the interface shows the dictionary text for the key
// (fixedLists.* in messages/). A row the dictionary does not know, such as one
// added to the database by hand, falls back to its stored label rather than
// showing a raw key.

type FixedListsTranslator = ReturnType<typeof useTranslations<"fixedLists">>;
type FixedList = "confluenceGroups" | "confluences" | "mistakes";

interface StoredTag {
  key: string;
  label: string;
}

export interface FixedListLabels {
  confluence: (tag: StoredTag) => string;
  mistake: (tag: StoredTag) => string;
  /** The heading of a stored `confluence_tags.group`. */
  confluenceGroup: (group: string) => string;
}

/** For async server components: pass `await getTranslations("fixedLists")`. */
export function fixedListLabels(t: FixedListsTranslator): FixedListLabels {
  // The key comes from the database, so the typed key union cannot check it;
  // `has` does at runtime.
  const text = (list: FixedList, key: string, fallback: string) => {
    const path = `${list}.${key}` as Parameters<FixedListsTranslator>[0];
    return t.has(path) ? t(path) : fallback;
  };
  return {
    confluence: (tag) => text("confluences", tag.key, tag.label),
    mistake: (tag) => text("mistakes", tag.key, tag.label),
    confluenceGroup: (group) => {
      const key = confluenceGroupKey(group);
      return key === undefined ? group : text("confluenceGroups", key, group);
    },
  };
}

export function useFixedListLabels(): FixedListLabels {
  return fixedListLabels(useTranslations("fixedLists"));
}
