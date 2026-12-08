# Rule: Coding Standards

- Use strict TypeScript (`strict: true`); avoid `any` and unsafe type assertions.
- Use `npm` exclusively for installing packages and running scripts (`npm run typecheck`, `npm run lint`, `npm run build`).
- Validate all environment variables (`src/lib/env.ts`) and form/API inputs with **Zod**.
- Always read `node_modules/next/dist/docs/` before adopting unfamiliar Next.js 16 APIs (such as `cacheComponents` or `LayoutProps`).
- Keep client components (`"use client"`) focused on interactive leaves/providers; keep route pages as Server Components wherever possible.
- Never duplicate API calls or query keys—always register keys in `src/lib/api/query-keys.ts` and fetch via `src/lib/api/client.ts`.
- Verify every milestone with:
  - `npm run typecheck`
  - `npm run lint`
  - `npm run build`
