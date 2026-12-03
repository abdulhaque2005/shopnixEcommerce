import "server-only";

import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import Review from "@/models/Review";
import type { CatalogCategory, CatalogProduct } from "@/lib/catalog-types";
export { getSalePrice } from "@/lib/catalog-types";
export type { CatalogCategory, CatalogProduct } from "@/lib/catalog-types";

type ProductQuery = {
  query?: string;
  category?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  usdToInrRate?: number;
  page?: number;
  pageSize?: number;
};

function toCatalogProduct(product: {
  productId?: number | null;
  _id: { toString(): string };
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  numReviews: number;
  stock: number;
  brand: string;
  thumbnail: string;
  images: string[];
  model3dUrl?: string;
  sizes?: string[];
  colors?: Array<{ name: string; hex: string }>;
  variants?: Array<{
    sku?: string | null;
    color?: string | null;
    size?: string | null;
    stock: number;
    price?: number | null;
    model3dUrl?: string | null;
  }>;
}): CatalogProduct {
  return {
    id: product.productId ?? Number.parseInt(product._id.toString().slice(-8), 16),
    title: product.title,
    description: product.description,
    category: product.category,
    price: product.price,
    discountPercentage: product.discountPercentage,
    rating: product.rating,
    numReviews: product.numReviews,
    stock: product.stock,
    brand: product.brand,
    thumbnail: product.thumbnail,
    images: product.images,
    model3dUrl: product.model3dUrl || undefined,
    sizes: product.sizes?.length ? product.sizes : undefined,
    colors: product.colors?.length
      ? product.colors.map((c) => ({ name: c.name, hex: c.hex }))
      : undefined,
    variants: product.variants?.length
      ? product.variants.map((v) => ({
          sku: v.sku || undefined,
          color: v.color || undefined,
          size: v.size || undefined,
          stock: v.stock,
          price: v.price ?? undefined,
          model3dUrl: v.model3dUrl || undefined,
        }))
      : undefined,
    availabilityStatus: product.stock > 0 ? "In Stock" : "Out of Stock",
    returnPolicy: "7-day return window",
    shippingInformation: "Standard delivery",
  };
}

export async function getProducts({
  query = "",
  category = "",
  brand = "",
  minPrice = "",
  maxPrice = "",
  sort = "featured",
  usdToInrRate,
  page = 1,
  pageSize = 12,
}: ProductQuery = {}) {
  await connectToDatabase();
  const dbQuery: Record<string, unknown> = { isActive: true };
  if (category) dbQuery.category = category.toLowerCase();
  if (query.trim()) {
    const expression = new RegExp(query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    dbQuery.$or = [{ title: expression }, { description: expression }, { brand: expression }];
  }
  if (brand) dbQuery.brand = new RegExp(brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

  const documents = await Product.find(dbQuery).lean();
  const reviewStats = await Review.aggregate([
    { $match: { product: { $in: documents.map((product) => product._id) } } },
    { $group: { _id: "$product", average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]) as Array<{ _id: mongoose.Types.ObjectId; average: number; count: number }>;
  const statsByProduct = new Map(
    reviewStats.map((stat) => [stat._id.toString(), stat]),
  );
  let products = documents.map((product) => {
    const catalogProduct = toCatalogProduct({
      ...product,
      rating: 0,
      numReviews: 0,
    });
    const stats = statsByProduct.get(product._id.toString());
    if (stats) {
      catalogProduct.rating = stats.average;
      catalogProduct.numReviews = stats.count;
    }
    return catalogProduct;
  });
  const rate = usdToInrRate ?? 1;
  const low = minPrice ? Number(minPrice) : undefined;
  const high = maxPrice ? Number(maxPrice) : undefined;
  if (low !== undefined && Number.isFinite(low)) {
    products = products.filter((product) => product.price * (1 - product.discountPercentage / 100) * rate >= low);
  }
  if (high !== undefined && Number.isFinite(high)) {
    products = products.filter((product) => product.price * (1 - product.discountPercentage / 100) * rate <= high);
  }

  switch (sort) {
    case "price-asc": products.sort((a, b) => a.price - b.price); break;
    case "price-desc": products.sort((a, b) => b.price - a.price); break;
    case "newest": products.sort((a, b) => b.id - a.id); break;
    case "rating":
    case "featured":
    default: products.sort((a, b) => b.rating - a.rating); break;
  }

  const total = products.length;
  const safePageSize = pageSize === 0 ? Math.max(total, 1) : Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safePageSize;
  return {
    products: products.slice(start, start + safePageSize),
    total,
    page: safePage,
    totalPages,
  };
}

export async function getProductById(id: string | number) {
  await connectToDatabase();
  const numericId = Number(id);
  const product = Number.isSafeInteger(numericId)
    ? await Product.findOne({ productId: numericId, isActive: true }).lean()
    : typeof id === "string" && mongoose.isValidObjectId(id)
      ? await Product.findOne({ _id: id, isActive: true }).lean()
      : null;
  if (!product) return null;

  const reviews = await Review.find({ product: product._id })
    .sort({ createdAt: -1 })
    .populate("user", "name")
    .lean();
  const average = reviews.length
    ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
    : 0;
  const mapped = toCatalogProduct({
    ...product,
    rating: average,
    numReviews: reviews.length,
  });
  mapped.reviews = reviews.map((review) => ({
    rating: review.rating,
    comment: review.comment,
    date: review.createdAt.toISOString(),
    reviewerName: (review.user as unknown as { name?: string })?.name || "Shopnix customer",
    verifiedPurchase: true,
  }));
  return mapped;
}

export async function getProductCategories(): Promise<CatalogCategory[]> {
  await connectToDatabase();
  const slugs = await Product.distinct("category", { isActive: true });
  return slugs.sort().map((slug: string) => ({
    slug,
    name: slug.split("-").map((part: string) => part.charAt(0).toUpperCase() + part.slice(1)).join(" "),
    url: `/categories/${slug}`,
  }));
}
