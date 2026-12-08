import { z } from "zod";

export const reviewDocumentSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  rejection_reason: z.string().trim().optional(),
});

export type ReviewDocumentInput = z.infer<typeof reviewDocumentSchema>;
