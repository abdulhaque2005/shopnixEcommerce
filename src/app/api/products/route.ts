import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-helpers";
import { listProducts } from "@/lib/services/product.service";
import Product from "@/models/Product";
import { productInputSchema } from "@/lib/validations/product";

const querySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  subCategory: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
  sort: z.string().optional(),
});

export async function GET(request: Request) {
  const query = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success) return Response.json({ message: "Invalid product query." }, { status: 400 });
  const result = await listProducts({ ...query.data, isActive: true });
  return Response.json(result);
}

export async function POST(request: Request) {
  const { response } = await requireAdmin();
  if (response) return response;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) return Response.json({ message: "Invalid product data.", fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  const lastProduct = await Product.findOne({ productId: { $exists: true } }).sort({ productId: -1 }).select("productId").lean();
  const product = await Product.create({
    ...parsed.data,
    productId: (lastProduct?.productId ?? 0) + 1,
    category: parsed.data.category.toLowerCase(),
    subCategory: parsed.data.subCategory.toLowerCase(),
  });
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  return Response.json({ product }, { status: 201 });
}
