"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import Icon from "@/components/Icon";
import { reviewSchema, type ReviewFormValues } from "@/lib/validations/review";

export default function ProductReviewForm({
  productId,
  eligibility,
}: {
  productId: string;
  eligibility: "eligible" | "not-delivered" | "already-reviewed" | "unavailable" | null;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("error");
  const [submitting, setSubmitting] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0, comment: "" },
  });
  const selectedRating = useWatch({ control, name: "rating" }) ?? 0;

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
      reset({ rating: 0, comment: "" });
      setReviewSubmitted(true);
      setMessageType("success");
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
          <Link className="font-semibold text-[#BE185D]" href={`/login?redirect=/products/${productId}`}>Sign in</Link>{" "}
          to review this product after it has been delivered.
        </p>
      ) : reviewSubmitted ? null : eligibility === "already-reviewed" ? (
        <p className="mt-2 text-sm text-[#7C5A67]">
          You have already reviewed this product. Thank you for sharing your experience.
        </p>
      ) : eligibility === "not-delivered" ? (
        <p className="mt-2 text-sm text-[#7C5A67]">
          Reviews are available after your order has been delivered.
        </p>
      ) : eligibility === "unavailable" || eligibility === null ? (
        <p role="status" className="mt-2 text-sm text-[#7C5A67]">
          We could not verify your delivery status right now. Please refresh and try again.
        </p>
      ) : (
        <form onSubmit={handleSubmit(submitReview)} className="mt-4 space-y-4">
          <fieldset>
            <legend className="text-xs font-medium text-[#7C5A67]">
              Your rating
            </legend>
            <div className="mt-2 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <label key={rating} className="cursor-pointer rounded-lg p-1">
                  <input
                    {...register("rating", { valueAsNumber: true })}
                    type="radio"
                    value={rating}
                    aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
                    className="peer sr-only"
                  />
                  <span className="inline-flex rounded-md p-1 transition peer-focus-visible:ring-2 peer-focus-visible:ring-[#EC4899] peer-focus-visible:ring-offset-2">
                    <Icon
                      name="star"
                      size={30}
                      filled={rating <= selectedRating}
                      className={
                        rating <= selectedRating
                          ? "text-[#EC4899]"
                          : "text-[#D8C3CB] transition hover:text-[#EC4899]"
                      }
                    />
                  </span>
                </label>
              ))}
              <span className="ml-2 text-sm font-medium text-[#3B1726]" aria-live="polite">
                {selectedRating
                  ? `${selectedRating} out of 5 stars`
                  : "Select a rating"}
              </span>
            </div>
            {errors.rating && (
              <span role="alert" className="mt-1 block text-xs text-[#BE185D]">
                {errors.rating.message}
              </span>
            )}
          </fieldset>

          <label className="block text-xs font-medium text-[#7C5A67]">
            Your review
            <textarea
              {...register("comment")}
              rows={4}
              className="mt-1.5 w-full rounded-xl border border-[#FCE7F3] p-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899] focus:ring-2 focus:ring-[#EC4899]/15"
            />
            {errors.comment && (
              <span role="alert" className="mt-1 block text-[#BE185D]">
                {errors.comment.message}
              </span>
            )}
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[#EC4899] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#BE185D] disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit review"}
          </button>
        </form>
      )}
      {message && (
        <p
          role="status"
          className={`mt-3 text-sm ${
            messageType === "success" ? "text-emerald-700" : "text-[#BE185D]"
          }`}
        >
          {message}
        </p>
      )}
    </section>
  );
}
