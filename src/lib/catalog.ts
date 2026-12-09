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

  const rate = usdToInrRate && usdToInrRate > 0 ? usdToInrRate : 1;
  const lowInr = minPrice ? Number(minPrice) : undefined;
  const highInr = maxPrice ? Number(maxPrice) : undefined;
  const low = lowInr !== undefined && Number.isFinite(lowInr) ? lowInr / rate : undefined;
  const high = highInr !== undefined && Number.isFinite(highInr) ? highInr / rate : undefined;

  const effectivePrice = {
    $multiply: ["$price", { $subtract: [1, { $divide: ["$discountPercentage", 100] }] }],
  };
  const priceConditions: Record<string, unknown>[] = [];
  if (low !== undefined) priceConditions.push({ $gte: [effectivePrice, low] });
  if (high !== undefined) priceConditions.push({ $lte: [effectivePrice, high] });

  const baseMatch: Record<string, unknown>[] = [{ $match: dbQuery }];
  if (priceConditions.length > 0) {
    baseMatch.push({ $match: { $expr: { $and: priceConditions } } });
  }

  const sortStage: Record<string, 1 | -1> =
    sort === "price-asc"
      ? { price: 1 }
      : sort === "price-desc"
        ? { price: -1 }
        : sort === "newest"
          ? { productId: -1 }
          : { rating: -1, numReviews: -1 };

  const countResult = (await Product.aggregate([
    ...baseMatch,
    { $count: "total" },
  ] as unknown as mongoose.PipelineStage[])) as Array<{ total: number }>;
  const total = countResult[0]?.total ?? 0;

  const safePageSize = pageSize === 0 ? Math.max(total, 1) : Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safePageSize;
  const pageStages =
    pageSize === 0 ? [] : [{ $skip: start }, { $limit: safePageSize }];

  const documents = await Product.aggregate([
    ...baseMatch,
    { $sort: sortStage },
    ...pageStages,
  ] as unknown as mongoose.PipelineStage[]);

  return {
    products: documents.map((product) => toCatalogProduct(product)),
    total,
    page: safePage,
    totalPages,
  };
}

export async function getProductFacets({
  query = "",
  category = "",
  usdToInrRate,
}: {
  query?: string;
  category?: string;
  usdToInrRate?: number;
} = {}) {
  await connectToDatabase();
  const dbQuery: Record<string, unknown> = { isActive: true };
  if (category) dbQuery.category = category.toLowerCase();
  if (query.trim()) {
    const expression = new RegExp(
      query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );
    dbQuery.$or = [
      { title: expression },
      { description: expression },
      { brand: expression },
    ];
  }

  const rate = usdToInrRate && usdToInrRate > 0 ? usdToInrRate : 1;

  const [brands, priceRows] = await Promise.all([
    Product.distinct("brand", dbQuery),
    Product.aggregate([
      { $match: dbQuery },
      {
        $addFields: {
          effectivePrice: {
            $multiply: [
              "$price",
              { $subtract: [1, { $divide: ["$discountPercentage", 100] }] },
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          min: { $min: "$effectivePrice" },
          max: { $max: "$effectivePrice" },
        },
      },
    ]) as Promise<Array<{ min: number; max: number }>>,
  ]);

  const priceRow = priceRows[0];
  return {
    brands: brands
      .filter((brand): brand is string => typeof brand === "string" && brand.trim().length > 0)
      .sort((first, second) => first.localeCompare(second)),
    priceBounds: priceRow
      ? { min: (priceRow.min ?? 0) * rate, max: (priceRow.max ?? 0) * rate }
      : null,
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
