"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ORDER_TRANSITIONS, type OrderStatus } from "@/lib/order-status";

export default function OrderStatusActions({
  orderId,
  status,
  role,
  allowReturn = true,
}: {
  orderId: string;
  status: OrderStatus;
  role: "USER" | "ADMIN";
  allowReturn?: boolean;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const statuses = ORDER_TRANSITIONS[status].filter((next) =>
    role === "ADMIN"
      ? next !== "RETURN_REQUESTED"
      : next === "CANCELLED" || (next === "RETURN_REQUESTED" && allowReturn),
  );

  async function changeStatus(nextStatus: OrderStatus) {
    if (!window.confirm(`Continue with ${nextStatus.replaceAll("_", " ").toLowerCase()}?`)) return;
    let reason = "";
    if (["CANCELLED", "REJECTED", "RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"].includes(nextStatus)) {
      reason = window.prompt("Please enter a reason (at least 3 characters):")?.trim() || "";
      if (reason.length < 3) {
        setMessage("A reason of at least 3 characters is required.");
        return;
      }
    }

    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, reason }),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) {
        setMessage(result.message || "Could not update the order.");
        return;
      }
      router.refresh();
    } catch (error) {
      console.error("Could not update order status:", error);
      setMessage("Could not reach the order service. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (!statuses.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {statuses.map((nextStatus) => (
        <button
          key={nextStatus}
          type="button"
          disabled={pending}
          onClick={() => void changeStatus(nextStatus)}
          className="rounded-full bg-[#EC4899] px-4 py-2 text-xs font-semibold text-white hover:bg-[#BE185D] disabled:opacity-50"
        >
          {nextStatus.replaceAll("_", " ")}
        </button>
      ))}
      {message && <p role="alert" className="w-full text-xs text-[#BE185D]">{message}</p>}
    </div>
  );
}
