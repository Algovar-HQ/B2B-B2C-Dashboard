# Rule: Design System & Theme Discipline

- **Global CSS Variables Only:**
  - All colors must be defined in `src/app/globals.css` under `:root` (Day-Light theme) and `.dark` (Dark theme), and exposed via `@theme inline`.
  - Components, pages, status indicators, and Recharts charts must ONLY reference semantic tokens (`bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `bg-success/15`, `text-success`, `var(--chart-1)`, `var(--popover)`, etc.).
  - Hardcoded hex (`#fff`), `rgb()`, `hsl()`, `oklch()`, or palette color utilities (`bg-blue-500`, `text-slate-600`, `text-white`, `bg-black`) are strictly forbidden in `src/components/`, `src/features/`, and `src/app/`.
- **Day-Light Default Theme:**
  - `ThemeProvider` defaults to `defaultTheme="light"` and toggles the `.dark` class cleanly via `ThemeToggle`.
  - Every UI state and chart must remain readable and balanced in both Day-Light and Dark modes.
- **Border Radius Cap (`max sm/md`):**
  - `--radius` is set to `0.375rem` (`6px`).
  - Allowed radius classes are `rounded-none`, `rounded-xs`, `rounded-sm` (`4px`), and `rounded-md` (`6px`).
  - `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-3xl`, and `rounded-full` are forbidden across all cards, buttons, badges, inputs, sheets, dropdowns, and avatars.
- **Consistent Pattern:**
  - Every page uses `PageHeader` at the top and consistent `gap-4` / `gap-6` grid spacing.
  - Status labels always render through `StatusBadge` (`src/components/common/status-badge.tsx`) so statuses share identical colors and shapes across Admin and Seller views.
