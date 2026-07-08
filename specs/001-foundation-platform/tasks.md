---
description: "Task list for Foundation Platform (Milestone 1)"
---

# Tasks: Foundation Platform (Milestone 1)

**Input**: Design documents from `/specs/001-foundation-platform/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Included. User Story 5 (Developer Experience & Quality Gates) explicitly requires
automated tests + CI, and the constitution makes tests a merge gate. Test tasks live in
Phase 7 (US5) plus a few representative tests noted inline.

---

## HOW TO USE THIS FILE (read first — written for a fast/low-cost model)

Follow these rules for **every** task. They remove ambiguity so you never have to guess:

1. **Work top to bottom.** Do tasks in ID order (T001, T002, …) unless you are intentionally
   parallelizing `[P]` tasks. Do not start a phase until the previous phase's **Checkpoint**
   passes.
2. **All frontend paths are under `web/`** (created in T001). A path like `src/lib/api/client.ts`
   means `web/src/lib/api/client.ts`.
3. **NEVER hardcode design values.** Colors, spacing, radii, shadows, fonts, motion durations
   MUST use the tokens defined in `contracts/design-tokens.md` (Tailwind classes like
   `bg-primary`, `text-muted`, `rounded-md`, `shadow-sm`, `p-4`). If you are about to type a
   hex color or a raw pixel value in a component, STOP and use a token instead.
4. **NEVER hardcode user-facing text.** Every visible string goes through `next-intl`. Add the
   key to BOTH `web/src/messages/ar.json` (Arabic, source of truth) and
   `web/src/messages/en.json` (English), then reference it with `useTranslations`.
5. **Use CSS logical properties for layout** (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`,
   `start-0`, `end-0`) — never `ml-*`/`mr-*`/`left-*`/`right-*` — so RTL mirrors automatically.
6. **Icons**: import from `lucide-react` only. Sizes: 24px in navigation, 20px default, 16px
   inline. No other icon library.
7. **After each task**, run the "Done check" listed in the task. After each phase, run:
   `cd web && pnpm typecheck && pnpm lint` (these scripts exist after T002/T004).
8. **Package manager is `pnpm`.** If `pnpm` is unavailable, use `npm` (replace `pnpm` with `npm run`
   for scripts, `npm install` for adds). Do not invent dependency versions — always install
   latest with `pnpm add <pkg>` and let the lockfile pin them.
9. **When a task says "see `contracts/X.md`"**, open that file and copy the exact values/shape
   from it. The contracts are the source of truth for tokens, the API client, and components.
10. **Do not implement business logic, AI, auth, or feature screens.** This milestone is
    infrastructure only. Auth is a redirect-only skeleton (no tokens, no login).

**Format of each task**: `- [ ] [ID] [P?] [Story?] Description` — `[P]` = safe to run in
parallel (different file, no unfinished dependency).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the project and install everything. No app behavior yet.

- [x] T001 Create the Next.js 16 app in `web/` using the App Router + TypeScript + Tailwind.
  Run from repo root: `npx create-next-app@latest web --typescript --tailwind --app --eslint --src-dir --import-alias "@/*" --use-pnpm --no-turbopack`. Accept defaults for any remaining prompts. **Done check**: `web/package.json`, `web/src/app/`, and `web/tailwind.config.ts` (or `postcss`/Tailwind v4 config) exist.

- [x] T002 Install runtime dependencies. Run in `web/`:
  `pnpm add next-intl @tanstack/react-query zustand axios framer-motion lucide-react next-themes zod class-variance-authority clsx tailwind-merge tailwindcss-animate`.
  Then radix/shadcn peer libs will be added per-component in Phase 4. **Done check**: all packages appear in `web/package.json` dependencies.

- [x] T003 Install dev dependencies. Run in `web/`:
  `pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event jest-axe @types/jest-axe @playwright/test husky lint-staged @commitlint/cli @commitlint/config-conventional prettier prettier-plugin-tailwindcss eslint-plugin-jsx-a11y`.
  **Done check**: all packages appear in `web/package.json` devDependencies.

- [x] T004 Configure strict TypeScript in `web/tsconfig.json`: set `"strict": true`,
  `"noUncheckedIndexedAccess": true`, `"noImplicitOverride": true`, and confirm
  `"paths": { "@/*": ["./src/*"] }`. **Done check**: `cd web && pnpm exec tsc --noEmit` runs (0 errors on the fresh app).

- [x] T005 Add npm scripts to `web/package.json` `"scripts"`:
  `"dev": "next dev"`, `"build": "next build"`, `"start": "next start"`,
  `"lint": "next lint"`, `"typecheck": "tsc --noEmit"`,
  `"format": "prettier --write ."`, `"test:unit": "vitest run"`, `"test:watch": "vitest"`,
  `"test:a11y": "vitest run tests/a11y"`, `"test:e2e": "playwright test"`.
  **Done check**: `cd web && pnpm typecheck` works via the new script.

