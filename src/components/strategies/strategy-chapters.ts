import type { StrategyContent } from "@/db/queries/strategies";

export type ChapterKey = Exclude<keyof StrategyContent, "name">;

/**
 * The five optional chapters in reading order. Each label is
 * `strategies.chapters.<key>` in the dictionary, each placeholder
 * `strategies.placeholders.<key>`.
 */
export const STRATEGY_CHAPTERS: { key: ChapterKey }[] = [
  { key: "prerequisites" },
  { key: "entry" },
  { key: "stopRisk" },
  { key: "exit" },
  { key: "exclusions" },
];
