import mongoose, { Schema, type InferSchemaType } from "mongoose";

const cartSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: [
      {
        product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
        variant: { type: String, default: "" },
        variantSku: { type: String, default: "" },
        selectedColor: { type: String, default: "" },
        selectedSize: { type: String, default: "" },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
  },
  { timestamps: true },
);

export type CartDocument = InferSchemaType<typeof cartSchema>;
export default (mongoose.models.Cart as mongoose.Model<CartDocument>) ||
  mongoose.model<CartDocument>("Cart", cartSchema);
