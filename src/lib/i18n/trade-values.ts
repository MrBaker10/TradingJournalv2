import { useTranslations } from "next-intl";

// Stored choices of a trade that read in the interface language: felt, result
// and the catch-alls of setup type and entry model (tradeValues.* in
// messages/). Session, the other setup types and entry models and the
// direction are trading jargon and stay as stored (GLOSSARY.md → German
// interface). The database keeps the English value either way.

type TradeValuesTranslator = ReturnType<typeof useTranslations<"tradeValues">>;
export type TradeValueField = "felt" | "result" | "setupType" | "entryModel";

/** The value's dictionary text, or the stored value when it has none. */
export type TradeValueLabel = (field: TradeValueField, value: string) => string;

/** For async server components: pass `await getTranslations("tradeValues")`. */
export function tradeValueLabel(t: TradeValuesTranslator): TradeValueLabel {
  return (field, value) => {
    // The value comes from the database or an enum, so the typed key union
    // cannot check it; `has` does at runtime.
    const path = `${field}.${value}` as Parameters<TradeValuesTranslator>[0];
    return t.has(path) ? t(path) : value;
  };
}

export function useTradeValueLabel(): TradeValueLabel {
  return tradeValueLabel(useTranslations("tradeValues"));
}
