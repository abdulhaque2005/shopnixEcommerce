import { z } from "zod";

export const productInputSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(5).max(5000),
  price: z.number().finite().min(0),
  discountPercentage: z.number().min(0).max(100).default(0),
  stock: z.number().int().min(0),
  category: z.string().trim().min(2).max(100),
  subCategory: z.string().trim().max(100).default(""),
  brand: z.string().trim().max(100).default(""),
  thumbnail: z.url(),
  images: z.array(z.url()).max(12).default([]),
  model3dUrl: z.string().trim().max(500).optional().default(""),
  sizes: z.array(z.string().trim().max(30)).max(20).optional().default([]),
  colors: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(60),
        hex: z.string().trim().min(4).max(20),
      }),
    )
    .max(20)
    .optional()
    .default([]),
  variants: z
    .array(
      z.object({
        sku: z.string().trim().max(60).optional().default(""),
        color: z.string().trim().max(60).optional().default(""),
        size: z.string().trim().max(30).optional().default(""),
        stock: z.number().int().min(0),
        price: z.number().finite().min(0).optional(),
        model3dUrl: z.string().trim().max(500).optional().default(""),
      }),
    )
    .max(100)
    .optional()
    .default([]),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});
