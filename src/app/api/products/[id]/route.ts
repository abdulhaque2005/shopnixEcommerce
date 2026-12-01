import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-helpers";
import { findProduct } from "@/lib/services/product.service";
import Product from "@/models/Product";
import { productInputSchema } from "@/lib/validations/product";
import mongoose from "mongoose";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!Number.isSafeInteger(Number(id)) && !mongoose.isValidObjectId(id)) return Response.json({ message: "Product not found." }, { status: 404 });
  const product = await findProduct(id);
  return product
    ? Response.json({ product })
    : Response.json({ message: "Product not found." }, { status: 404 });
}

async function updateProduct(request: Request, id: string, partial: boolean) {
  const { response } = await requireAdmin();
  if (response) return response;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = (partial ? productInputSchema.partial() : productInputSchema).safeParse(body);
  if (!parsed.success) return Response.json({ message: "Invalid product data.", fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId) && !mongoose.isValidObjectId(id)) return Response.json({ message: "Product not found." }, { status: 404 });
  const filter = Number.isSafeInteger(numericId) ? { productId: numericId } : { _id: id };
  const product = await Product.findOneAndUpdate(filter, parsed.data, { new: true, runValidators: true });
  if (!product) return Response.json({ message: "Product not found." }, { status: 404 });
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${product.productId}`);
  revalidatePath("/categories");
  return Response.json({ product });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return updateProduct(request, id, false);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return updateProduct(request, id, true);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId) && !mongoose.isValidObjectId(id)) return Response.json({ message: "Product not found." }, { status: 404 });
  const filter = Number.isSafeInteger(numericId) ? { productId: numericId } : { _id: id };
  const product = await Product.findOneAndUpdate(filter, { isActive: false }, { new: true });
  if (!product) return Response.json({ message: "Product not found." }, { status: 404 });
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  return new Response(null, { status: 204 });
}
