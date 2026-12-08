import { z } from "zod";

export const userListQuerySchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  search: z.string().optional(),
  status: z.string().optional(),
});

export type UserListQuery = z.infer<typeof userListQuerySchema>;
