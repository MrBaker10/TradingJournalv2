// The fixed lists of confluences and mistakes the app ships. Pure data, so
// the seeder and the dictionary completeness test read the same lists.
//
// `key` is the stable natural key: the interface shows the dictionary text for
// it (fixedLists.* in src/lib/i18n/messages/), and the seeder stays idempotent
// on it. `label` is the English reference, written by CSV export. Migration
// 0035 filled the keys of existing rows from the label with `tagKey`'s rule,
// so a key here must equal `tagKey(label)`; tests check that.

export interface TagDefinition {
  key: string;
  label: string;
}

export interface ConfluenceGroupDefinition {
  /** Dictionary key of the group heading; the stored `group` is `label`. */
  key: string;
  label: string;
  tags: readonly TagDefinition[];
}

export const CONFLUENCE_GROUPS: readonly ConfluenceGroupDefinition[] = [
  {
    key: "session",
    label: "Session",
    tags: [
      { key: "opening_range", label: "Opening Range" },
      { key: "orb_high", label: "ORB High" },
      { key: "orb_low", label: "ORB Low" },
      { key: "china_open", label: "China Open" },
      { key: "tdo", label: "TDO" },
      { key: "comex_open", label: "COMEX Open" },
      { key: "nyo", label: "NYO" },
      { key: "session_open", label: "Session Open" },
      { key: "prev_day_high", label: "Prev Day High" },
      { key: "prev_day_low", label: "Prev Day Low" },
      { key: "pd_50", label: "PD 50%" },
      { key: "prev_week_high", label: "Prev Week High" },
      { key: "prev_week_low", label: "Prev Week Low" },
      { key: "pw_50", label: "PW 50%" },
      { key: "overnight_high", label: "Overnight High" },
      { key: "overnight_low", label: "Overnight Low" },
      { key: "asia_high", label: "Asia High" },
      { key: "asia_low", label: "Asia Low" },
      { key: "london_high", label: "London High" },
      { key: "london_low", label: "London Low" },
    ],
  },
  {
    key: "volume_profile",
    label: "Volume Profile",
    tags: [
      { key: "point_of_control", label: "Point of Control" },
      { key: "value_area_high", label: "Value Area High" },
      { key: "value_area_low", label: "Value Area Low" },
      { key: "developing_vah", label: "Developing VAH" },
      { key: "developing_poc", label: "Developing POC" },
      { key: "developing_val", label: "Developing VAL" },
      { key: "current_week_vah", label: "Current Week VAH" },
      { key: "current_week_poc", label: "Current Week POC" },
      { key: "current_week_val", label: "Current Week VAL" },
      { key: "prev_day_vah", label: "Prev Day VAH" },
      { key: "prev_day_poc", label: "Prev Day POC" },
      { key: "prev_day_val", label: "Prev Day VAL" },
      { key: "prev_week_vah", label: "Prev Week VAH" },
      { key: "prev_week_poc", label: "Prev Week POC" },
      { key: "prev_week_val", label: "Prev Week VAL" },
      { key: "overnight_vah", label: "Overnight VAH" },
      { key: "overnight_poc", label: "Overnight POC" },
      { key: "overnight_val", label: "Overnight VAL" },
      { key: "volume_shelf", label: "Volume Shelf" },
    ],
  },
  {
    key: "ict",
    label: "ICT",
    tags: [
      { key: "fair_value_gap", label: "Fair Value Gap" },
      { key: "htf_fvg", label: "HTF FVG" },
      { key: "order_block", label: "Order Block" },
      { key: "liquidity_sweep", label: "Liquidity Sweep" },
      { key: "cisd", label: "CISD" },
    ],
  },
  {
    key: "derived",
    label: "Derived",
    tags: [
      { key: "vwap", label: "VWAP" },
      { key: "ny_vwap", label: "NY VWAP" },
      { key: "vwap_band_1", label: "VWAP Band 1" },
      { key: "vwap_band_2", label: "VWAP Band 2" },
      { key: "5m_9ema", label: "5m 9EMA" },
      { key: "5m_20ema", label: "5m 20EMA" },
      { key: "trendline", label: "Trendline" },
      { key: "round_number", label: "Round Number" },
    ],
  },
  {
    key: "continuation",
    label: "Continuation",
    tags: [
      { key: "5m_fvg", label: "5m FVG" },
      { key: "15m_fvg", label: "15m FVG" },
      { key: "30m_fvg", label: "30m FVG" },
      { key: "1h_fvg", label: "1H FVG" },
      { key: "4h_fvg", label: "4H FVG" },
    ],
  },
  {
    key: "other",
    label: "Other",
    tags: [{ key: "other", label: "Other" }],
  },
];

export const MISTAKES: readonly TagDefinition[] = [
  { key: "chased_entry", label: "chased entry" },
  { key: "moved_stop", label: "moved stop" },
  { key: "cut_winner_early", label: "cut winner early" },
  { key: "oversized", label: "oversized" },
  { key: "no_confluence", label: "no confluence" },
  { key: "traded_news", label: "traded news" },
  { key: "revenge_trade", label: "revenge trade" },
  { key: "broke_daily_limit", label: "broke daily limit" },
  { key: "traded_outside_session", label: "traded outside session" },
  { key: "ignored_higher_timeframe", label: "ignored higher timeframe" },
];

/**
 * The key a label gets: lower case, every run of other characters one
 * underscore, none at either end. The same rule as migration 0035's SQL.
 */
export function tagKey(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/** The dictionary key of a stored confluence group, if the app ships it. */
export function confluenceGroupKey(group: string): string | undefined {
  return CONFLUENCE_GROUPS.find((definition) => definition.label === group)
    ?.key;
}
