import { seedTradeTags } from "./queries/trade-tags.ts";

// Idempotent on `key`: the lists live in trade-tag-definitions.ts, re-running
// changes nothing.
async function seed() {
  const inserted = await seedTradeTags();
  console.log(
    `Seeded ${inserted.confluences} new confluence tags and ${inserted.mistakes} new mistake tags.`,
  );
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
