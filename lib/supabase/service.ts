import { createClient } from "@supabase/supabase-js";

/**
 * Service role client — full DB access, server-only.
 * Use only for reading public trial data or writing on behalf of a user
 * after auth has been verified separately.
 * NEVER expose this client or its key to the browser.
 */
export function createServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
