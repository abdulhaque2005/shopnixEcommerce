import mongoose, { Schema, type InferSchemaType } from "mongoose";

const productSchema = new Schema(
  {
    productId: { type: Number, unique: true, sparse: true, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    discountPercentage: { type: Number, default: 0, min: 0, max: 100 },
    stock: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, index: true },
    subCategory: { type: String, default: "", index: true },
    brand: { type: String, default: "" },
    thumbnail: { type: String, required: true },
    images: { type: [String], default: [] },
    model3dUrl: { type: String, default: "" },
    sizes: { type: [String], default: [] },
    colors: {
      type: [
        {
          name: { type: String, required: true },
          hex: { type: String, required: true },
        },
      ],
      default: [],
    },
    variants: {
      type: [
        {
          sku: { type: String, default: "" },
          color: { type: String, default: "" },
          size: { type: String, default: "" },
          stock: { type: Number, required: true, min: 0 },
          price: { type: Number, min: 0 },
          model3dUrl: { type: String, default: "" },
        },
      ],
      default: [],
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true },
);

productSchema.index({ isActive: 1, category: 1 });
productSchema.index({ isActive: 1, rating: -1 });
productSchema.index({ isActive: 1, price: 1 });
productSchema.index({ isActive: 1, productId: -1 });

export type ProductDocument = InferSchemaType<typeof productSchema>;
export default (mongoose.models.Product as mongoose.Model<ProductDocument>) ||
  mongoose.model<ProductDocument>("Product", productSchema);
