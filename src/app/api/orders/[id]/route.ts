import { z } from "zod";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import { changeOrderStatus, OrderServiceError } from "@/lib/services/order.service";
import type { OrderStatus } from "@/lib/order-status";
import mongoose from "mongoose";

const changeSchema = z.object({
  status: z.enum(["CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED", "REJECTED", "RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"]),
  reason: z.string().trim().max(300).optional().default(""),
});

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireUser();
  if (response) return response;
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return Response.json({ message: "Order not found." }, { status: 404 });
  await connectToDatabase();
  const order = await Order.findById(id).populate("user", "name email").lean();
  if (!order || (user.role !== "ADMIN" && order.user._id.toString() !== user.id)) {
    return Response.json({ message: "Order not found." }, { status: 404 });
  }
  return Response.json({ order });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireUser();
  if (response) return response;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = changeSchema.safeParse(body);
  if (!parsed.success) return Response.json({ message: "Invalid status update." }, { status: 400 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return Response.json({ message: "Order not found." }, { status: 404 });
  try {
    const order = await changeOrderStatus({
      orderId: id,
      userId: user.id,
      role: user.role,
      nextStatus: parsed.data.status as OrderStatus,
      reason: parsed.data.reason,
    });
    return Response.json({ order });
  } catch (error) {
    if (error instanceof OrderServiceError) return Response.json({ message: error.message }, { status: error.status });
    console.error("Could not update order status:", error);
    return Response.json({ message: "We could not update this order." }, { status: 500 });
  }
}
