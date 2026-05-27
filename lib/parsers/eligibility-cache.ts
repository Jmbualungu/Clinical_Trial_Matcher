/**
 * Single write path for the eligibility parse cache.
 *
 * Both the batch backfill (scripts/import/parse-eligibility-batch.ts) and the
 * request-time read-through (app/api/match/reason/route.ts) must write through
 * this helper so the two paths can never drift to different row shapes.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import type { CTMLDocument } from "@/lib/schema/ctml";

export async function upsertEligibilityStructured(
  supabase: SupabaseClient,
  doc: CTMLDocument
): Promise<void> {
  const { error } = await supabase
    .from("trial_eligibility_structured")
    .upsert(
      {
        nct_id: doc.nct_id,
        ctml_json: doc,
        parser_version: doc.parser_version,
        parse_confidence: doc.parse_confidence,
        parsed_at: doc.parsed_at,
      },
      { onConflict: "nct_id" }
    );

  if (error) throw new Error(error.message);
}
