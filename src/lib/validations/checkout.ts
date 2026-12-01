import { z } from "zod";

export const checkoutFormSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.email("Enter a valid email address."),
  phone: z.string().trim().min(7, "Enter a valid phone number.").max(24),
  line1: z.string().trim().min(4, "Enter your street address.").max(200),
  city: z.string().trim().min(2, "Enter your city.").max(100),
  state: z.string().trim().min(2, "Enter your state.").max(100),
  postalCode: z.string().trim().min(3, "Enter a valid postal code.").max(16),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;
