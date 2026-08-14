export { createClient as createBrowserClient } from "./client";
export { createClient as createServerClient } from "./server";
export { createAdminClient } from "./admin";
export { updateSession } from "./middleware";
export { getSupabaseEnv } from "./env";
export type { Database, Tables, TablesInsert, TablesUpdate, Enums } from "@/types/supabase";
