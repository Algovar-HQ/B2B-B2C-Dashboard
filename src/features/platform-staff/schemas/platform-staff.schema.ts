import { z } from "zod";

export const platformInvitationSchema = z.object({
  email: z.string().trim().email(),
  role_code: z.enum(["super_admin", "platform_admin"]),
});

export type PlatformInvitationInput = z.infer<typeof platformInvitationSchema>;