- [x] T006 [P] Create `web/.prettierrc` with: 2-space indent, single quotes, semicolons,
  `"plugins": ["prettier-plugin-tailwindcss"]`. Create `web/.prettierignore` (ignore
  `.next`, `node_modules`, `pnpm-lock.yaml`). **Done check**: `cd web && pnpm format` runs without error.

- [x] T007 [P] Create the full folder structure (empty folders with a `.gitkeep` where
  needed) exactly as in `plan.md` → "Source Code": `src/components/ui`, `src/components/layout`,
  `src/lib/api`, `src/lib/query`, `src/lib/i18n`, `src/lib/logger`, `src/lib/auth`,
  `src/lib/utils`, `src/stores`, `src/hooks`, `src/styles`, `src/config`, `src/messages`,
  `tests/unit`, `tests/a11y`, `tests/e2e`, `public`. **Done check**: all directories exist under `web/`.

**Checkpoint 1**: `cd web && pnpm dev` starts and the default Next.js page loads at
`http://localhost:3000`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The plumbing every user story plugs into: env parsing, i18n routing, the root
layout with providers, and placeholder navigation data.

**⚠️ No user story work may begin until this phase is complete.**

- [x] T008 Create `src/config/env.ts`: a Zod schema that parses `process.env` with these keys
  (see `data-model.md` → Environment Configuration): `NEXT_PUBLIC_API_BASE_URL` (string URL,
  default `"/api/v1"`), `NEXT_PUBLIC_DEFAULT_LOCALE` (`'ar' | 'en'`, default `'ar'`),
  `NEXT_PUBLIC_APP_ENV` (`'development' | 'staging' | 'production'`, default `'development'`).
  Export a typed `env` object; throw a clear error if parsing fails. **Done check**: importing `env` type-checks.

- [x] T009 [P] Create `web/.env.example` documenting all three `NEXT_PUBLIC_*` variables from
  T008 with example values and a one-line comment each. Add `.env.local` to `web/.gitignore`
  (create/confirm). **Done check**: `.env.example` lists all three keys; no real secrets committed.

- [x] T010 Configure next-intl routing. Create `src/lib/i18n/routing.ts` defining
  `locales = ['ar','en']`, `defaultLocale = 'ar'`, and `localePrefix = 'always'` using
  next-intl's `defineRouting`. Create `src/lib/i18n/navigation.ts` re-exporting
  `Link`, `redirect`, `usePathname`, `useRouter` from `createNavigation(routing)`.
  **Done check**: files type-check; `locales` includes `ar` first.

- [x] T011 Create `src/lib/i18n/request.ts` (next-intl `getRequestConfig`) that loads
  messages from `src/messages/${locale}.json`. Create `web/src/middleware.ts` using
  next-intl middleware with a matcher that excludes `/_next`, `/api`, and static files.
  Wire the plugin in `web/next.config.ts` via `createNextIntlPlugin('./src/lib/i18n/request.ts')`.
  **Done check**: visiting `/` redirects to `/ar`.

- [x] T012 [P] Create base message catalogs with a shared skeleton of keys. In
  `src/messages/ar.json` and `src/messages/en.json` add top-level namespaces:
  `common` (e.g. `appName`, `loading`, `retry`, `cancel`, `save`, `back`),
  `nav` (keys for each destination in T016: `dashboard`, `workouts`, `exercises`, `aiCoach`,
  `nutrition`, `analytics`, `challenges`, `profile`, `settings`),
  `errors` (`network`, `validation`, `session_expired`, `forbidden`, `not_found`,
  `rate_limit`, `server`, `unknown`, `empty_generic`),
  `a11y` (`toggleTheme`, `toggleLanguage`, `openMenu`, `closeMenu`).
  Arabic values in `ar.json`, English in `en.json`. **Done check**: both files are valid JSON with identical key structure.

- [x] T013 Load fonts in `src/app/[locale]/layout.tsx` (move the default app files into the
  `[locale]` segment). Use `next/font/google` for `Inter` (var `--font-sans`),
  `IBM_Plex_Sans_Arabic` (weights 400/500/600/700, var `--font-arabic`), and
  `Space_Grotesk` (var `--font-numeric`). Set `<html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>`
  and apply the font CSS variables to `<body>`. Call `setRequestLocale` and guard unknown
  locales with `notFound()`. **Done check**: `/ar` renders with `dir="rtl"`, `/en` with `dir="ltr"`.

- [x] T014 Create `src/lib/query/query-client.ts` exporting a factory that returns a
  `QueryClient` with defaults: `retry: (count, error) => error?.retryable === true && count < 3`,
  exponential backoff, `staleTime: 60_000`. Create `src/lib/query/provider.tsx`
  (`'use client'`) wrapping children in `QueryClientProvider`. **Done check**: file type-checks (ApiError type comes in T031; use a loose type now and tighten in Phase 6).

