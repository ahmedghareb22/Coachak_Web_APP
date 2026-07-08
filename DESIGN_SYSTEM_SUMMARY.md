# Coachak Plus - Design System Summary

> **Purpose:** A concise summary of the Coachak Design System (`COACHAK_DESIGN_SYSTEM.md`) intended for AI coding assistants and developers to quickly reference during build steps.

## 1. Brand & Core Philosophy
- **Identity:** Coachak Plus - "Your AI Fitness Coach."
- **Style:** Minimal, Clean, Modern, Professional, Calm, Arabic First.
- **Philosophy:** Less Is More. Meaningful Motion. Content First. Data Driven. Human Centered. AI Assisted (NOT AI Looking).
- **UX Goal:** Maximum 3 taps/clicks for major features. Never blame the user. Provide helpful empty states. 

## 2. Color System
| Role | Color | Light Mode | Dark Mode |
| :--- | :--- | :--- | :--- |
| **Primary (Actions, Links)** | Blue | `#2563EB` | `#2563EB` |
| **Secondary (AI Elements)** | Cyan | `#06B6D4` | `#06B6D4` |
| **Accent (Charts)** | Sky | `#0EA5E9` | `#0EA5E9` |
| **Success / Warning / Danger** | Green/Orange/Red | `#22C55E` / `#F59E0B` / `#EF4444` | Same |
| **Background** | Light / Dark | `#F8FAFC` | `#020617` |
| **Surface / Card** | White / Dark Blue | `#FFFFFF` (Surface) | `#0F172A` (Surface) / `#1E293B` (Card) |
| **Text Primary** | Dark / Light | `#0F172A` | `#F8FAFC` |
| **Text Secondary / Muted** | Gray | `#475569` / `#94A3B8` | `#334155` (Border) |
- **AI Gradient:** Only used for AI Coach (Start: `#2563EB` → End: `#06B6D4`). Do not use elsewhere.

## 3. Typography
- **Primary Font:** Inter (Fallback: System UI)
- **Arabic Font:** IBM Plex Sans Arabic (Fallback: Cairo)
- **Numeric Font:** Space Grotesk (Calories, Weight, Analytics, Charts)
- **Headings (120% Line Height):** Display `48px`, H1 `40px`, H2 `32px`, H3 `28px`, H4 `24px`, H5 `20px`, H6 `18px`.
- **Body (150% Line Height):** Large `18px`, Default `16px`, Small `14px`, Caption `12px`.
- **Weights:** Regular `400`, Medium `500`, SemiBold `600`, Bold `700`.

## 4. Spacing & Layout
- **Base Unit:** 4px
- **Spacing Scale:** `4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `48`, `64`, `80`, `96`, `128`. (Never invent custom spacing)
- **Max Widths:** Desktop `1440px`, Content `1280px`, Reading `720px`.
- **Grid:** Desktop `12 Col`, Tablet `8 Col`, Mobile `4 Col`.
- **Breakpoints:** Mobile `0-767px`, Tablet `768-1023px`, Laptop `1024-1279px`, Desktop `1280-1535px`.

## 5. Design Tokens (Radii, Shadows, Motion)
- **Border Radius:** Small `8px`, Medium `12px`, Large `16px`, XL `24px`, Pill `999px`.
- **Shadows (Soft/Natural):** Small `0 1px 2px rgba(0,0,0,.06)`, Medium `0 6px 20px rgba(0,0,0,.08)`.
- **Animation Speed:** Fast `150ms`, Normal `250ms`, Slow `350ms`. Curve: `ease-out`.
- **Allowed Animations:** Fade, Slide, Scale, Progress. (Avoid: Bounce, Flash, Spin).

## 6. Component Guidelines
- **Buttons:** 
  - Primary: Blue background, White text, 12px radius, 48px height, 16px 24px padding.
  - Secondary: White bg, Blue border/text.
- **Inputs:** 48px height, 12px radius, 1px gray border, 16px padding. Labels *always* above the input.
- **Cards:** White surface, soft shadow, rounded corners, large padding. *Cards are the foundation of the app.*
- **Icons:** Lucide Icons (Outline only, 20px default, 24px nav, 16px inline).

## 7. Definition of Done (UI Requirements)
Every UI implementation must satisfy the following checklist:
- [ ] Responsive & mobile-first.
- [ ] Accessible (Keyboard Nav, WCAG AA Contrast, ARIA labels, 44x44 Touch targets).
- [ ] RTL and Dark Mode supported.
- [ ] Empty States and Error States included.
- [ ] Loading States use Skeleton loaders (avoid spinners when possible).
- [ ] Uses designated design tokens (colors, typography, spacing).
