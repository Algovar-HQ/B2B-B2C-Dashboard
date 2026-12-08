import { z } from "zod";

export const verifyCompanySchema = z.object({
  status: z.enum(["approved", "rejected"]),
  notes: z.string().trim().optional(),
});

export type VerifyCompanyInput = z.infer<typeof verifyCompanySchema>;