- [x] T015 Create `src/app/providers.tsx` (`'use client'`) composing: `next-themes`
  `ThemeProvider` (attribute `class`, `defaultTheme="system"`, `enableSystem`), the React
  Query provider from T014, and `NextIntlClientProvider`. Render it inside
  `src/app/[locale]/layout.tsx` wrapping `{children}`. **Done check**: app still renders at `/ar`; no hydration errors in console.

- [x] T016 [P] Create `src/config/navigation.ts` exporting `NAV_DESTINATIONS: NavigationDestination[]`
  (shape in `data-model.md`) with these placeholder entries, each using a `labelKey` from the
  `nav` namespace (T012) and a `lucide-react` icon: dashboard (`LayoutDashboard`, `/dashboard`,
  requiresAuth true), workouts (`Dumbbell`), exercises (`ListChecks`), aiCoach (`Sparkles`),
  nutrition (`Apple`), analytics (`LineChart`), challenges (`Trophy`), profile (`User`),
  settings (`Settings`). `href` values are locale-relative (the i18n `Link` adds the locale).
  **Done check**: array has 9 entries; type-checks against `NavigationDestination`.

**Checkpoint 2**: `pnpm dev` → `/` redirects to `/ar` (RTL) and `/en` works (LTR); providers
mount with no console errors; `pnpm typecheck && pnpm lint` pass.

---

## Phase 3: User Story 1 — Branded, Themeable Styling Foundation (Priority: P1) 🎯 MVP

**Goal**: Global design tokens applied; light/dark theming works and persists; typography
scale + numeric font in place. This is the MVP: a visibly on-brand, theme-switching app.

**Independent Test**: Launch app; colors/typography match `contracts/design-tokens.md`;
toggling theme swaps to the dark palette (not inversion) and persists across reload.

- [x] T017 [US1] Write all design tokens as CSS variables in `src/styles/globals.css`.
  Under `@layer base`, define `:root { … }` (light) and `.dark { … }` (dark) with EXACT values
  from `contracts/design-tokens.md`: colors (`--color-primary:#2563EB`, `--color-secondary:#06B6D4`,
  `--color-accent:#0EA5E9`, `--color-bg`, `--color-surface`, `--color-surface-2`, `--color-text`,
  `--color-text-secondary`, `--color-text-muted`, `--color-border`, `--color-success:#22C55E`,
  `--color-warning:#F59E0B`, `--color-danger:#EF4444`, `--color-info:#3B82F6`), radii
  (`--radius-sm:8px … --radius-pill:999px`), shadows (`--shadow-sm/md/lg`), and motion
  (`--duration-fast:150ms`, `--duration-normal:250ms`, `--duration-slow:350ms`,
  `--ease-default:ease-out`). Import this file in `src/app/[locale]/layout.tsx`.
  **Done check**: light and dark blocks both present with all listed variables.

- [x] T018 [US1] Map tokens into Tailwind in `web/tailwind.config.ts` (or the Tailwind v4
  `@theme` block in `globals.css` if v4). Wire `theme.extend.colors` to `var(--color-*)`
  (e.g. `primary: 'var(--color-primary)'`), `borderRadius` to `var(--radius-*)`, `boxShadow`
  to `var(--shadow-*)`, `fontFamily` (`sans: var(--font-sans)`, `arabic: var(--font-arabic)`,
  `numeric: var(--font-numeric)`), and `transitionTimingFunction.default: var(--ease-default)`.
  Enable `darkMode: 'class'`. Add the `tailwindcss-animate` plugin. Keep the default 4px
  spacing scale (already matches the design system). **Done check**: `bg-primary`, `text-muted`, `rounded-lg`, `shadow-md`, `font-numeric` compile.

- [x] T019 [US1] Set base body styles in `globals.css @layer base`: `body` uses `bg-bg`
  `text-text` `font-sans` `antialiased`; headings inherit 120% line-height, body 150% (per
  `contracts/design-tokens.md` typography). Add a `.font-numeric` utility usage note. Add a
  global `*:focus-visible` ring using `--color-primary` for accessible focus.
  **Done check**: default page uses the token background/text colors in both themes.

- [x] T020 [US1] Create `src/stores/theme-store.ts` (Zustand) ONLY if extra theme state is
  needed beyond `next-themes`; otherwise create `src/hooks/use-theme.ts` re-exporting
  `useTheme` from `next-themes` with a typed `mode: 'system'|'light'|'dark'`. (Prefer the
  hook; do not duplicate `next-themes` persistence.) **Done check**: hook returns current theme and a setter.

- [x] T021 [US1] Add a pre-hydration no-flash guard: confirm `next-themes` is configured with
  `attribute="class"` and add `suppressHydrationWarning` to the `<html>` tag in
  `src/app/[locale]/layout.tsx`. **Done check**: switching OS theme with no saved choice shows correct theme on first paint (no flash).

