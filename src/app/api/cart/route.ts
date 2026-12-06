import { z } from "zod";
import { requireUser } from "@/lib/auth-helpers";
import {
  CartServiceError,
  getUserCart,
  mergeUserCart,
  saveUserCart,
} from "@/lib/services/cart.service";

const cartSchema = z.object({
  items: z.array(z.object({
    productId: z.number().int().positive(),
    quantity: z.number().int().positive().max(99),
    variant: z.string().trim().max(120).optional(),
    variantSku: z.string().trim().max(120).optional(),
    selectedColor: z.string().trim().max(80).optional(),
    selectedSize: z.string().trim().max(60).optional(),
  })).max(100),
});

export async function GET() {
  const { user, response } = await requireUser();
  if (response) return response;
  const items = await getUserCart(user.id);
  return Response.json({ items });
}

async function updateCart(request: Request, merge: boolean) {
  const { user, response } = await requireUser();
  if (response) return response;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = cartSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ message: "Invalid cart data.", errors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  try {
    const items = merge
      ? await mergeUserCart(user.id, parsed.data.items)
      : await saveUserCart(user.id, parsed.data.items);
    return Response.json({ items });
  } catch (error) {
    if (error instanceof CartServiceError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    throw error;
  }
}

export async function PUT(request: Request) {
  return updateCart(request, true);
}

export async function PATCH(request: Request) {
  return updateCart(request, false);
}
