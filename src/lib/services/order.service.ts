import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import { canTransitionOrder, type OrderStatus } from "@/lib/order-status";
import { isReturnWindowOpen } from "@/lib/date-ranges";
import type { PaymentMethod } from "@/lib/payment-methods";
import { findProductVariant, getVariantLabel } from "@/lib/product-variants";

export class OrderServiceError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "OrderServiceError";
  }
}

type DirectPurchaseInput = {
  productId: number;
  quantity: number;
  variantSku?: string;
  selectedColor?: string;
  selectedSize?: string;
};

export async function placeOrder(
  userId: string,
  shippingAddress: {
    name: string; email: string; phone: string; line1: string; city: string;
    locality?: string; state: string; postalCode: string; country?: string;
    latitude?: number; longitude?: number;
  },
  directPurchase?: DirectPurchaseInput,
  paymentMethod: PaymentMethod = "COD",
) {
  await connectToDatabase();
  const session = await mongoose.startSession();
  let createdOrderId = "";
  try {
    await session.withTransaction(async () => {
      const items = [];
      let subtotal = 0;
      let directVariantId: mongoose.Types.ObjectId | undefined;
      if (directPurchase) {
        const product = await Product.findOne({
          productId: directPurchase.productId,
          isActive: true,
        }).session(session);
        if (!product) {
          throw new OrderServiceError("The selected product is no longer available.", 409);
        }

        const variants = product.variants ?? [];
        const hasSelectedOption = Boolean(
          directPurchase.variantSku ||
            directPurchase.selectedColor ||
            directPurchase.selectedSize,
        );
        const selectedVariant = findProductVariant(variants, {
          variantSku: directPurchase.variantSku,
          selectedColor: directPurchase.selectedColor,
          selectedSize: directPurchase.selectedSize,
        });

        if (hasSelectedOption && !selectedVariant) {
          throw new OrderServiceError("The selected product option is no longer available.", 409);
        }
        if (selectedVariant && selectedVariant.stock < directPurchase.quantity) {
          throw new OrderServiceError(
            `${product.title} does not have enough stock for the selected option.`,
            409,
          );
        }
        if (!selectedVariant && product.stock < directPurchase.quantity) {
          throw new OrderServiceError(`${product.title} does not have enough stock.`, 409);
        }

        directVariantId = selectedVariant?._id;
        const basePrice = selectedVariant?.price ?? product.price;
        const price = Number(
          (basePrice * (1 - product.discountPercentage / 100)).toFixed(2),
        );
        const variantLabel = selectedVariant
          ? getVariantLabel(selectedVariant)
          : getVariantLabel({
              color: directPurchase.selectedColor,
              size: directPurchase.selectedSize,
            });
        items.push({
          product: product._id,
          productId: product.productId,
          name: product.title,
          image: product.thumbnail,
          price,
          variant: variantLabel,
          ...(directVariantId ? { variantId: directVariantId } : {}),
          quantity: directPurchase.quantity,
        });
        subtotal = price * directPurchase.quantity;
      } else {
        const cart = await Cart.findOne({ user: userId })
          .populate("items.product")
          .session(session);
        if (!cart?.items.length) throw new OrderServiceError("Your cart is empty.", 400);

        for (const cartItem of cart.items) {
          const product = cartItem.product as unknown as {
            _id: mongoose.Types.ObjectId; productId: number; title: string; thumbnail: string;
            price: number; discountPercentage: number; stock: number; isActive: boolean;
            variants?: Array<{
              _id: mongoose.Types.ObjectId;
              sku?: string;
              color?: string;
              size?: string;
              stock: number;
              price?: number;
            }>;
          };
          if (!product?.isActive) {
            throw new OrderServiceError("A product in your cart is no longer available.", 409);
          }
          const variants = product.variants ?? [];
          const selectedVariant = findProductVariant(variants, {
            variantSku: cartItem.variantSku || undefined,
            selectedColor: cartItem.selectedColor || undefined,
            selectedSize: cartItem.selectedSize || undefined,
            variant: cartItem.variant || undefined,
          });
          if (variants.length > 0 && !selectedVariant) {
            throw new OrderServiceError(
              "A selected product option in your cart is no longer available.",
              409,
            );
          }
          if (product.stock < cartItem.quantity) {
            throw new OrderServiceError(`${product.title} does not have enough stock.`, 409);
          }
          if (selectedVariant && selectedVariant.stock < cartItem.quantity) {
            throw new OrderServiceError(
              `${product.title} does not have enough stock for the selected option.`,
              409,
            );
          }
          const basePrice = selectedVariant?.price ?? product.price;
          const price = Number((basePrice * (1 - product.discountPercentage / 100)).toFixed(2));
          subtotal += price * cartItem.quantity;
          items.push({
            product: product._id,
            productId: product.productId,
            name: product.title,
            image: product.thumbnail,
            price,
            variant: selectedVariant
              ? getVariantLabel(selectedVariant)
              : cartItem.variant,
            ...(selectedVariant ? { variantId: selectedVariant._id } : {}),
            quantity: cartItem.quantity,
          });
        }
      }

      if (directPurchase) {
        const item = items[0];
        const updated = directVariantId
          ? await Product.updateOne(
              {
                _id: item.product,
                isActive: true,
                stock: { $gte: item.quantity },
                variants: {
                  $elemMatch: {
                    _id: directVariantId,
                    stock: { $gte: item.quantity },
                  },
                },
              },
              {
                $inc: {
                  stock: -item.quantity,
                  "variants.$.stock": -item.quantity,
                },
              },
              { session },
            )
          : await Product.updateOne(
              { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
              { $inc: { stock: -item.quantity } },
              { session },
            );
        if (updated.modifiedCount !== 1) {
          throw new OrderServiceError(
            "Stock changed while you were checking out. Please review your selected option.",
            409,
          );
        }
      } else {
        for (const item of items) {
          const updated = item.variantId
            ? await Product.updateOne(
                {
                  _id: item.product,
                  isActive: true,
                  stock: { $gte: item.quantity },
                  variants: {
                    $elemMatch: {
                      _id: item.variantId,
                      stock: { $gte: item.quantity },
                    },
                  },
                },
                {
                  $inc: {
                    stock: -item.quantity,
                    "variants.$.stock": -item.quantity,
                  },
                },
                { session },
              )
            : await Product.updateOne(
                { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } },
                { session },
              );
          if (updated.modifiedCount !== 1) {
            throw new OrderServiceError("Stock changed while you were checking out. Please review your cart.", 409);
          }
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
        paymentMethod,
        status: "PENDING",
        statusHistory: [{ status: "PENDING", changedBy: userId, role: "USER", note: "Order placed." }],
      }], { session });
      if (!directPurchase) {
        await Cart.updateOne({ user: userId }, { $set: { items: [] } }, { session });
      }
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
          if (item.variantId) {
            await Product.updateOne(
              {
                _id: item.product,
                variants: { $elemMatch: { _id: item.variantId } },
              },
              {
                $inc: {
                  stock: item.quantity,
                  "variants.$.stock": item.quantity,
                },
              },
              { session },
            );
          } else {
            await Product.updateOne(
              { _id: item.product },
              { $inc: { stock: item.quantity } },
              { session },
            );
          }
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

const AUTO_CONFIRM_MS = 60 * 1000;
const AUTO_COMPLETE_MS = 10 * 60 * 1000;

export async function syncAutomatedOrderStatuses() {
  await connectToDatabase();
  const now = Date.now();
  const confirmCutoff = new Date(now - AUTO_CONFIRM_MS);
  const completeCutoff = new Date(now - AUTO_COMPLETE_MS);

  const pendingToConfirm = await Order.find({
    status: "PENDING",
    createdAt: { $lte: confirmCutoff },
  }).select("_id user createdAt");

  for (const order of pendingToConfirm) {
    const confirmAt = new Date(order.createdAt.getTime() + AUTO_CONFIRM_MS);
    await Order.updateOne(
      { _id: order._id, status: "PENDING" },
      {
        $set: { status: "CONFIRMED" },
        $push: {
          statusHistory: {
            status: "CONFIRMED",
            changedBy: order.user,
            role: "ADMIN",
            note: "Automatically confirmed after 1 minute.",
            changedAt: confirmAt,
          },
        },
      },
    );
  }

  const readyToComplete = await Order.find({
    status: { $in: ["CONFIRMED", "SHIPPED"] },
    createdAt: { $lte: completeCutoff },
  }).select("_id user total createdAt");

  for (const order of readyToComplete) {
    const deliveredAt = new Date(order.createdAt.getTime() + AUTO_COMPLETE_MS);
    const updated = await Order.updateOne(
      { _id: order._id, status: { $in: ["CONFIRMED", "SHIPPED"] } },
      {
        $set: { status: "DELIVERED", deliveredAt },
        $push: {
          statusHistory: {
            status: "DELIVERED",
            changedBy: order.user,
            role: "ADMIN",
            note: "Automatically completed after 10 minutes.",
            changedAt: deliveredAt,
          },
        },
      },
    );
    if (updated.modifiedCount === 1) {
      await RevenueEntry.updateOne(
        { order: order._id, type: "SALE" },
        { $setOnInsert: { amount: order.total } },
        { upsert: true },
      );
    }
  }
}