- [x] T022 [US1] Create a temporary token-proof block on `src/app/[locale]/page.tsx`: render a
  few elements using `bg-surface`, `text-text`, `bg-primary text-white`, a `font-numeric`
  number, and each radius/shadow. (This is replaced by the shell in US3; keep it minimal.)
  **Done check**: manual — all tokens visibly render; toggling theme (via a temporary button calling the T020 hook) swaps palette within ≤350ms and persists on reload.

**Checkpoint 3 (MVP)**: App renders on-brand in light + dark, theme persists, numeric font
works, zero hardcoded colors. `pnpm typecheck && pnpm lint` pass.

---

## Phase 4: User Story 2 — Reusable UI Component Library (Priority: P1)

**Goal**: The full set of reusable, accessible, state-complete primitives from
`contracts/component-library.md`, verified in a dev-only showcase.

**Independent Test**: Open `/[locale]/_showcase`; every component shows default/hover/focus/
disabled/loading/error states, is keyboard operable, mirrors in RTL, honors both themes.

**Depends on**: US1 tokens (Phase 3).

- [x] T023 [US2] Create `src/lib/utils/cn.ts` exporting `cn(...inputs)` using `clsx` +
  `tailwind-merge`. **Done check**: `cn('p-2', condition && 'p-4')` merges correctly.

- [x] T024 [US2] Initialize shadcn/ui: run in `web/`: `pnpm dlx shadcn@latest init` and accept
  defaults that match this project (TypeScript, `src/` dir, `@/` alias, CSS variables = yes,
  base color neutral). Ensure `components.json` points component dir to `src/components/ui`.
  **Done check**: `components.json` exists and references `src/components/ui`.

- [x] T025 [P] [US2] Add base primitives via shadcn where available, then re-skin to tokens.
  Run: `pnpm dlx shadcn@latest add button card input dialog drawer tabs badge avatar tooltip progress skeleton sonner`.
  (`sonner` provides Toast.) **Done check**: files appear under `src/components/ui/`.

- [x] T026 [US2] Re-skin **Button** in `src/components/ui/button.tsx` to the contract: variants
  `primary` (bg-primary, text-white, `rounded-md` (12px), `h-12`, `px-6`, `shadow-sm`, hover
  slightly darker + `hover:scale-[1.01]`, `transition` 250ms ease-default), `secondary`
  (bg-surface, border border-border text-primary), `ghost` (transparent), `danger`
  (bg-danger text-white), `icon` (40×40 circle). Add `loading` prop that shows an inline
  spinner/`Skeleton` and disables the button; `leftIcon`/`rightIcon` props (lucide, 20px).
  Ensure `focus-visible` ring and `min-h-11 min-w-11` where used as touch target.
  **Done check**: all 5 variants + loading + disabled render in both themes/directions.

- [x] T027 [P] [US2] Re-skin **Card** in `src/components/ui/card.tsx`: `bg-surface`
  (dark: card surface), `rounded-lg` (16px), `p-6` (24px), `shadow-sm`, optional
  `interactive` prop adds subtle hover lift (`hover:shadow-md transition`). No nested-card
  styling. **Done check**: renders per contract in both themes.

- [x] T028 [P] [US2] Re-skin **Input** in `src/components/ui/input.tsx`: `h-12`, `rounded-md`,
  `border border-border`, `px-4`, `bg-surface text-text`, placeholder `text-muted`. Add a
  wrapper `Field` (in same file or `src/components/ui/field.tsx`) that renders a **label above**
  the input (never placeholder-as-label), plus `error` (text-danger + `aria-invalid`) and
  `success` states, and `leftIcon` slot using logical positioning (`ps-10` + `start-3`).
  **Done check**: label sits above; error state sets `aria-invalid` and shows token-danger text.

- [x] T029 [P] [US2] Verify/adjust **Dialog** and **Modal**: `src/components/ui/dialog.tsx`
  radius 20px (`rounded-[20px]` via token if added, else `--radius` xl), `p-6`, overlay
  `bg-black/50 backdrop-blur-sm`, focus trap + Esc close (Radix default), returns focus on
  close. Create `src/components/ui/modal.tsx` as a thin confirmation wrapper over Dialog
  (title, description, confirm/cancel buttons using i18n keys). **Done check**: keyboard open/close + focus return work.

- [x] T030 [P] [US2] Verify **Drawer**, **Tabs**, **Badge**, **Avatar**, **Tooltip**,
  **Progress**, **Skeleton**, **Toast(sonner)** are re-skinned to tokens and RTL-safe
  (logical properties; Drawer `side` uses `start`/`end`). Badge variants: `ai`, `new`, `pro`,
  `premium`, `completed`. Avatar sizes 32/40/48/64/96 with initials fallback + optional online
  dot. Progress supports linear + circular + indeterminate. Mount `<Toaster />` (sonner) in
  `src/app/providers.tsx`, positioned top-right (top on mobile). **Done check**: each renders per `contracts/component-library.md`.

