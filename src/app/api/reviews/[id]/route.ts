import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth-helpers";
import { deleteOwnReview, updateOwnReview } from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireUser();
  if (response) return response;
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ message: "Invalid JSON." }, { status: 400 }); }
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return Response.json({ message: "Invalid review.", errors: parsed.error.flatten().fieldErrors }, { status: 400 });
  const { id } = await params;
  const result = await updateOwnReview(id, user.id, parsed.data);
  if (!result) return Response.json({ message: "Review not found." }, { status: 404 });
  if (result.productId) revalidatePath(`/products/${result.productId}`);
  return Response.json({ review: result.review });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireUser();
  if (response) return response;
  const { id } = await params;
  const result = await deleteOwnReview(id, user.id);
  if (!result) return Response.json({ message: "Review not found." }, { status: 404 });
  if (result.productId) revalidatePath(`/products/${result.productId}`);
  return new Response(null, { status: 204 });
}
