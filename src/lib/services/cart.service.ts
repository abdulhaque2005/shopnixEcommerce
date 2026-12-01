import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";

export type ClientCartEntry = { productId: number; quantity: number };

export async function mergeUserCart(userId: string, guestItems: ClientCartEntry[]) {
  await connectToDatabase();
  const saved = await Cart.findOne({ user: userId }).populate("items.product");
  const requestedIds = new Set(guestItems.map((item) => item.productId));
  const savedByProductId = new Map<number, number>();

  for (const item of saved?.items ?? []) {
    const product = item.product as unknown as {
      productId?: number; isActive?: boolean; stock?: number;
    };
    if (product?.isActive && product.productId) {
      savedByProductId.set(product.productId, item.quantity);
    }
  }
  for (const item of guestItems) {
    if (Number.isSafeInteger(item.productId) && item.quantity > 0) {
      savedByProductId.set(
        item.productId,
        (savedByProductId.get(item.productId) ?? 0) + Math.min(item.quantity, 99),
      );
    }
  }

  const products = await Product.find({
    productId: { $in: [...new Set([...savedByProductId.keys(), ...requestedIds])] },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();
  const productById = new Map(products.map((product) => [product.productId, product]));
  const items = [...savedByProductId.entries()].flatMap(([productId, quantity]) => {
    const product = productById.get(productId);
    return product
      ? [{ product: product._id, variant: "", quantity: Math.min(quantity, product.stock) }]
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
    return product && Number.isSafeInteger(item.quantity) && item.quantity > 0
      ? [{ product: product._id, variant: "", quantity: Math.min(item.quantity, product.stock) }]
      : [];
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
    };
    if (!product?.isActive) return [];
    return [{
      productId: product.productId,
      title: product.title,
      brand: product.brand,
      price: Number((product.price * (1 - product.discountPercentage / 100)).toFixed(2)),
      image: product.thumbnail,
      stock: product.stock,
      quantity: item.quantity,
    }];
  });
}
