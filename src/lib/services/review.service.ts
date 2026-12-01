import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Review from "@/models/Review";

export class ReviewServiceError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "ReviewServiceError";
  }
}

async function updateProductRating(productId: mongoose.Types.ObjectId) {
  const [stats] = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: "$product", average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Product.updateOne(
    { _id: productId },
    { $set: { rating: stats?.average ?? 0, numReviews: stats?.count ?? 0 } },
  );
}

export async function createVerifiedReview(input: {
  productId: string;
  userId: string;
  rating: number;
  comment: string;
}) {
  await connectToDatabase();
  const numericId = Number(input.productId);
  const product = Number.isSafeInteger(numericId)
    ? await Product.findOne({ productId: numericId, isActive: true })
    : mongoose.isValidObjectId(input.productId) ? await Product.findOne({ _id: input.productId, isActive: true }) : null;
  if (!product) throw new ReviewServiceError("Product not found.", 404);
  const purchased = await Order.exists({
    user: input.userId,
    status: "DELIVERED",
    "items.product": product._id,
  });
  if (!purchased) throw new ReviewServiceError("Only verified buyers can review this product.", 403);

  const review = await Review.create({
    product: product._id,
    user: input.userId,
    rating: input.rating,
    comment: input.comment,
  });
  await updateProductRating(product._id);
  return { review, productId: product.productId };
}

export async function updateOwnReview(
  reviewId: string,
  userId: string,
  input: { rating: number; comment: string },
) {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(reviewId)) return null;
  const review = await Review.findOneAndUpdate(
    { _id: reviewId, user: userId },
    input,
    { new: true, runValidators: true },
  );
  if (!review) return null;
  await updateProductRating(review.product);
  const product = await Product.findById(review.product).select("productId").lean();
  return { review, productId: product?.productId };
}

export async function deleteOwnReview(reviewId: string, userId: string) {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(reviewId)) return null;
  const review = await Review.findOneAndDelete({ _id: reviewId, user: userId });
  if (!review) return null;
  await updateProductRating(review.product);
  const product = await Product.findById(review.product).select("productId").lean();
  return { productId: product?.productId };
}
