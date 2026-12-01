import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(3).max(1500),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;
