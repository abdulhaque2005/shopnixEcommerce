export const ORDER_TRANSITIONS = {
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "REJECTED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["RETURN_REQUESTED"],
  RETURN_REQUESTED: ["RETURNED", "RETURN_REJECTED"],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
} as const;

export type OrderStatus = keyof typeof ORDER_TRANSITIONS;

export function canTransitionOrder(
  from: OrderStatus,
  to: string,
  role: "USER" | "ADMIN",
) {
  if (!ORDER_TRANSITIONS[from].includes(to as never)) return false;
  if (role === "ADMIN") return to !== "RETURN_REQUESTED";
  return to === "CANCELLED" || to === "RETURN_REQUESTED";
}
