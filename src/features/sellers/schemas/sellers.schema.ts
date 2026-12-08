import { z } from "zod";

export const createSellerSchema = z.object({
  store_name: z.string().trim().min(2),
  slug: z.string().trim().min(2).optional(),
  business_type: z.enum(["individual", "company"]).default("company"),
});

export type CreateSellerInput = z.infer<typeof createSellerSchema>;
