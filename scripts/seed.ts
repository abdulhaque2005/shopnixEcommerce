import { hash } from "bcryptjs";
import mongoose from "mongoose";
import { createRequire } from "node:module";
import { connectToDatabase } from "../src/lib/mongodb.js";
import Product from "../src/models/Product.js";
import User from "../src/models/User.js";

const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env") as typeof import("@next/env");

type SourceProduct = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  stock: number;
  brand?: string;
  thumbnail: string;
  images: string[];
};

async function seed() {
  loadEnvConfig(process.cwd());
  await connectToDatabase();
  const response = await fetch("https://dummyjson.com/products?limit=0");
  if (!response.ok) throw new Error(`Catalog seed source returned HTTP ${response.status}.`);
  const payload = await response.json() as { products: SourceProduct[] };
  if (!Array.isArray(payload.products) || payload.products.length === 0) {
    throw new Error("Catalog seed source did not return any products.");
  }

  for (const product of payload.products) {
    const slug = `${product.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${product.id}`;
    await Product.updateOne(
      { productId: product.id },
      {
        $set: {
          productId: product.id,
          title: product.title,
          slug,
          description: product.description,
          price: product.price,
          discountPercentage: product.discountPercentage,
          stock: product.stock,
          category: product.category.toLowerCase(),
          subCategory: "",
          brand: product.brand || "",
          thumbnail: product.thumbnail,
          images: product.images,
          isActive: true,
        },
      },
      { upsert: true },
    );
  }
  console.log(`Seeded ${payload.products.length} products.`);

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const email = process.env.ADMIN_EMAIL.toLowerCase();
    const password = await hash(process.env.ADMIN_PASSWORD, 12);
    await User.findOneAndUpdate(
      { email },
      { $set: { email, password, name: "Shopnix Admin", role: "ADMIN" } },
      { upsert: true, new: true, runValidators: true },
    );
    console.log("Seeded the configured admin account.");
  }
}

seed()
  .catch((error: unknown) => {
    console.error("Shopnix seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => mongoose.disconnect());