- [x] T031 [US2] Create `src/hooks/use-toast.ts` wrapping sonner's `toast` with a typed API
  `notify({ type, messageKey, values?, durationMs? })` that resolves `messageKey` via
  next-intl and maps `type` → sonner variant + token color + lucide icon. Default duration
  3000ms. **Done check**: calling `notify` shows a translated toast of the right type.

- [x] T032 [US2] Build the dev-only showcase at `src/app/[locale]/_showcase/page.tsx`:
  render every component in ALL applicable states, both a light and dark preview area, and note
  that it must be checked in `/ar` and `/en`. Exclude from production nav (do not add to
  `NAV_DESTINATIONS`). **Done check**: visiting `/ar/_showcase` and `/en/_showcase` shows the full catalog with no console errors.

**Checkpoint 4**: All components render correctly in both themes and both directions in the
showcase; keyboard focus visible; `pnpm typecheck && pnpm lint` pass.

---

## Phase 5: User Story 3 — Bilingual, Responsive Application Shell (Priority: P2)

**Goal**: Header + sidebar (desktop, collapsible) + mobile nav (bottom/drawer) + footer,
fully bilingual (ar/en), RTL-mirrored, responsive, with working theme + language switchers.

**Independent Test**: Load shell at mobile/tablet/desktop in ar and en; nav adapts, layout
mirrors in Arabic, switchers work + persist, any destination reachable in ≤3 interactions.

**Depends on**: US2 components, T016 navigation, T012 messages.

- [x] T033 [US3] Create `src/components/layout/language-switcher.tsx` (`'use client'`): a
  control that toggles locale by navigating with the i18n `useRouter`/`usePathname` (from
  T010) to the same path under the other locale; persists choice to `localStorage`
  (`coachak.locale`). Use `a11y.toggleLanguage` label. **Done check**: switching updates URL, dir, fonts, copy; persists on reload.

- [x] T034 [US3] Create `src/components/layout/theme-switcher.tsx` (`'use client'`): uses the
  T020 hook to cycle/select system/light/dark; icon-only Button (`icon` variant, lucide
  `Sun`/`Moon`/`Monitor`); `a11y.toggleTheme` label. **Done check**: toggles theme ≤350ms, persists.

- [x] T035 [US3] Create `src/components/layout/sidebar.tsx`: desktop sidebar width 280px,
  collapsible to 80px (local UI state via a small Zustand store `src/stores/ui-store.ts` with
  `sidebarCollapsed`), renders `NAV_DESTINATIONS` with lucide icon (24px) + i18n label, active
  item highlighted (compare current pathname via i18n `usePathname`). Use logical properties.
  Hidden below the tablet breakpoint. **Done check**: active highlight correct; collapse works; mirrors in RTL.

- [x] T036 [US3] Create `src/components/layout/header.tsx`: sticky top bar with app name/logo
  (i18n `common.appName`), a search slot (placeholder input), a notifications icon button
  (placeholder), the theme switcher (T034), the language switcher (T033), and a profile avatar
  (placeholder). Fully keyboard navigable; logical properties. **Done check**: renders in both dirs; all controls tabbable.

- [x] T037 [US3] Create `src/components/layout/mobile-nav.tsx`: bottom navigation with the
  first 5 `NAV_DESTINATIONS` (Dashboard, Workouts, AI Coach, Analytics, Profile per design
  system §Mobile) shown below the tablet breakpoint; icons 24px + label; active highlight;
  targets ≥44×44px. Provide a drawer (T030 Drawer) for the full nav list. **Done check**: shows on mobile widths, hidden on desktop; no destination lost.

- [x] T038 [US3] Create `src/components/layout/footer.tsx`: minimal, token-styled, i18n text,
  logical properties, RTL-safe. **Done check**: renders in both dirs.

- [x] T039 [US3] Create the protected shell layout `src/app/[locale]/(app)/layout.tsx`
  composing Header + Sidebar (desktop) + MobileNav (mobile) + Footer around `{children}` using
  a responsive grid with the container max-widths from `contracts/design-tokens.md`
  (content 1280px) and container padding (24/20/16). Add `src/app/[locale]/(public)/layout.tsx`
  as a simple centered layout for public pages. **Done check**: `(app)` pages show the shell; `(public)` pages show the centered layout.

- [x] T040 [US3] Create the placeholder destination `src/app/[locale]/(app)/dashboard/page.tsx`
  with an i18n title and an empty-state card (instructive text + a primary action button) — no
  real data. Set `/dashboard` as the post-entry landing. **Done check**: `/ar/dashboard` shows the shell + instructive empty state.

