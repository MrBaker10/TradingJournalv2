import { db } from "../index.ts";
import { confluenceTags, mistakeTags } from "../schema/trades.ts";
import { CONFLUENCE_GROUPS, MISTAKES } from "../trade-tag-definitions.ts";

/** Whatever runs the statements: the shared client, or a transaction. */
export type WriteExecutor = Pick<typeof db, "insert">;

/**
 * Writes the fixed confluence and mistake lists. Idempotent on `key`: a row
 * that already has its key is left as it is, so re-running changes nothing.
 * Returns how many rows were new.
 */
export async function seedTradeTags(
  executor: WriteExecutor = db,
): Promise<{ confluences: number; mistakes: number }> {
  const insertedConfluences = await executor
    .insert(confluenceTags)
    .values(
      CONFLUENCE_GROUPS.flatMap((group) =>
        group.tags.map((tag) => ({
          key: tag.key,
          group: group.label,
          label: tag.label,
        })),
      ),
    )
    .onConflictDoNothing({ target: confluenceTags.key })
    .returning({ id: confluenceTags.id });

  const insertedMistakes = await executor
    .insert(mistakeTags)
    .values(MISTAKES.map((tag) => ({ key: tag.key, label: tag.label })))
    .onConflictDoNothing({ target: mistakeTags.key })
    .returning({ id: mistakeTags.id });

  return {
    confluences: insertedConfluences.length,
    mistakes: insertedMistakes.length,
  };
}
