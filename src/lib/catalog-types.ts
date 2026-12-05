export type ProductColorOption = {
  name: string;
  hex: string;
};

export type ProductVariantOption = {
  sku?: string;
  color?: string;
  size?: string;
  stock: number;
  price?: number;
  model3dUrl?: string;
};

export type CatalogProduct = {
  id: number;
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
  colors?: ProductColorOption[];
  variants?: ProductVariantOption[];
  availabilityStatus: string;
  returnPolicy: string;
  shippingInformation: string;
  reviews?: {
    rating: number;
    comment: string;
    date: string;
    reviewerName: string;
    verifiedPurchase?: boolean;
  }[];
};

export type CatalogCategory = {
  slug: string;
  name: string;
  url: string;
};

export function getSalePrice(product: CatalogProduct) {
  return product.price * (1 - product.discountPercentage / 100);
}

export const WARDROBE_CATEGORIES = new Set([
  "mens-shirts",
  "womens-dresses",
  "tops",
  "mens-shoes",
  "womens-shoes",
  "womens-bags",
  "mens-watches",
  "womens-watches",
  "sunglasses",
]);

export function isWardrobeProduct(product: Pick<CatalogProduct, "category" | "model3dUrl">) {
  return (
    Boolean(product.model3dUrl) ||
    WARDROBE_CATEGORIES.has(product.category.toLowerCase())
  );
}
