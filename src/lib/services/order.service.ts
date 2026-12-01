import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import { canTransitionOrder, type OrderStatus } from "@/lib/order-status";
import { isReturnWindowOpen } from "@/lib/date-ranges";

export class OrderServiceError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "OrderServiceError";
  }
}

export async function placeOrder(
  userId: string,
  shippingAddress: {
    name: string; email: string; phone: string; line1: string; city: string;
    state: string; postalCode: string; country?: string; latitude?: number; longitude?: number;
  },
) {
  await connectToDatabase();
  const session = await mongoose.startSession();
  let createdOrderId = "";
  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ user: userId })
        .populate("items.product")
        .session(session);
      if (!cart?.items.length) throw new OrderServiceError("Your cart is empty.", 400);

      const items = [];
      let subtotal = 0;
      for (const cartItem of cart.items) {
        const product = cartItem.product as unknown as {
          _id: mongoose.Types.ObjectId; productId: number; title: string; thumbnail: string;
          price: number; discountPercentage: number; stock: number; isActive: boolean;
        };
        if (!product?.isActive) throw new OrderServiceError("A product in your cart is no longer available.", 409);
        if (product.stock < cartItem.quantity) {
          throw new OrderServiceError(`${product.title} does not have enough stock.`, 409);
        }
        const price = Number((product.price * (1 - product.discountPercentage / 100)).toFixed(2));
        subtotal += price * cartItem.quantity;
        items.push({
          product: product._id,
          productId: product.productId,
          name: product.title,
          image: product.thumbnail,
          price,
          variant: cartItem.variant,
          quantity: cartItem.quantity,
        });
      }

      for (const item of items) {
        const updated = await Product.updateOne(
          { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { session },
        );
        if (updated.modifiedCount !== 1) {
          throw new OrderServiceError("Stock changed while you were checking out. Please review your cart.", 409);
        }
      }

      const orderNumber = `SNX-${randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase()}`;
      const [order] = await Order.create([{
        orderNumber,
        user: userId,
        items,
        shippingAddress: { ...shippingAddress, country: shippingAddress.country || "India" },
        subtotal,
        shippingFee: 0,
        total: subtotal,
        paymentMethod: "COD",
        status: "PENDING",
        statusHistory: [{ status: "PENDING", changedBy: userId, role: "USER", note: "Order placed." }],
      }], { session });
      await Cart.updateOne({ user: userId }, { $set: { items: [] } }, { session });
      createdOrderId = order._id.toString();
    });
  } finally {
    await session.endSession();
  }
  return Order.findById(createdOrderId).lean();
}

export async function changeOrderStatus(input: {
  orderId: string;
  userId: string;
  role: "USER" | "ADMIN";
  nextStatus: OrderStatus;
  reason: string;
}) {
  await connectToDatabase();
  const session = await mongoose.startSession();
  let updatedOrder: Awaited<ReturnType<typeof Order.findById>> = null;
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(input.orderId).session(session);
      if (!order) throw new OrderServiceError("Order not found.", 404);
      if (input.role === "USER" && order.user.toString() !== input.userId) {
        throw new OrderServiceError("Order not found.", 404);
      }
      if (!canTransitionOrder(order.status as OrderStatus, input.nextStatus, input.role)) {
        throw new OrderServiceError("That order status change is not allowed.", 409);
      }
      if (["CANCELLED", "REJECTED", "RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"].includes(input.nextStatus) && input.reason.trim().length < 3) {
        throw new OrderServiceError("Please provide a reason for this request.", 400);
      }
      if (input.nextStatus === "RETURN_REQUESTED") {
        if (!isReturnWindowOpen(order.deliveredAt)) {
          throw new OrderServiceError("The return window has expired.", 409);
        }
      }

      order.status = input.nextStatus;
      order.statusHistory.push({
        status: input.nextStatus,
        changedBy: new mongoose.Types.ObjectId(input.userId),
        role: input.role,
        note: input.reason.trim(),
        changedAt: new Date(),
      });
      if (input.nextStatus === "DELIVERED") order.deliveredAt = new Date();
      await order.save({ session });

      if (["CANCELLED", "REJECTED", "RETURNED"].includes(input.nextStatus)) {
        for (const item of order.items) {
          await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }, { session });
        }
      }
      if (input.nextStatus === "DELIVERED") {
        await RevenueEntry.updateOne(
          { order: order._id, type: "SALE" },
          { $setOnInsert: { amount: order.total } },
          { upsert: true, session },
        );
      }
      if (input.nextStatus === "RETURNED") {
        await RevenueEntry.updateOne(
          { order: order._id, type: "REFUND" },
          { $setOnInsert: { amount: -order.total } },
          { upsert: true, session },
        );
      }
      updatedOrder = order;
    });
  } finally {
    await session.endSession();
  }
  return updatedOrder;
}
