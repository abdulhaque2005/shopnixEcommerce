import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PAYMENT_METHODS } from "@/lib/payment-methods";

export const ORDER_STATUSES = [
  "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED",
  "REJECTED", "RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED",
] as const;

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [{
      product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
      productId: { type: Number, required: true },
      name: { type: String, required: true },
      image: { type: String, required: true },
      price: { type: Number, required: true, min: 0 },
      variant: { type: String, default: "" },
      variantId: { type: Schema.Types.ObjectId },
      quantity: { type: Number, required: true, min: 1 },
    }],
    shippingAddress: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      line1: { type: String, required: true },
      locality: { type: String, default: "" },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, default: "India" },
      latitude: Number,
      longitude: Number,
    },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: "COD" },
    status: { type: String, enum: ORDER_STATUSES, default: "PENDING", index: true },
    statusHistory: [{
      status: { type: String, enum: ORDER_STATUSES, required: true },
      changedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
      role: { type: String, enum: ["USER", "ADMIN"], required: true },
      note: { type: String, maxlength: 300 },
      changedAt: { type: Date, default: Date.now },
    }],
    deliveredAt: Date,
  },
  { timestamps: true },
);

export type OrderDocument = InferSchemaType<typeof orderSchema>;
export default (mongoose.models.Order as mongoose.Model<OrderDocument>) ||
  mongoose.model<OrderDocument>("Order", orderSchema);
