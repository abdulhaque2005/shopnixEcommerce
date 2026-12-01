import mongoose, { Schema, type InferSchemaType } from "mongoose";

const revenueEntrySchema = new Schema(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    amount: { type: Number, required: true },
  },
  { timestamps: true },
);
revenueEntrySchema.index({ order: 1, type: 1 }, { unique: true });

export type RevenueEntryDocument = InferSchemaType<typeof revenueEntrySchema>;
export default (mongoose.models.RevenueEntry as mongoose.Model<RevenueEntryDocument>) ||
  mongoose.model<RevenueEntryDocument>("RevenueEntry", revenueEntrySchema);
