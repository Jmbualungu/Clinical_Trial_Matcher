/**
 * Phase 1 — Freshness Verification Script
 *
 * Checks a batch of trials in trial_core against ClinicalTrials.gov API v2
 * to detect status changes since the last AACT import.
 *
 * Run: npx tsx scripts/refresh/check-freshness.ts
 * Env: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient } from "@supabase/supabase-js";

const API_BASE =
  process.env.CLINICALTRIALS_API_BASE ?? "https://clinicaltrials.gov/api/v2";

// Max 10 req/sec per ClinicalTrials.gov guidelines
const RATE_LIMIT_MS = 120;
const BATCH_SIZE = 50;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface ApiStudy {
  protocolSection?: {
    statusModule?: {
      overallStatus?: string;
      lastUpdatePostDateStruct?: { date?: string };
    };
  };
}

async function fetchTrialStatus(nctId: string): Promise<{
  status: string | null;
  lastUpdateDate: string | null;
} | null> {
  const url = `${API_BASE}/studies/${nctId}?fields=protocolSection.statusModule`;
  const res = await fetch(url);
  if (!res.ok) return null;

  const data = (await res.json()) as ApiStudy;
  const statusModule = data?.protocolSection?.statusModule;

  return {
    status: statusModule?.overallStatus ?? null,
    lastUpdateDate:
      statusModule?.lastUpdatePostDateStruct?.date ?? null,
  };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function checkFreshness() {
  // Fetch trials that haven't been verified in the last 24 hours
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { data: trials, error } = await supabase
    .from("trial_core")
    .select("nct_id, status, last_refresh_at")
    .or(`last_refresh_at.lt.${cutoff},last_refresh_at.is.null`)
    .eq("status", "RECRUITING")
    .limit(BATCH_SIZE);

  if (error) {
    console.error("Failed to fetch trials:", error.message);
    process.exit(1);
  }

  if (!trials || trials.length === 0) {
    console.log("All recruiting trials are fresh. Nothing to verify.");
    return;
  }

  console.log(`Verifying ${trials.length} trials against ClinicalTrials.gov API v2...`);

  let stale = 0;
  let statusChanged = 0;

  for (const trial of trials) {
    const result = await fetchTrialStatus(trial.nct_id);
    await sleep(RATE_LIMIT_MS);

    if (!result) {
      console.warn(`  ${trial.nct_id}: API returned no data`);
      continue;
    }

    const apiStatus = result.status?.toUpperCase().replace(/\s+/g, "_");
    const needsRefresh = apiStatus !== trial.status;

    if (needsRefresh) {
      console.log(
        `  ${trial.nct_id}: status changed ${trial.status} → ${apiStatus}`
      );
      statusChanged++;

      // Update status in trial_core
      await supabase
        .from("trial_core")
        .update({
          status: apiStatus ?? trial.status,
          last_refresh_at: new Date().toISOString(),
        })
        .eq("nct_id", trial.nct_id);
    } else {
      // Touch the refresh timestamp so we don't re-check for 24h
      await supabase
        .from("trial_core")
        .update({ last_refresh_at: new Date().toISOString() })
        .eq("nct_id", trial.nct_id);
      stale++;
    }
  }

  console.log(`\n✓ Freshness check complete.`);
  console.log(`  Verified       : ${trials.length}`);
  console.log(`  Still current  : ${stale}`);
  console.log(`  Status changed : ${statusChanged}`);
}

checkFreshness().catch((err) => {
  console.error("Freshness check failed:", err.message);
  process.exit(1);
});
