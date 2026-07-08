# Contract: Design Tokens

**Owner**: `web/src/styles/globals.css` (CSS variables) + `web/tailwind.config.ts` (mapping)
**Source of truth**: `COACHAK_DESIGN_SYSTEM.md`. This contract restates the canonical
values so implementation and review share one reference. **No hardcoded values may bypass
these tokens** (constitution: Design System Fidelity; FR-004, FR-007, SC-007).

## Color tokens

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--color-primary` | `#2563EB` | `#2563EB` | Primary actions, links, highlights |
| `--color-secondary` | `#06B6D4` | `#06B6D4` | AI elements only |
| `--color-accent` | `#0EA5E9` | `#0EA5E9` | Charts, interactive accents |
| `--color-bg` | `#F8FAFC` | `#020617` | App background |
| `--color-surface` | `#FFFFFF` | `#0F172A` | Surface |
| `--color-surface-2` | `#F1F5F9` | `#1E293B` | Secondary surface / card (dark) |
| `--color-text` | `#0F172A` | `#F8FAFC` | Primary text |
| `--color-text-secondary` | `#475569` | (tuned) | Secondary text |
| `--color-text-muted` | `#94A3B8` | (tuned) | Muted text |
| `--color-border` | (neutral gray) | `#334155` | 1px subtle borders |
| `--color-success` | `#22C55E` | same | Success |
| `--color-warning` | `#F59E0B` | same | Warning |
| `--color-danger` | `#EF4444` | same | Danger |
| `--color-info` | `#3B82F6` | same | Information |

- **AI gradient** (`#2563EB → #06B6D4`): defined as a token, **applied nowhere** in
  Milestone 1 (reserved for AI Coach). Contrast MUST meet WCAG AA (SC-003).

## Typography tokens

- **Fonts**: `--font-sans: Inter` (Latin), `--font-arabic: "IBM Plex Sans Arabic"`
  (fallback Cairo), `--font-numeric: "Space Grotesk"` (calories/weight/analytics).
- **Scale** (heading line-height 120%, body 150%): Display 48 / H1 40 / H2 32 / H3 28 /
  H4 24 / H5 20 / H6 18; Body Large 18 / Default 16 / Small 14 / Caption 12 (px).
- **Weights**: 400 / 500 / 600 / 700.

## Spacing tokens (4px base)

`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128` — expressed as Tailwind spacing scale.
**Never invent custom spacing.** Section spacing: 80 desktop / 64 tablet / 48 mobile.

## Radius tokens

| Token | Value |
|-------|-------|
| `--radius-sm` | 8px |
| `--radius-md` | 12px |
| `--radius-lg` | 16px |
| `--radius-xl` | 24px |
| `--radius-pill` | 999px |

## Shadow tokens

| Token | Value |
|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,.06)` |
| `--shadow-md` | `0 6px 20px rgba(0,0,0,.08)` |
| `--shadow-lg` | `0 12px 40px rgba(0,0,0,.10)` |

Depth is limited to three levels: surface → card → modal.

## Motion tokens

| Token | Value |
|-------|-------|
| `--duration-fast` | 150ms |
| `--duration-normal` | 250ms |
| `--duration-slow` | 350ms |
| `--ease-default` | `ease-out` |

- Allowed: fade, slide, subtle scale, progress, number count. Forbidden: bounce, flash,
  spin, flip, large zoom. All motion respects `prefers-reduced-motion` (FR-032).

## Layout tokens

- Max width 1440px; content 1280px; reading 720px.
- Container horizontal padding: 24 desktop / 20 tablet / 16 mobile.
- Grid: 12 (desktop) / 8 (tablet) / 4 (mobile) columns.
- Breakpoints: mobile 0–767, tablet 768–1023, laptop 1024–1279, desktop 1280–1535,
  wide 1536+.

## Iconography

- Lucide, **outline only**; sizes 20px default / 24px navigation / 16px inline. Mixing icon
  sets is forbidden (FR-014).

## Acceptance

- A design-token audit finds **0** hardcoded colors/spacing/radii in delivered components
  (SC-007). Dark mode is a variable swap, not inversion.
