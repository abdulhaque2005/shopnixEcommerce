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

type ReviewEligibility =
  | "eligible"
  | "not-delivered"
  | "already-reviewed"
  | "unavailable";

async function findActiveProduct(productId: string) {
  const numericId = Number(productId);
  return Number.isSafeInteger(numericId)
    ? Product.findOne({ productId: numericId, isActive: true })
    : mongoose.isValidObjectId(productId)
      ? Product.findOne({ _id: productId, isActive: true })
      : null;
}

function hasDeliveredOrder(userId: string, productId: mongoose.Types.ObjectId) {
  return Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });
}

export async function getReviewEligibility(
  productId: string,
  userId: string,
): Promise<ReviewEligibility> {
  await connectToDatabase();
  const product = await findActiveProduct(productId);
  if (!product) return "unavailable";

  const [existingReview, deliveredOrder] = await Promise.all([
    Review.exists({ product: product._id, user: userId }),
    hasDeliveredOrder(userId, product._id),
  ]);
  if (existingReview) return "already-reviewed";
  return deliveredOrder ? "eligible" : "not-delivered";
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
  const product = await findActiveProduct(input.productId);
  if (!product) throw new ReviewServiceError("Product not found.", 404);
  const purchased = await hasDeliveredOrder(input.userId, product._id);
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
