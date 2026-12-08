<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# AGENTS.md — B2B & B2C Admin & Seller Dashboard

This repository houses the **Super Admin** and **Seller** control center frontend for `B2B-B2C-Backend`.

## Mandatory Stack & Constraints

- **Framework:** Next.js 16+ (App Router) with React 19 and TypeScript (`strict: true`).
- **Package Manager:** `npm` exclusively (`package-lock.json`). Never introduce `pnpm`, `Yarn`, or `Bun`.
- **Styling & UI:** Tailwind CSS v4 + `shadcn/ui` (`new-york` style, Radix primitives) + `lucide-react` + `next-themes`.
- **Validation:** `Zod` exclusively for environment config, form validation, and API contract schemas.
- **Server State:** `@tanstack/react-query` exclusively for backend API queries and mutations.
- **Charts:** `Recharts` wrapped in shared chart components consuming CSS variables.
- **API Payload Convention:** Backend endpoints under `/api/v1` use **`snake_case`** exclusively for all JSON request bodies, query parameters, and response payloads. Keep API DTO schemas in `snake_case`.

## Mandatory Design & Theme Rules

- **Day-Light Theme First:** Support both **Day-Light** (`:root`, default) and **Dark** (`.dark`) themes cleanly via `next-themes` and global CSS variables in `src/app/globals.css`.
- **Zero Hardcoded Colors:** Never hardcode hex, `rgb()`, `hsl()`, `oklch()`, or raw Tailwind palette classes (`bg-blue-600`, `text-slate-500`, `text-white`, `bg-black`) inside pages, components, or Recharts props. Always use semantic tokens from `src/app/globals.css` (`bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-success`, `var(--chart-1)`, etc.).
- **Border Radius Cap (`max sm/md`):** Never use `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-3xl`, or `rounded-full` on UI surfaces, cards, buttons, badges, inputs, modals, or avatars. Maximum allowed radius is `rounded-sm` (`4px`) or `rounded-md` (`6px`, `--radius: 0.375rem`).
- **Consistent Design Pattern:** Reuse `DashboardShell`, `PageHeader`, `StatusBadge`, `ChartCard`, and `src/components/ui/*` across both `(admin)` and `(seller)` portals.

## Governance Files

- Rules: [`.ai/rules/`](./.ai/rules/)
  - [Architecture](./.ai/rules/architecture.md)
  - [Coding Standards](./.ai/rules/coding-standards.md)
  - [Design System & Theme](./.ai/rules/design-system.md)
  - [API Integration](./.ai/rules/api-integration.md)
  - [Security & RBAC](./.ai/rules/security.md)

## Milestone Verification Checklist

After every milestone:
1. Run `npm run typecheck`
2. Run `npm run lint`
3. Run `npm run build`
4. Verify both Day-Light and Dark themes and check for hardcoded colors or `rounded-lg`/`rounded-xl`/`rounded-full` violations.
