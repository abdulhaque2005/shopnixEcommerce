"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { reviewSchema, type ReviewFormValues } from "@/lib/validations/review";

export default function ProductReviewForm({ productId }: { productId: string }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5, comment: "" },
  });

  async function submitReview(values: ReviewFormValues) {
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch(`/api/products/${productId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) {
        setMessage(result.message || "Unable to submit your review.");
        return;
      }
      reset();
      setMessage("Thanks for sharing your review.");
      router.refresh();
    } catch (error) {
      console.error("Could not submit product review:", error);
      setMessage("Unable to reach the review service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-[#FBCFE8]/50 bg-white p-5">
      <h3 className="font-semibold text-[#3B1726]">Write a review</h3>
      {status === "loading" ? null : !session?.user ? (
        <p className="mt-2 text-sm text-[#7C5A67]">
          <Link className="font-semibold text-[#BE185D]" href={`/login?redirect=/products/${productId}`}>Sign in</Link> to leave a review.
        </p>
      ) : (
        <form onSubmit={handleSubmit(submitReview)} className="mt-4 space-y-3">
          <label className="block text-xs font-medium text-[#7C5A67]">
            Rating
            <select {...register("rating", { valueAsNumber: true })} className="mt-1.5 h-11 w-full rounded-xl border border-[#FCE7F3] bg-white px-3 text-sm text-[#3B1726]">
              {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} {rating === 1 ? "star" : "stars"}</option>)}
            </select>
            {errors.rating && <span role="alert" className="mt-1 block text-[#BE185D]">{errors.rating.message}</span>}
          </label>
          <label className="block text-xs font-medium text-[#7C5A67]">
            Your review
            <textarea {...register("comment")} rows={4} className="mt-1.5 w-full rounded-xl border border-[#FCE7F3] p-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899]" />
            {errors.comment && <span role="alert" className="mt-1 block text-[#BE185D]">{errors.comment.message}</span>}
          </label>
          <button type="submit" disabled={submitting} className="rounded-full bg-[#EC4899] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE185D] disabled:opacity-60">
            {submitting ? "Submitting..." : "Submit review"}
          </button>
        </form>
      )}
      {message && <p role="status" className="mt-3 text-sm text-[#BE185D]">{message}</p>}
    </section>
  );
}
