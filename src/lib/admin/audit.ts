import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/types/supabase";

export type AdminAuditInput = {
  adminId: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, Json | undefined>;
};

/** Append-only audit entry via service role. Never callable from the browser. */
export async function writeAdminAuditLog(
  input: AdminAuditInput,
): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.from("admin_audit_log").insert({
    admin_id: input.adminId,
    action: input.action.slice(0, 120),
    entity_type: input.entityType.slice(0, 80),
    entity_id: input.entityId ?? null,
    metadata: (input.metadata ?? {}) as Json,
  });

  if (error) {
    // Audit failure must not silently succeed privileged mutations — surface it.
    throw new Error("Failed to record admin audit event.");
  }
}
