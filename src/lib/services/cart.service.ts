import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import {
  findProductVariant,
  getVariantLabel,
  type VariantSelection,
} from "@/lib/product-variants";

export type ClientCartEntry = VariantSelection & {
  productId: number;
  quantity: number;
};

export class CartServiceError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "CartServiceError";
  }
}

function cartEntryKey(item: ClientCartEntry) {
  return `${item.productId}::${item.variant || `${item.variantSku ?? ""}::${item.selectedColor ?? ""}::${item.selectedSize ?? ""}`}`;
}

function toStoredCartItem(
  product: {
    _id: unknown;
    stock: number;
    variants?: Array<{
      _id: unknown;
      sku?: string;
      color?: string;
      size?: string;
      stock: number;
    }>;
  },
  item: ClientCartEntry,
) {
  const variants = product.variants ?? [];
  const variant = findProductVariant(variants, item);
  if (variants.length > 0 && !variant) {
    throw new CartServiceError(
      "A selected product option is no longer available. Please update your bag.",
      409,
    );
  }

  const stock = variant
    ? Math.min(product.stock, variant.stock)
    : product.stock;
  if (stock <= 0) {
    throw new CartServiceError(
      "A selected product option is out of stock. Please update your bag.",
      409,
    );
  }
  const variantLabel = variant ? getVariantLabel(variant) : item.variant ?? "";
  return {
    product: product._id,
    variant: variantLabel,
    variantSku: variant?.sku ?? "",
    selectedColor: variant?.color ?? item.selectedColor ?? "",
    selectedSize: variant?.size ?? item.selectedSize ?? "",
    quantity: Math.min(item.quantity, stock),
  };
}

export async function mergeUserCart(userId: string, guestItems: ClientCartEntry[]) {
  await connectToDatabase();
  const saved = await Cart.findOne({ user: userId }).populate("items.product");
  const requestedIds = new Set(guestItems.map((item) => item.productId));
  const savedByKey = new Map<string, ClientCartEntry>();

  for (const item of saved?.items ?? []) {
    const product = item.product as unknown as {
      productId?: number; isActive?: boolean; stock?: number;
    };
    if (product?.isActive && product.productId) {
      const entry: ClientCartEntry = {
        productId: product.productId,
        variant: item.variant ?? "",
        variantSku: item.variantSku || undefined,
        selectedColor: item.selectedColor || undefined,
        selectedSize: item.selectedSize || undefined,
        quantity: item.quantity,
      };
      savedByKey.set(cartEntryKey(entry), entry);
    }
  }
  for (const item of guestItems) {
    if (Number.isSafeInteger(item.productId) && item.quantity > 0) {
      const key = cartEntryKey(item);
      const existing = savedByKey.get(key);
      savedByKey.set(key, {
        ...item,
        quantity: Math.min(
          (existing?.quantity ?? 0) + Math.min(item.quantity, 99),
          99,
        ),
      });
    }
  }

  const entries = [...savedByKey.values()];
  const productIds = [...new Set([...entries.map((entry) => entry.productId), ...requestedIds])];
  const products = await Product.find({
    productId: { $in: productIds },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();
  const productById = new Map(products.map((product) => [product.productId, product]));
  const items = entries.flatMap((entry) => {
    const product = productById.get(entry.productId);
    return product
      ? [toStoredCartItem(product, entry)]
      : [];
  });

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items } },
    { upsert: true, new: true, runValidators: true },
  );
  return getUserCart(userId);
}

export async function saveUserCart(userId: string, clientItems: ClientCartEntry[]) {
  await connectToDatabase();
  const productIds = [...new Set(clientItems.map((item) => item.productId))];
  const products = await Product.find({
    productId: { $in: productIds },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();
  const productById = new Map(products.map((product) => [product.productId, product]));
  const items = clientItems.flatMap((item) => {
    const product = productById.get(item.productId);
    if (!product || !Number.isSafeInteger(item.quantity) || item.quantity <= 0) return [];
    return [toStoredCartItem(product, item)];
  });
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items } },
    { upsert: true, new: true, runValidators: true },
  );
  return getUserCart(userId);
}

export async function getUserCart(userId: string) {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).populate("items.product").lean();
  return (cart?.items ?? []).flatMap((item) => {
    const product = item.product as unknown as {
      productId: number; title: string; brand: string; price: number;
      thumbnail: string; stock: number; isActive: boolean; discountPercentage: number;
      variants?: Array<{
        sku?: string; color?: string; size?: string; stock: number; price?: number;
      }>;
    };
    if (!product?.isActive) return [];
    const variant = findProductVariant(product.variants ?? [], {
      variantSku: item.variantSku || undefined,
      selectedColor: item.selectedColor || undefined,
      selectedSize: item.selectedSize || undefined,
      variant: item.variant || undefined,
    });
    if ((product.variants?.length ?? 0) > 0 && !variant) return [];
    const stock = variant ? Math.min(product.stock, variant.stock) : product.stock;
    const basePrice = variant?.price ?? product.price;
    return [{
      productId: product.productId,
      title: product.title,
      brand: product.brand,
      price: Number((basePrice * (1 - product.discountPercentage / 100)).toFixed(2)),
      image: product.thumbnail,
      stock,
      quantity: item.quantity,
      ...(variant
        ? {
            variant: getVariantLabel(variant),
            ...(variant.sku ? { variantSku: variant.sku } : {}),
            ...(variant.color ? { selectedColor: variant.color } : {}),
            ...(variant.size ? { selectedSize: variant.size } : {}),
          }
        : {
            ...(item.variant ? { variant: item.variant } : {}),
            ...(item.variantSku ? { variantSku: item.variantSku } : {}),
            ...(item.selectedColor ? { selectedColor: item.selectedColor } : {}),
            ...(item.selectedSize ? { selectedSize: item.selectedSize } : {}),
          }),
    }];
  });
}
