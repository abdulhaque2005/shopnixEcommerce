import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import Review from "@/models/Review";
import mongoose from "mongoose";

export async function listProducts(options: {
  search?: string;
  category?: string;
  subCategory?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
  sort?: string;
}) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (options.isActive !== undefined) filter.isActive = options.isActive;
  if (options.category) filter.category = options.category.toLowerCase();
  if (options.subCategory) filter.subCategory = options.subCategory.toLowerCase();
  if (options.search) {
    const safeSearch = options.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(safeSearch, "i");
    filter.$or = [{ title: regex }, { description: regex }, { brand: regex }];
  }
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(1, options.limit ?? 12));
  const [documents, total] = await Promise.all([
    Product.find(filter).lean(),
    Product.countDocuments(filter),
  ]);
  const reviewStats = await Review.aggregate([
    { $match: { product: { $in: documents.map((product) => product._id) } } },
    { $group: { _id: "$product", average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]) as Array<{ _id: mongoose.Types.ObjectId; average: number; count: number }>;
  const statsByProduct = new Map(reviewStats.map((stat) => [stat._id.toString(), stat]));
  const products = documents.map((product) => {
    const stats = statsByProduct.get(product._id.toString());
    return {
      ...product,
      rating: stats?.average ?? 0,
      numReviews: stats?.count ?? 0,
    };
  });
  if (options.sort === "price-asc") products.sort((a, b) => a.price - b.price);
  else if (options.sort === "price-desc") products.sort((a, b) => b.price - a.price);
  else if (options.sort === "newest") products.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  else products.sort((a, b) => b.rating - a.rating);
  const paginated = products.slice((page - 1) * limit, page * limit);
  return { products: paginated, total, page, totalPages: Math.ceil(total / limit) };
}

export async function findProduct(id: string) {
  await connectToDatabase();
  const productId = Number(id);
  const product = Number.isSafeInteger(productId)
    ? await Product.findOne({ productId, isActive: true }).lean()
    : mongoose.isValidObjectId(id)
      ? await Product.findOne({ _id: id, isActive: true }).lean()
      : null;
  if (!product) return null;
  const [stats] = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: "$product", average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]) as Array<{ average: number; count: number }>;
  return {
    ...product,
    rating: stats?.average ?? 0,
    numReviews: stats?.count ?? 0,
  };
}
