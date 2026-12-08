# B2B & B2C Dashboard

Unified **Super Admin** and **Seller** operations dashboard built for [`B2B-B2C-Backend`](../B2B-B2C-Backend).

## Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling & Components:** Tailwind CSS v4 + shadcn/ui + Lucide Icons
- **Validation:** Zod
- **Data Fetching:** TanStack Query
- **Charts:** Recharts
- **Theming:** `next-themes` (Day-Light default + Dark mode via CSS variables)
- **Package Manager:** `npm`

## Design System Rules

- **Day-Light & Dark Theme:** Controlled via global CSS variables in `src/app/globals.css` (`:root` and `.dark`).
- **No Hardcoded Colors:** All UI surfaces, status badges, and Recharts charts consume global semantic tokens (`bg-card`, `text-foreground`, `var(--chart-1)`, etc.).
- **Border Radius Cap:** Maximum radius is `rounded-sm` (`4px`) / `rounded-md` (`6px`).

## Getting Started

```bash
cp .env.example .env.local
npm install
npm run dev
```

## Verification Scripts

```bash
npm run typecheck
npm run lint
npm run build
```

## Governance

See [`AGENTS.md`](./AGENTS.md) and [`.ai/rules/`](./.ai/rules/) for architecture, coding standards, design system, API integration, and security rules.
