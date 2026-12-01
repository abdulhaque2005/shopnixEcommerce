export type CatalogProduct = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  thumbnail: string;
  images: string[];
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