- [x] T041 [US3] Add route-level UX files under `src/app/[locale]/`: `loading.tsx` (skeleton
  layout using the Skeleton component), `error.tsx` (`'use client'`, friendly message via
  `errors.unknown` + a retry button that calls `reset()`), and `not-found.tsx` (friendly, with
  a link back to `/dashboard`). **Done check**: forcing an error shows the friendly boundary, not a stack trace.

- [x] T042 [US3] Replace the temporary token-proof content from T022 in
  `src/app/[locale]/page.tsx`: redirect `/[locale]` to `/[locale]/dashboard` (or render a
  minimal public landing placeholder in `(public)`). **Done check**: visiting `/ar` lands on a real shell screen, no leftover demo block.

**Checkpoint 5**: Shell works in ar (RTL) + en (LTR) across mobile/tablet/desktop; switchers
persist; nav adapts; ≤3-interaction reachability holds; `pnpm typecheck && pnpm lint` pass.

---

## Phase 6: User Story 4 — Resilient Application Infrastructure (Priority: P2)

**Goal**: Typed API client with normalized errors + refresh/route-guard skeleton, structured
logger, notifications already wired (T031), standardized skeleton loading, and a demoable
success/error/loading flow. Implements `contracts/api-client.md` and `data-model.md`.

**Independent Test**: Sample request shows skeleton→data; forced failure shows a friendly,
actionable message + toast (never raw error); protected route redirects an unauthenticated
visitor; failures are logged.

- [x] T043 [US4] Create `src/lib/logger/logger.ts`: a structured logger with methods
  `debug/info/warn/error(event: string, context?: Record<string, unknown>)` that emits JSON;
  verbosity gated by `env.NEXT_PUBLIC_APP_ENV` (quieter in production). No PII in logs.
  **Done check**: `logger.error('x', {a:1})` prints structured output.

- [x] T044 [US4] Create `src/lib/api/types.ts`: define `ApiEnvelope<T>` and the `ApiError`
  type EXACTLY as in `contracts/api-client.md` / `data-model.md` (fields `status`, `code`,
  `messageKey`, `details?`, `retryable`). **Done check**: types compile and are exported.

- [x] T045 [US4] Create `src/lib/api/errors.ts`: `toApiError(unknown): ApiError` implementing
  the exact status→code→messageKey→retryable mapping table in `contracts/api-client.md`
  (NETWORK/VALIDATION/UNAUTHORIZED/FORBIDDEN/NOT_FOUND/RATE_LIMIT/SERVER/UNKNOWN). Log each via
  T043. **Done check**: unit-testable pure function; a 500 maps to `{code:'SERVER', retryable:true, messageKey:'errors.server'}`.

- [x] T046 [US4] Create `src/lib/api/client.ts`: a single Axios instance with `baseURL =
  env.NEXT_PUBLIC_API_BASE_URL`, 15s timeout. Request interceptor adds `Accept-Language`
  (current locale), an auth header placeholder, and a request id. Response interceptor unwraps
  `ApiEnvelope` to `data` and, on error, rejects with `toApiError(...)` (T045).
  **Done check**: importing `apiClient` type-checks; interceptors registered.

- [x] T047 [US4] Create `src/stores/session-store.ts` (Zustand): `SessionPlaceholder` state
  (`status: 'authenticated'|'unauthenticated'|'unknown'`, `redirectTo`). Default resolves to
  `'unauthenticated'` this milestone (no tokens). **Done check**: store readable/writable.

- [x] T048 [US4] Add the refresh/route-guard skeleton. In `src/lib/api/client.ts` response
  interceptor: on `401`, attempt `POST /auth/refresh` **once** (stubbed no-op returning
  failure this milestone) → on failure set session `unauthenticated` and reject with
  `UNAUTHORIZED`. Create `src/lib/auth/route-guard.tsx` (server or client) used by
  `(app)/layout.tsx`: if a destination `requiresAuth` and session is not authenticated,
  `redirect` to the public entry (`/[locale]` public landing). **Done check**: visiting `/ar/dashboard` while unauthenticated redirects to the public entry.

- [x] T049 [US4] Tighten the React Query client (T014) to use the real `ApiError` type for
  `retry` (`error.retryable`). Create `src/hooks/use-api-demo.ts` + a demo query that hits a
  mock endpoint (e.g. a local `src/app/api/ping/route.ts` returning `{success:true,data:{ok:true}}`)
  so the loading/success path is demonstrable. **Done check**: demo query shows loading then data.

- [x] T050 [US4] Create a reusable `src/components/ui/query-boundary.tsx` (or hook) that
  standardizes: `isLoading` → Skeleton, `isError` → friendly message (map `error.messageKey`
  via i18n) + retry button + `notify` toast, empty data → instructive empty state
  (`errors.empty_generic`). Use it on the dashboard demo. **Done check**: forcing the mock endpoint to 500 shows the friendly error + toast + retry, never a raw error.

