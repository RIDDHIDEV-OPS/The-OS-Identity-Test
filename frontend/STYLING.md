# Styling Guide

## Status and scope

This document defines the target visual direction and styling conventions for the multi-app ecosystem. It is a design and architecture guide, not a description of the current implementation.

The target direction is **Paper & Vermilion**: a warm, tactile editorial style inspired by printed broadsheets and high-end monographs. Avoid defaulting to dark mode, cold blue or purple palettes, and high-tech gradients.

The apps are expected to use UnoCSS for utility generation. This does not require every app to use the same framework or component implementation.

## Design tokens

Use the shared semantic tokens as the source of truth. Apps should consume the tokens rather than repeat palette values in component styles.

| Token | Value | Purpose |
|---|---|---|
| `--background` | `#faf6ee` | Warm paper canvas |
| `--foreground` | `#1a1612` | Primary carbon ink |
| `--primary` | `#d6421d` | Vermilion primary accent |
| `--primary-deep` | `#b8341a` | Deeper brick vermilion |
| `--card` | `#f2ebdd` | Card surface |
| `--secondary` | `#e3d8c3` | Tanned parchment surface |
| `--muted` | `#ece4d4` | Muted surface |
| `--muted-foreground` | `#5e554a` | Captions, metadata, secondary labels |
| `--accent` | `#f3dccf` | Soft peach/vermilion tint |
| `--destructive` | `#b42318` | Alert and failed states |
| `--destructive-foreground` | `#faf6ee` | Text on destructive surfaces |
| `--border` | `rgb(26 22 18 / 12%)` | Fine, translucent ink borders |
| `--input` | `rgb(26 22 18 / 16%)` | Input borders |

These token names are the recommended shared vocabulary. A shared package should provide their values in a framework-independent format so each app can expose them through CSS custom properties or its styling adapter.

### Availability heatmap

Use a five-tier ramp, progressively blending warm paper into vermilion:

| Level | Availability | Color |
|---|---:|---|
| 0 | 0 hours | `var(--muted)` |
| 1 | 1–2 hours | `color-mix(in oklab, #faf6ee 75%, #d6421d)` |
| 2 | 3–4 hours | `color-mix(in oklab, #faf6ee 50%, #d6421d)` |
| 3 | 5–6 hours | `color-mix(in oklab, #faf6ee 25%, #d6421d)` |
| 4 | 7–8+ hours | `var(--primary)` |

## Typography

| Token | Font stack | Weights / styles | Use |
|---|---|---|---|
| `--font-sans` | `Geist, ui-sans-serif, system-ui, sans-serif` | 300, 400, 500, 600 | Body copy, navigation, buttons, cards, dialogs |
| `--font-display` | `Instrument Serif, Georgia, serif` | Regular, italic | Hero titles, editorial quotes, large section headlines |
| `--font-mono` | `Geist Mono, ui-monospace, monospace` | 400, 500 | Eyebrows, badge pills, code, timestamps, metrics |

Load Geist, Instrument Serif, and Geist Mono through the app's chosen font-loading mechanism. Keep font declarations and fallback stacks consistent across apps.

## Radius and elevation

The base radius is `--radius: 0.75rem` (12px).

| Token | Value |
|---|---:|
| `--radius-sm` | 8px |
| `--radius-md` | 10px |
| `--radius-lg` | 12px |
| `--radius-xl` | 16px |
| `--radius-2xl` | 20px |

Use these shared shadows for the matching treatments:

- Profile shadow: `0 6px 20px color-mix(in oklab, #1a1612 7%, transparent)`
- Hover glow: `0 18px 40px -18px color-mix(in oklab, #d6421d 35%, transparent)`

## UnoCSS conventions

- Use UnoCSS for utility classes and shared shortcuts; keep the design tokens framework-independent.
- Define common tokens and shortcuts once in a shared UnoCSS preset/configuration and consume that in each compatible app.
- Prefer semantic shortcuts for repeated patterns over long, repeated utility strings.
- Keep complex or distinctive visual treatments in a shared stylesheet or reusable component when that is clearer than utilities.
- Avoid constructing utility class names dynamically from partial strings. Use complete class names or explicitly safelist generated classes.
- Apps using different build tools or frameworks may need their own UnoCSS integration; the shared design vocabulary should not depend on a single app's setup.

## Shared visual treatments

These names describe intended reusable treatments. They are design conventions, not a claim that the utilities or classes already exist.

| Treatment | Guidance |
|---|---|
| `grid-bg` | Subtle 64px × 64px grid using `rgb(26 22 18 / 5%)`, fading with a radial mask |
| `eyebrow` | Uppercase mono label, `0.72rem`, `0.18em` tracking, primary vermilion |
| `glass` | Frosted-paper surface: `linear-gradient(180deg, #f6f0e4, #f2ebdd)`, 1px border, `backdrop-filter: blur(14px)` |
| `text-gradient` | 100° gradient from ink `#1a1612` around 30%, through vermilion `#d6421d` around 70%, to brick `#b8341a` |
| `cta-panel` | Card surface `#f2ebdd` with layered radial gradients for subtle ambient illumination |
| `project-notch` | Corner-cut card treatment made with radial-gradient `::before` and `::after` pseudo-elements |
| `exec-photo-card` | Portrait card with a 0.6 aspect ratio, smooth shadow lift, and vermilion halo on hover or focus |
| `wall-drawer`, `event-drawer` | Full-height right drawers transitioning from `translateX(100%)` to `0`, over a blurred ink backdrop using `color-mix(in oklab, #1a1612 45%, transparent)` |

## Interaction and accessibility

- Keep keyboard focus clearly visible; do not remove browser focus indicators without providing a clear replacement.
- Include hover, focus, disabled, loading, and error states when designing interactive controls.
- Pair destructive/error colors with readable text and a non-color cue such as an icon or message.
- Respect reduced-motion preferences for drawer transitions and other non-essential animation.
- Check text and control contrast against the warm paper surfaces.

## Theme policy

The target design is a light paper theme. Do not automatically switch this palette to a dark theme based on the operating system preference. If a future product requires a dark theme, define and review it as a deliberate extension of the shared design system.

## Current implementation note

UnoCSS is installed and configured in the current Vite frontend with the Wind v3-compatible preset. Its preflight reset is disabled to preserve existing page styles while utility classes are introduced incrementally. The public landing page and default login page use the Paper & Vermilion palette; other authentication pages have not yet been migrated. Coordinated sign-out is shown as in development. Shared-package decisions for the wider app ecosystem remain future work.
