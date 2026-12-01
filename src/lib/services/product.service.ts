import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import mongoose from "mongoose";
import type { SortOrder } from "mongoose";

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
  const sort: Record<string, SortOrder> = options.sort === "price-asc"
    ? { price: 1 }
    : options.sort === "price-desc"
      ? { price: -1 }
      : options.sort === "newest"
        ? { createdAt: -1 }
        : { rating: -1 };
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);
  return { products, total, page, totalPages: Math.ceil(total / limit) };
}

export async function findProduct(id: string) {
  await connectToDatabase();
  const productId = Number(id);
  if (Number.isSafeInteger(productId)) return Product.findOne({ productId, isActive: true }).lean();
  if (!mongoose.isValidObjectId(id)) return null;
  return Product.findOne({ _id: id, isActive: true }).lean();
}
