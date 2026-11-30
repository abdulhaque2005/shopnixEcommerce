const API_BASE_URL = "https://dummyjson.com";
const CACHE_OPTIONS = { next: { revalidate: 60 } };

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
  }[];
};

export type CatalogCategory = {
  slug: string;
  name: string;
  url: string;
};

type ProductsResponse = {
  products: CatalogProduct[];
  total: number;
};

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

function assertProductsResponse(value: unknown): ProductsResponse {
  if (
    typeof value !== "object" ||
    value === null ||
    !("products" in value) ||
    !Array.isArray(value.products)
  ) {
    throw new Error("The product service returned an unexpected response.");
  }

  return value as ProductsResponse;
}

async function fetchProducts(path: string): Promise<CatalogProduct[]> {
  const response = await fetch(`${API_BASE_URL}${path}`, CACHE_OPTIONS);

  if (!response.ok) {
    throw new Error(`The product service responded with status ${response.status}.`);
  }

  const payload: unknown = await response.json();
  return assertProductsResponse(payload).products.map((product) => ({
    ...product,
    brand: typeof product.brand === "string" ? product.brand : "",
  }));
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
  const normalizedQuery = query.trim();
  const endpoint = normalizedQuery
    ? `/products/search?q=${encodeURIComponent(normalizedQuery)}&limit=0`
    : category
      ? `/products/category/${encodeURIComponent(category)}?limit=0`
      : "/products?limit=0";

  let products = await fetchProducts(endpoint);

  if (category && normalizedQuery) {
    products = products.filter((product) => product.category === category);
  }

  if (brand) {
    products = products.filter(
      (product) => product.brand.toLowerCase().includes(brand.toLowerCase()),
    );
  }

  const lowerPrice = minPrice ? Number(minPrice) : undefined;
  const upperPrice = maxPrice ? Number(maxPrice) : undefined;
  const hasValidPriceFilter =
    (lowerPrice !== undefined && Number.isFinite(lowerPrice)) ||
    (upperPrice !== undefined && Number.isFinite(upperPrice));
  if (
    hasValidPriceFilter &&
    (usdToInrRate === undefined || !Number.isFinite(usdToInrRate) || usdToInrRate <= 0)
  ) {
    throw new Error("A valid USD to INR exchange rate is required for price filtering.");
  }
  const priceRate = usdToInrRate ?? 1;

  if (lowerPrice !== undefined && Number.isFinite(lowerPrice)) {
    products = products.filter(
      (product) => getSalePrice(product) * priceRate >= lowerPrice,
    );
  }

  if (upperPrice !== undefined && Number.isFinite(upperPrice)) {
    products = products.filter(
      (product) => getSalePrice(product) * priceRate <= upperPrice,
    );
  }

  switch (sort) {
    case "featured":
      products.sort((first, second) => second.rating - first.rating);
      break;
    case "price-asc":
      products.sort(
        (first, second) => getSalePrice(first) - getSalePrice(second),
      );
      break;
    case "price-desc":
      products.sort(
        (first, second) => getSalePrice(second) - getSalePrice(first),
      );
      break;
    case "rating":
      products.sort((first, second) => second.rating - first.rating);
      break;
    case "newest":
      products.sort((first, second) => second.id - first.id);
      break;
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
  const response = await fetch(
    `${API_BASE_URL}/products/${encodeURIComponent(String(id))}`,
    CACHE_OPTIONS,
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`The product service responded with status ${response.status}.`);
  }

  const product = (await response.json()) as CatalogProduct;
  return {
    ...product,
    brand: typeof product.brand === "string" ? product.brand : "",
  };
}

export async function getProductCategories(): Promise<CatalogCategory[]> {
  const response = await fetch(`${API_BASE_URL}/products/categories`, CACHE_OPTIONS);

  if (!response.ok) {
    throw new Error(`The category service responded with status ${response.status}.`);
  }

  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error("The category service returned an unexpected response.");
  }

  return payload as CatalogCategory[];
}

export function getSalePrice(product: CatalogProduct) {
  return product.price * (1 - product.discountPercentage / 100);
}
