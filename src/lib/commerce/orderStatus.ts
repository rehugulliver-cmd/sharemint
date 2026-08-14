import type { Enums } from "@/types/supabase";

/** Controlled order statuses — never invent ad-hoc strings at call sites. */
export const ORDER_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
} as const satisfies Record<string, Enums<"order_status">>;

export type OrderStatus = Enums<"order_status">;

export const ORDER_STATUSES = Object.values(ORDER_STATUS) as OrderStatus[];

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as string[]).includes(value);
}

/** Access is granted only for paid orders (refunded keeps access until policy changes). */
export function orderGrantsAccess(status: OrderStatus): boolean {
  return status === ORDER_STATUS.PAID || status === ORDER_STATUS.REFUNDED;
}
