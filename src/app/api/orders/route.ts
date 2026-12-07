import { z } from "zod";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import { placeOrder, OrderServiceError, syncAutomatedOrderStatuses } from "@/lib/services/order.service";
import { paymentMethodSchema } from "@/lib/validations/checkout";

const checkoutSchema = z.object({
  directPurchase: z.object({
    productId: z.number().int().positive(),
    quantity: z.number().int().min(1).max(99),
    variantSku: z.string().trim().max(120).optional(),
    selectedColor: z.string().trim().max(80).optional(),
    selectedSize: z.string().trim().max(60).optional(),
  }).optional(),
  shippingAddress: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.email(),
    phone: z.string().trim().min(7).max(24),
    line1: z.string().trim().min(4).max(200),
    locality: z.string().trim().max(120).optional(),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    postalCode: z.string().trim().regex(/^\d{6}$/),
    country: z.string().trim().max(80).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
  }),
  paymentMethod: paymentMethodSchema,
});

function isReplicaSetRequiredError(error: unknown) {
  return (
    error instanceof Error &&
    "code" in error &&
    error.code === 20 &&
    error.message.includes("Transaction numbers are only allowed")
  );
}

export async function GET(request: Request) {
  const { user, response } = await requireUser();
  if (response) return response;
  await connectToDatabase();
  await syncAutomatedOrderStatuses();
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit")) || 20));
  const filter =
    user.role === "ADMIN" && url.searchParams.get("scope") !== "mine"
      ? {}
      : { user: user.id };
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)
      .populate("user", "name email").lean(),
    Order.countDocuments(filter),
  ]);
  return Response.json({ orders, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(request: Request) {
  const { user, response } = await requireUser();
  if (response) return response;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ message: "Check your delivery details.", fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  try {
    const order = await placeOrder(
      user.id,
      parsed.data.shippingAddress,
      parsed.data.directPurchase,
      parsed.data.paymentMethod,
    );
    return Response.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderServiceError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    if (isReplicaSetRequiredError(error)) {
      console.error("Order placement requires MongoDB transaction support:", error);
      return Response.json(
        {
          message:
            "Checkout requires MongoDB configured as a replica set or a MongoDB Atlas cluster. No order or payment was created.",
        },
        { status: 503 },
      );
    }
    console.error("Could not place order:", error);
    return Response.json(
      { message: "We could not save your order. No payment was processed. Please try again." },
      { status: 500 },
    );
  }
}
