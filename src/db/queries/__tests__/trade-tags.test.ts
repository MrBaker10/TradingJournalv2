import { TransactionRollbackError } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "../../index.ts";
import { confluenceTags, mistakeTags } from "../../schema/trades.ts";
import { CONFLUENCE_GROUPS, MISTAKES } from "../../trade-tag-definitions.ts";
import { seedTradeTags } from "../trade-tags.ts";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

// Rolled back like the other query tests: nothing here is ever committed.
async function inRollback(body: (tx: Tx) => Promise<void>) {
  try {
    await db.transaction(async (tx) => {
      await body(tx);
      tx.rollback();
    });
  } catch (error) {
    if (!(error instanceof TransactionRollbackError)) throw error;
  }
}

describe("seedTradeTags", () => {
  it("writes every definition with its key, group and label", async () => {
    await inRollback(async (tx) => {
      await seedTradeTags(tx);

      const confluences = await tx
        .select({
          key: confluenceTags.key,
          group: confluenceTags.group,
          label: confluenceTags.label,
        })
        .from(confluenceTags);
      const mistakes = await tx
        .select({ key: mistakeTags.key, label: mistakeTags.label })
        .from(mistakeTags);

      for (const group of CONFLUENCE_GROUPS) {
        for (const tag of group.tags) {
          expect(confluences).toContainEqual({
            key: tag.key,
            group: group.label,
            label: tag.label,
          });
        }
      }
      for (const tag of MISTAKES) {
        expect(mistakes).toContainEqual({ key: tag.key, label: tag.label });
      }
    });
  });

  it("changes nothing when it runs again", async () => {
    await inRollback(async (tx) => {
      await seedTradeTags(tx);
      const before = {
        confluences: await tx.select().from(confluenceTags),
        mistakes: await tx.select().from(mistakeTags),
      };

      expect(await seedTradeTags(tx)).toEqual({ confluences: 0, mistakes: 0 });
      expect(await tx.select().from(confluenceTags)).toEqual(
        before.confluences,
      );
      expect(await tx.select().from(mistakeTags)).toEqual(before.mistakes);
    });
  });

  it("refuses a second mistake with a key already taken", async () => {
    await inRollback(async (tx) => {
      await seedTradeTags(tx);
      await expect(
        tx
          .insert(mistakeTags)
          .values({ key: MISTAKES[0].key, label: "TEST-TAGS duplicate" }),
      ).rejects.toMatchObject({
        cause: { constraint_name: "mistake_tags_key_unique" },
      });
    });
  });

  it("refuses a second confluence with a key already taken", async () => {
    const [group] = CONFLUENCE_GROUPS;
    await inRollback(async (tx) => {
      await seedTradeTags(tx);
      await expect(
        tx.insert(confluenceTags).values({
          key: group.tags[0].key,
          group: "TEST-TAGS",
          label: "TEST-TAGS duplicate",
        }),
      ).rejects.toMatchObject({
        cause: { constraint_name: "confluence_tags_key_unique" },
      });
    });
  });
});
