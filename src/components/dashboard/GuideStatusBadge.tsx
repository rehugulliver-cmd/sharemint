import { Badge } from "@/components/ui/Badge";
import type { GuideStatus } from "@/lib/guides/types";

const STATUS_LABELS: Record<GuideStatus, string> = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
};

export function GuideStatusBadge({ status }: { status: GuideStatus }) {
  return <Badge variant={status}>{STATUS_LABELS[status]}</Badge>;
}
