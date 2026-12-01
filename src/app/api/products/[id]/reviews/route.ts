import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import Review from "@/models/Review";
import { createVerifiedReview, ReviewServiceError } from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectToDatabase();
  const productId = Number(id);
  const product = Number.isSafeInteger(productId)
    ? await Product.findOne({ productId }).select("_id")
    : await Product.findById(id).select("_id");
  if (!product) return Response.json({ message: "Product not found." }, { status: 404 });
  const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 }).populate("user", "name").lean();
  return Response.json({ reviews });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireUser();
  if (response) return response;
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ message: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return Response.json({ message: "Invalid review.", fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  const { id } = await params;
  await connectToDatabase();
  let review;
  try {
    const result = await createVerifiedReview({ productId: id, userId: user.id, ...parsed.data });
    review = result.review;
    if (result.productId) revalidatePath(`/products/${result.productId}`);
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return Response.json({ message: "You have already reviewed this product." }, { status: 409 });
    }
    if (error instanceof ReviewServiceError) return Response.json({ message: error.message }, { status: error.status });
    throw error;
  }
  return Response.json({ review }, { status: 201 });
}
