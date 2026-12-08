# Rule: Security & RBAC

- Never persist `access_token` or `refresh_token` in `localStorage` or `sessionStorage`. Keep `access_token` strictly in memory (`tokenStorage`) and rely on backend HttpOnly refresh cookies + `POST /auth/refresh` rotation.
- Enforce role and permission checks in UI navigation and route guards using `src/lib/auth/permissions.ts` (`super_admin`, `platform_admin`, `seller`, `seller_owner`, `seller_manager`, `seller_staff`), aligned with backend `prisma/seed.ts`.
- Never trust client-side role checks alone; backend `@Roles()` / `@Permissions()` guards remain the authoritative enforcement layer.
- Surface backend validation (`VALIDATION_ERROR`), lockout, and MFA challenge errors clearly without exposing sensitive tokens or stack traces.
