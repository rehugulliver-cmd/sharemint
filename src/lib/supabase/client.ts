import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";
import type { Database } from "@/types/supabase";

/**
 * Browser Supabase client for Client Components.
 * Uses cookie-based session storage via @supabase/ssr.
 */
export function createClient() {
  const { url, key } = getSupabaseEnv();

  return createBrowserClient<Database>(url, key);
}
