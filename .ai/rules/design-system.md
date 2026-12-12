# Rule: Design System & Theme Discipline

- **Visual Pattern & Color Palette:**
  - **Day-Light First:** Warm alabaster canvas (`--background`), crisp pure white cards/sidebar (`--card`, `--sidebar`), subtle 1px neutral borders (`--border`), and deep charcoal foreground (`--foreground`).
  - **Brand Accent:** Vivid flame orange (`--primary`) for primary CTAs, active navigation highlight (`--sidebar-accent` / `--sidebar-accent-foreground`), active chart tab underline, and breakdown bars.
  - **Chart Pair:** Terracotta orange (`--chart-1`) and royal violet (`--chart-2`) with subtle vertical gradient fills and hollow circular data markers.
  - **Attention Callout:** Soft warm blush surface (`--attention`, `--attention-border`, `--attention-foreground`) paired with a primary CTA button.
  - **Typography:** `Inter` (`--font-inter`) for UI and headings, `JetBrains Mono` (`--font-jetbrains-mono`) for code/endpoints/shortcuts, and `tabular-nums` for all numeric KPIs, percentages, and currency figures.
- **Global CSS Variables Only:**
  - All colors must live in `src/app/globals.css` under `:root` (Day-Light) and `.dark` (Dark).
  - Never hardcode hex, `rgb()`, `hsl()`, `oklch()`, or Tailwind color utilities (`bg-orange-500`, `text-slate-600`, `text-white`, `bg-black`) in `src/components/`, `src/features/`, or `src/app/`.
- **Border Radius Cap (`max sm/md`):**
  - `--radius` is `0.375rem` (`6px`).
  - Allowed radius classes are `rounded-none`, `rounded-xs`, `rounded-sm` (`4px`), and `rounded-md` (`6px`).
  - `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-3xl`, and `rounded-full` are forbidden across all cards, buttons, badges, inputs, sheets, dropdowns, and avatars.
- **Consistent Pattern:**
  - Overview pages reuse `PageHeader`, `TodaySummaryCard`, `CompactStatStrip`, `AttentionCard`, `MetricTrendCard`, `ChannelBreakdownCard`, and `StatusBadge`.
- **Table Empty States:**
  - Every data table (`<Table>` / `<TableBody>`) must render `<TableEmptyRow colSpan={...} />` (defaulting to `"No data found."`) inside `<TableBody>` whenever its dataset is empty, rather than leaving an empty `<tbody>` or replacing the table with an external div.