- [x] T051 [US4] Add `prefers-reduced-motion` handling: create `src/hooks/use-reduced-motion.ts`
  (or use Framer Motion's `useReducedMotion`) and a shared motion-presets file
  `src/lib/utils/motion.ts` (fade/slide/scale presets, durations 150–350ms, ease-out) that
  disables non-essential motion when reduced motion is preferred. **Done check**: with OS reduced-motion on, shell/nav transitions are minimized.

**Checkpoint 6**: Loading shows skeletons; failures show friendly localized messages + toast;
protected route redirects; errors are logged; reduced motion respected. `pnpm typecheck && pnpm lint` pass.

---

## Phase 7: User Story 5 — Developer Experience & Quality Gates (Priority: P3)

**Goal**: Enforce lint/format/type/commit locally and via CI; add the test harness and
representative tests; document setup.

**Independent Test**: A lint error / bad format / non-conventional commit is blocked locally;
a PR runs build+lint+typecheck+test in CI and blocks on failure; fresh clone runs in <15 min.

- [x] T052 [US5] Finalize ESLint config `web/eslint.config.mjs`: extend Next.js core-web-vitals
  + TypeScript, add `eslint-plugin-jsx-a11y` recommended. Add a rule/override discouraging raw
  hex colors in `.tsx` (e.g. a `no-restricted-syntax` or comment-documented convention) and a
  note to route strings through i18n. Do not break the build on the existing code.
  **Done check**: `pnpm lint` passes on the current codebase.

- [x] T053 [P] [US5] Create `web/vitest.config.ts` (jsdom environment, React plugin, setup
  file `tests/setup.ts` importing `@testing-library/jest-dom` and `jest-axe/extend-expect`,
  `@/` alias resolution). **Done check**: `pnpm test:unit` runs (0 tests OK).

- [x] T054 [P] [US5] Write representative unit tests in `tests/unit/`:
  `button.test.tsx` (renders variants, disabled disables, loading shows loader),
  `input.test.tsx` (label rendered above, error sets `aria-invalid`),
  `errors.test.ts` (T045 mapping: 500→SERVER retryable, network→NETWORK, 401→UNAUTHORIZED).
  **Done check**: `pnpm test:unit` passes.

- [x] T055 [P] [US5] Write an accessibility test `tests/a11y/showcase.test.tsx` rendering key
  components and asserting `expect(await axe(container)).toHaveNoViolations()`.
  **Done check**: `pnpm test:a11y` passes with 0 violations.

- [ ] T056 [P] [US5] Create `web/playwright.config.ts` (baseURL `http://localhost:3000`,
  webServer `pnpm dev`, projects for chromium) and `tests/e2e/shell.spec.ts` smoke tests:
  (a) `/` redirects to `/ar` with `dir=rtl`; (b) language switch to en sets `dir=ltr` and
  changes copy; (c) theme toggle adds/removes `.dark` and persists after reload.
  **Done check**: `pnpm exec playwright install --with-deps chromium` then `pnpm test:e2e` passes.

- [ ] T057 [US5] Initialize Husky at repo root: run `pnpm dlx husky init` (or `npx husky init`)
  from repo root; ensure hooks run against `web/`. **Done check**: `.husky/` directory exists with a `pre-commit` file.

- [ ] T058 [US5] Configure lint-staged in `web/package.json` (or `web/.lintstagedrc`):
  run `eslint --fix` + `prettier --write` on staged `*.{ts,tsx}`. Set `.husky/pre-commit` to
  run `cd web && pnpm exec lint-staged` and `cd web && pnpm typecheck`.
  **Done check**: committing a file with a lint error is blocked until fixed.

- [ ] T059 [US5] Add commitlint: create `commitlint.config.cjs` (extends
  `@commitlint/config-conventional`) and `.husky/commit-msg` running
  `cd web && pnpm exec commitlint --edit "$1"` (adjust path if config is at repo root).
  **Done check**: `git commit -m "bad message"` is rejected; `git commit -m "feat: x"` is accepted.

- [x] T060 [US5] Create CI workflow `.github/workflows/ci.yml` (repo root) triggered on PR +
  push to main: checkout, setup Node 20 + pnpm, `pnpm install --frozen-lockfile` in `web/`,
  then run `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test:unit`, `pnpm test:a11y`.
  (Playwright optional as a separate job.) Fail the job on any step failure.
  **Done check**: workflow YAML is valid; steps cover build+lint+typecheck+test.

- [x] T061 [US5] Write `web/README.md`: prerequisites (Node 20, pnpm), setup
  (`cp .env.example .env.local`, `pnpm install`, `pnpm dev`), scripts table, and links to the
  spec/plan/design-system/constitution. Steps must be sufficient for a <15-min cold start
  (SC-008). **Done check**: following the README from a fresh clone yields a running app.

**Checkpoint 7**: Local hooks block bad commits; CI runs the full gate; tests pass;
README enables a cold start. `pnpm typecheck && pnpm lint && pnpm build` pass.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Enforce the Definition of Done across everything delivered.

- [x] T062 [P] Design-token audit: grep the codebase for raw hex colors (`#`) and suspicious
  raw pixel values in `.tsx`; replace any with tokens. **Done check**: 0 hardcoded colors in components (SC-007).

- [x] T063 [P] i18n audit: grep components for hardcoded visible strings; move any to
  `ar.json`/`en.json` and reference via `useTranslations`. **Done check**: 0 hardcoded user-facing strings (SC-006).

- [x] T064 [P] Accessibility pass on the shell: keyboard-only walkthrough of header, sidebar,
  mobile nav, dialogs; confirm visible focus, logical focus order per direction, ARIA labels,
  and ≥44×44px targets. **Done check**: `pnpm test:a11y` green + manual keyboard pass (SC-003, SC-010).

- [x] T065 [P] Responsive + RTL pass: verify shell and showcase at 360px, 768px, 1024px,
  1280px, 1536px in both ar and en; no overflow, nav adapts, content max-widths respected.
  **Done check**: matches SC-002/SC-005 across breakpoints.

- [x] T066 Performance check: `pnpm build` then confirm the shell is interactive < 2s on a
  standard connection (Lighthouse or manual); lazy-load heavy/optional pieces. **Done check**: SC-001 met; accessibility score ≥95 (SC-003).

- [x] T067 Run the full `quickstart.md` validation (all 5 scenarios) and fix any gaps.
  **Done check**: every quickstart scenario passes.

- [x] T068 Final Definition-of-Done review against the constitution + design system §29/§30:
  responsive, RTL, dark mode, accessible, loading/empty/error states, tokens, reusable
  components only. **Done check**: DoD checklist fully satisfied for all delivered surfaces.

---

## Dependencies & Execution Order

### Phase order

- **Phase 1 (Setup)** → **Phase 2 (Foundational)** must finish before any user story.
- **Phase 3 (US1)** is the MVP and should be built first among stories (tokens block US2/US3).
- **Phase 4 (US2)** depends on US1 tokens.
- **Phase 5 (US3)** depends on US2 components + Foundational i18n/nav.
- **Phase 6 (US4)** depends on Foundational (providers) + US2 (Skeleton/Toast for boundaries);
  can be built in parallel with US3 by a second developer after US2.
- **Phase 7 (US5)** can start once there is code to test (after US2); CI/hooks finalize last.
- **Phase 8 (Polish)** last.

### Story dependency summary

- US1 (P1): after Foundational. No dependency on other stories. **MVP.**
- US2 (P1): after US1 (tokens).
- US3 (P2): after US2 + Foundational i18n/nav.
- US4 (P2): after Foundational; uses US2 primitives; independent of US3.
- US5 (P3): after US2 (needs code/components to test); CI/hooks finalize the milestone.

### Within a story

- Utilities/config before components; components before layouts/pages; core before integration.
- Run the phase Checkpoint before advancing.

---

## Parallel Execution Examples

```text
# Phase 1 setup (after T001+T002): independent config files
T006 (.prettierrc)  |  T007 (folder structure)

# Phase 4 components (after T024+T025): each component file is independent
T027 (Card) | T028 (Input) | T029 (Dialog) | T030 (misc primitives)

# Phase 7 tests (after harness T053): independent test files
T054 (unit) | T055 (a11y) | T056 (e2e)

# Phase 8 audits: independent read-only passes
T062 (tokens) | T063 (i18n) | T064 (a11y) | T065 (responsive/RTL)
```

---

## Implementation Strategy

### MVP first

1. Phase 1 (Setup) → Phase 2 (Foundational) → Phase 3 (US1).
2. **STOP and validate**: on-brand app renders, theme switches + persists (Checkpoint 3).
3. This is a demoable MVP: a branded, themeable shell foundation.

### Incremental delivery

1. Add US2 (components) → validate in showcase.
2. Add US3 (shell) → validate bilingual/RTL/responsive.
3. Add US4 (infrastructure) → validate loading/error/guard.
4. Add US5 (DX/CI) → validate gates.
5. Polish (Phase 8) → validate full Definition of Done + quickstart.

### Suggested MVP scope

**Phases 1–3 (Setup + Foundational + US1)** — the smallest branded, themeable, running slice.

---

## Notes

- `[P]` = different file, no unfinished dependency → safe to parallelize.
- `[USx]` maps each task to its user story for traceability.
- Run `cd web && pnpm typecheck && pnpm lint` after every task; run the phase Checkpoint
  before moving on.
- Do NOT implement auth, AI, or feature logic — infrastructure only (see constitution).
- Token values, the API error mapping, and component specs are copied verbatim from
  `contracts/` — always defer to those files when in doubt.
