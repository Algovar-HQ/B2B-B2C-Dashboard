# Rule: Frontend Architecture

- Use Next.js App Router with route groups in `src/app/`:
  - `(auth)/` — Public login, password recovery, MFA verification, and invitation onboarding pages.
  - `(admin)/admin/` — Super Admin and Platform Admin console (`super_admin`, `platform_admin`).
  - `(seller)/seller/` — Seller Store workspace (`seller`, `seller_owner`, `seller_manager`, `seller_staff`).
- Organize domain logic into vertical slices under `src/features/<domain>/`:
  - `api/` — Endpoint calls via `apiRequest` (`src/lib/api/client.ts`).
  - `schemas/` — Zod schemas matching backend `snake_case` contracts.
  - `hooks/` — TanStack Query hooks using centralized keys from `src/lib/api/query-keys.ts`.
  - `components/` — Feature-specific forms, tables, drawers, and dialogs.
- Keep shared primitives in:
  - `src/components/ui/` — shadcn/ui components (customized to honor `rounded-sm`/`rounded-md` and global CSS tokens).
  - `src/components/layout/` — `DashboardShell`, `ThemeToggle`, navigation primitives.
  - `src/components/charts/` — Recharts wrappers bound to `--chart-*` and semantic CSS tokens.
  - `src/components/common/` — `PageHeader`, `StatusBadge`, `ModulePlaceholder`, guards, and empty/error states.
- Keep cross-cutting infrastructure in `src/lib/`, `src/providers/`, `src/config/`, and `src/types/`.
- Features must not reach into another feature's internal components directly unless exported intentionally; share cross-domain UI in `src/components/`.
