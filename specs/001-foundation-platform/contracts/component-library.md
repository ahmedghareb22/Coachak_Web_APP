# Contract: Component Library

**Owner**: `web/src/components/ui` (primitives) + `web/src/components/layout` (shell)
**Scope**: The reusable components delivered in Milestone 1 and the guarantees every one of
them must meet. Consumed by all later feature milestones. (FR-009 through FR-014.)

## Universal component requirements

Every component MUST:

- Be **token-only** styled (see `design-tokens.md`); no hardcoded values.
- Render correctly in **light + dark** and in **RTL + LTR** (logical properties).
- Be **keyboard operable** with a visible focus ring; expose correct role/name via Radix or
  explicit ARIA.
- Meet **WCAG AA** contrast and provide **≥44×44px** interactive targets.
- Take **no business logic**; presentational + interaction only.
- Route all text through **i18n** (accept `children`/keys, never hardcode copy).
- Honor **`prefers-reduced-motion`**.

## Required state matrix

Each applicable component implements: **default, hover, focus, disabled, loading, error**.

| Component | States beyond default | Key API (props) | Notes |
|-----------|-----------------------|-----------------|-------|
| Button | hover, focus, disabled, loading | `variant: primary\|secondary\|ghost\|danger\|icon`, `size`, `loading`, `leftIcon/rightIcon` | Primary=blue/white, 48px h, radius 12, hover scale 1.01/250ms; danger for destructive only |
| Card | (hover lift optional), loading→skeleton | `as`, `padding`, `interactive` | White/dark surface, radius 16, 24 padding, shadow-sm; no nested cards |
| Input | focus, disabled, error, success | `label`(above), `error`, `type`, `leftIcon` | 48px h, radius 12, 1px border, 16 padding; label never placeholder |
| Dialog | open/close, focus-trap | `open`, `onOpenChange`, `title`, `description` | Radius 20, 24 padding, dark blur overlay; Esc + focus return |
| Drawer | open/close (side), focus-trap | `side`(start/end), `open` | Mirrors in RTL; used for mobile nav |
| Tabs | active, focus, disabled | `value`, `onValueChange` | Animated indicator; swipe-friendly |
| Badge | — | `variant`, `children` | AI/New/Pro/Premium/Completed styles |
| Avatar | with/without image, online | `src`, `initials`, `size(32-96)`, `status` | Falls back to initials |
| Toast | success/warning/info/error, auto-dismiss | `type`, `messageKey`, `durationMs` | Top-right web / top mobile; 3s default |
| Skeleton | shimmer | `variant`(text/rect/circle), `lines` | Default loading affordance (not spinner) |
| Progress | linear + circular, indeterminate | `value`, `variant` | For goals/workout/nutrition later |
| Modal | open/close (built on Dialog) | (see Dialog) | Alias/compose of Dialog for confirmations |
| Tooltip | show/hide, keyboard focus | `content`, `side` | Accessible name preserved |

## Layout / shell components

| Component | Requirements |
|-----------|--------------|
| Header | Search slot, notifications, profile, theme switcher, language switcher; sticky; RTL-aware |
| Sidebar | Desktop 280px, collapsed 80px; active highlight; icons+labels; keyboard nav |
| MobileNav | Bottom tabs (5) or drawer below tablet breakpoint; no important item hidden without alternative |
| Footer | Minimal; token-styled; RTL-aware |
| ThemeSwitcher | Toggles system/light/dark; persists; ≤350ms |
| LanguageSwitcher | Toggles ar/en; updates URL locale, dir, fonts, copy; persists |

## Verification (dev-only catalog)

A `_showcase` route renders every component in all states × both themes × both directions,
used to satisfy SC-002 (100% render correctly) and as the target for jest-axe (SC-003) and
Playwright RTL/theme smoke tests. The catalog is excluded from production navigation.

## Acceptance

- 100% of components pass the state-matrix, RTL, theme, and a11y checks (SC-002, SC-003,
  SC-010). Inputs show labels above the field; icons are Lucide outline at spec sizes;
  loading uses skeletons.
