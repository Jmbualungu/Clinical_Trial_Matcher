/**
 * AACT connectivity smoke test (read-only).
 *
 * Reads AACT_DATABASE_URL from .env.local, connects, and runs a couple of
 * COUNT queries. No writes, no Supabase needed — use this to confirm your AACT
 * account works before running the full ingest.
 *
 * Run: npx tsx scripts/test-aact-connection.ts   (npm run test:aact)
 * Env: AACT_DATABASE_URL=postgresql://<user>:<password>@aact-db.ctti-clinicaltrials.org:5432/aact
 */

import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

import { Client } from "pg";

async function main() {
  const url = process.env.AACT_DATABASE_URL;
  if (!url) {
    console.error(
      "Missing AACT_DATABASE_URL in .env.local.\n" +
        "Add: AACT_DATABASE_URL=postgresql://<user>:<password>@aact-db.ctti-clinicaltrials.org:5432/aact"
    );
    process.exit(1);
  }

  // Mask the password when echoing which host we're hitting.
  const safe = url.replace(/:\/\/([^:]+):[^@]*@/, "://$1:***@");
  console.log(`Connecting to ${safe} ...`);

  const client = new Client({
    connectionString: url,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 20000,
  });

  try {
    await client.connect();
    console.log("✓ Connected.");

    const total = await client.query("SELECT COUNT(*) AS n FROM ctgov.studies");
    console.log(`  ctgov.studies total      : ${Number(total.rows[0].n).toLocaleString()}`);

    const recruiting = await client.query(
      "SELECT COUNT(*) AS n FROM ctgov.studies WHERE overall_status = 'RECRUITING'"
    );
    console.log(`  recruiting                : ${Number(recruiting.rows[0].n).toLocaleString()}`);

    const elig = await client.query("SELECT COUNT(*) AS n FROM ctgov.eligibilities");
    console.log(`  ctgov.eligibilities rows  : ${Number(elig.rows[0].n).toLocaleString()}`);

    await client.end();
    console.log("\n✓ AACT connection OK — ready to run `npm run import:aact`.");
  } catch (err) {
    console.error(`✗ FAILED: ${(err as Error).message}`);
    try {
      await client.end();
    } catch {
      /* already closed */
    }
    process.exit(2);
  }
}

main();
