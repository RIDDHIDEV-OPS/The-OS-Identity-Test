# CSS & Layout Specification — Login Page (`/login`)

## 1. Source Files & Route
- **Route:** `/login` (defined in `frontend/src/App.tsx`)
- **Component:** `frontend/src/pages/LoginPage.tsx` (`LoginPage`)
- **Page Stylesheet:** `frontend/src/pages/LoginPage.css`
- **Global / Font Setup:**
  - `frontend/index.html` (loads Google Fonts: `Geist` 300/400/500/600, `Geist Mono` 400/500, `Instrument Serif` regular/italic)
  - `frontend/src/index.css` (base `:root` and `#root` rules; overridden by `#root:has(.identity-login-page)` in `LoginPage.css`)
- **UnoCSS:** `virtual:uno.css` is imported in `frontend/src/main.tsx` (`preflight: false`), though `LoginPage.tsx` uses custom semantic `.identity-*` classes from `LoginPage.css` rather than UnoCSS utility classes.

---

## 2. Design Tokens & Color Palette (Paper & Vermilion)

Scoped locally on `.identity-login-page` (`color-scheme: light`):

| CSS Variable | Value | Usage |
|---|---|---|
| `--background` | `#faf6ee` | Warm paper page canvas, brand mark text, submit button text, focus input background |
| `--foreground` | `#1a1612` | Primary ink text (headings, labels, footer link, input text) |
| `--primary` | `#d6421d` | Vermilion primary accent (brand mark fill, eyebrow text, `<em>` headline, status dot, submit button, focus ring) |
| `--primary-deep` | `#b8341a` | Deeper brick vermilion (links, submit hover background, footer link hover) |
| `--card` | `#f2ebdd` | Card surface (used in gradient bottom stop) |
| `--secondary` | `#e3d8c3` | Defined token |
| `--muted` | `#ece4d4` | Defined token |
| `--muted-foreground` | `#5e554a` | Secondary copy, descriptions, subtitles, `IDENTITY` sub-label, dividers, footer text |
| `--accent` | `#f3dccf` | Soft peach halo around `.identity-login-note` dot, switch-account notice background |
| `--destructive` | `#b42318` | Error message text/border/tint |
| `--destructive-foreground` | `#faf6ee` | Defined token |
| `--border` | `rgb(26 22 18 / 12%)` | Subtle ink hairline borders (card border, divider lines) |
| `--input` | `rgb(26 22 18 / 16%)` | Input field borders |

---

## 3. Background & Visual Effects

1. **Page Canvas & Ambient Glow (`.identity-login-page`):**
   ```css
   background:
     radial-gradient(ellipse at 86% 44%, rgb(214 66 29 / 7%), transparent 42%),
     var(--background);
   ```
   - Warm `#faf6ee` paper canvas with a soft vermilion radial glow centered behind the right-hand sign-in card (`86% 44%`).
2. **Blueprint / Broadsheet Grid Overlay (`.identity-login-grid`):**
   - `position: absolute; inset: 0; z-index: -1; pointer-events: none;`
   - `background-image`: 1px horizontal and vertical lines using `rgb(26 22 18 / 4%)`
   - `background-size: 64px 64px;`
   - `mask-image: linear-gradient(to bottom, #000 0%, #000 48%, transparent 100%);` (grid fades smoothly to transparent in the lower half of the page)
3. **Frosted-Paper Card Surface (`.identity-login-card`):**
   - `background: linear-gradient(180deg, rgb(250 246 238 / 92%), rgb(242 235 221 / 96%));`
   - `border: 1px solid var(--border);`
   - `border-radius: 24px;`
   - `box-shadow: 0 18px 48px color-mix(in oklab, #1a1612 9%, transparent);`
   - `backdrop-filter: blur(14px);`
4. **Status Dot Halo (`.identity-login-note span`):**
   - `7px × 7px` circle, `background: var(--primary)`, `box-shadow: 0 0 0 4px var(--accent);`

---

## 4. Typography & Font Stacks

Defined on `.identity-login-page`:
- `--font-sans`: `"Geist", ui-sans-serif, system-ui, sans-serif`
- `--font-display`: `"Instrument Serif", Georgia, serif`
- `--font-mono`: `"Geist Mono", ui-monospace, monospace`

| Element / Class | Font Family | Size | Weight | Line-Height / Tracking | Transform / Color |
|---|---|---|---|---|---|
| `.identity-brand-mark` | `--font-display` | `27px` | inherited | `1` | `--background` (`#faf6ee`) |
| `.identity-brand-name` (top line `The OS`) | `--font-display` | `20px` | inherited | `1.05` | `--foreground` |
| `.identity-brand-name span + span` (`IDENTITY`) | `--font-mono` | `9px` | inherited | `letter-spacing: 0.17em` | `--muted-foreground` |
| `.identity-login-header-label` / `.identity-login-eyebrow` | `--font-mono` | `0.68rem` | `500` | `1.5`, `0.16em` tracking | `uppercase`, `--primary` |
| `.identity-login-intro h1` | `--font-display` | `clamp(3.2rem, 6vw, 5.3rem)` | `400` | `0.98`, `-0.045em` tracking | `--foreground` |
| `.identity-login-intro h1 em` | `--font-display` (italic) | inherited | `400` | inherited | `--primary` |
| `.identity-login-description` | `--font-sans` | `1.05rem` | inherited | `1.7` | `--muted-foreground` |
| `.identity-login-note` | `--font-mono` | `0.68rem` | inherited | `0.06em` tracking | `--muted-foreground` |
| `.identity-login-card-heading h2` | `--font-display` | `2.45rem` | `400` | `1.08`, `-0.025em` tracking | `--foreground` |
| `.identity-login-card-heading > p:last-child` | `--font-sans` | `0.9rem` | inherited | inherited | `--muted-foreground` |
| `.identity-login-field label` | `--font-sans` | `0.82rem` | `500` | inherited | `--foreground` |
| `.identity-login-field input` | `--font-sans` | `0.9rem` | inherited | inherited | `--foreground` |
| `.identity-login-password button` (`Show`/`Hide`) | `--font-sans` | `0.75rem` | `500` | inherited | `--muted-foreground` |
| `.identity-login-submit` | `--font-sans` | `0.92rem` | `600` | inherited | `--background` (`#faf6ee`) |
| `.identity-login-create` | `--font-sans` | `0.82rem` | inherited | inherited | `--muted-foreground` |
| `.identity-login-divider` (`NEED A HAND?`) | `--font-mono` | `0.62rem` | inherited | `0.12em` tracking | `uppercase`, `--muted-foreground` |
| `.identity-login-verification` | `--font-sans` | `0.78rem` | inherited | `1.5` | `--muted-foreground` |
| Links (`Forgot password?`, `Create account`, `Check options`) | `--font-sans` | `0.8rem` (or inherited) | `500` | `text-underline-offset: 3px` | `--primary-deep`, underlined with 38% `--primary` |
| `.identity-login-footer` | `--font-sans` | `0.72rem` | inherited | inherited | `--muted-foreground` (`a` uses `--foreground`) |

*(Note: Base `18px` root font-size from `index.css` applies to `rem` units on viewports `> 1024px`, scaling to `16px` at `<= 1024px`.)*

---

## 5. Total Layout Structure & Hierarchy

`#root:has(.identity-login-page)` overrides the global `#root` width (`1126px`), side borders, and centered alignment (`width: 100%; max-width: none; border-inline: 0; text-align: left;`).

```text
main.identity-login-page (flex column, min-height: 100svh, isolation: isolate, overflow: hidden)
├── div.identity-login-grid (absolute full-bleed 64px grid, z-index: -1)
├── header.identity-login-header (flex row, space-between, width: min(100% - 48px, 1120px), padding-block: 26px)
│   ├── Link.identity-brand (inline-flex, gap: 11px)
│   │   ├── span.identity-brand-mark (40x40 grid center, radius: 12px)
│   │   └── span.identity-brand-name (grid, gap: 1px -> "The OS" / "IDENTITY")
│   └── span.identity-login-header-label ("CENTRAL IDENTITY")
├── section.identity-login-layout (flex: 1, 2-col grid, width: min(100% - 48px, 1040px), padding-block: 52px 72px)
│   │   grid-template-columns: minmax(0, 1fr) minmax(340px, 440px)
│   │   gap: clamp(40px, 8vw, 112px), align-items: center
│   ├── div.identity-login-intro (Left Column)
│   │   ├── p.identity-login-eyebrow ("WELCOME BACK TO YOUR ECOSYSTEM")
│   │   ├── h1 ("Welcome back." + em "Let’s keep going.") [margin-top: 20px]
│   │   ├── p.identity-login-description (max-width: 470px, margin-top: 24px)
│   │   └── div.identity-login-note (flex row, gap: 10px, margin-top: 30px)
│   │       └── span (7x7 vermilion dot with peach halo)
│   └── div.identity-login-card (Right Column, padding: clamp(26px, 4vw, 40px), radius: 24px)
│       ├── div.identity-login-card-heading ("THE OS IDENTITY" / h2 "Sign in" / "Use your account to continue.")
│       ├── [optional] p.identity-login-switch-notice (shown when ?switch_account=1 & authenticated)
│       ├── form.identity-login-form (grid, gap: 19px, margin-top: 28px)
│       │   ├── div.identity-login-field (grid, gap: 8px -> Email label + input)
│       │   ├── div.identity-login-field (grid, gap: 8px)
│       │   │   ├── div.identity-login-label-row (flex space-between -> Password label + Forgot password link)
│       │   │   └── div.identity-login-password (position: relative -> input padding-right: 64px + absolute Show button)
│       │   ├── [optional] p.identity-login-error
│       │   └── button.identity-login-submit (flex center, min-height: 48px, gap: 10px, radius: 10px + 18x18 arrow svg)
│       ├── p.identity-login-create (margin-top: 21px, centered)
│       ├── div.identity-login-divider (flex row with ::before/::after 1px lines, margin: 22px 0 14px)
│       └── p.identity-login-verification (centered)
└── footer.identity-login-footer (flex row, space-between, width: min(100% - 48px, 1120px), padding-block: 20px 24px)
    ├── Link ("Back to The OS Identity")
    └── span ("One sign-in across your connected apps")
```

*(Loading state branch: when `status === "loading"`, renders `.identity-login-page` > `.identity-login-grid` + `.identity-login-loading` centered full-viewport grid with a `48px × 48px` `.identity-brand-mark`.)*

---

## 6. Component & Control Details

- **Text Inputs (`.identity-login-field input`):**
  - `padding: 12px 14px; border: 1px solid var(--input); border-radius: 10px;`
  - `background: rgb(250 246 238 / 82%);`
  - Placeholder color: `color-mix(in oklab, var(--muted-foreground) 70%, transparent)`
  - Password input adds `padding-right: 64px` to leave space for the inline `Show`/`Hide` button (`position: absolute; top: 50%; right: 12px; transform: translateY(-50%)`).
- **Primary Button (`.identity-login-submit`):**
  - `min-height: 48px; padding: 11px 18px; border-radius: 10px; border: 1px solid var(--primary); background: var(--primary);`
  - Contains `18px × 18px` inline SVG arrow (`strokeWidth="1.6"`).
- **Horizontal Divider (`.identity-login-divider`):**
  - Flexbox row with `::before` and `::after` pseudo-elements (`flex: 1; height: 1px; background: var(--border)`).

---

## 7. Animations, Transitions & Interactive States

There are **no `@keyframes` animations** on `/login`. Motion consists purely of CSS transitions and interactive state changes:

1. **Input Focus & Hover Transitions (`.identity-login-field input`):**
   - `transition: border-color 150ms ease, box-shadow 150ms ease, background-color 150ms ease;`
   - `:focus-visible`: `border-color: var(--primary); background: var(--background); box-shadow: 0 0 0 3px color-mix(in oklab, var(--primary) 16%, transparent);`
   - `:disabled`: `cursor: not-allowed; opacity: 0.65;`
2. **Submit Button Hover & Disabled (`.identity-login-submit`):**
   - `transition: background-color 150ms ease, box-shadow 150ms ease, transform 150ms ease;`
   - `:hover:not(:disabled)`: `transform: translateY(-1px); background: var(--primary-deep); box-shadow: 0 10px 24px -14px color-mix(in oklab, var(--primary) 70%, transparent);`
   - `:disabled`: `cursor: not-allowed; opacity: 0.6;`
3. **Links & Text Buttons Hover / Focus:**
   - Links (`.identity-login-label-row a`, `.identity-login-create a`, `.identity-login-verification button:hover:not(:disabled)`): color shifts from `--primary-deep` to `--primary`, underline color becomes `currentColor`.
   - Password toggle (`.identity-login-password button:hover:not(:disabled)`): color shifts to `--primary-deep`.
   - Verification `Check options` button is disabled when email input is empty (`opacity: 0.48; cursor: not-allowed; text-decoration: none;`).
   - All `a:focus-visible` and `button:focus-visible` inside `.identity-login-page`: `outline: 3px solid var(--primary); outline-offset: 3px;`.
4. **Reduced Motion (`@media (prefers-reduced-motion: reduce)`):**
   - Forces `scroll-behavior: auto !important;` and `transition-duration: 0.01ms !important;` on all descendants and pseudo-elements.

---

## 8. Responsive Breakpoints

- **`@media (max-width: 1024px)` (`index.css`):**
  - Root `font-size` steps down from `18px` to `16px`, scaling all `rem` measurements proportionally.
- **`@media (max-width: 800px)` (`LoginPage.css`):**
  - `.identity-login-layout`: collapses to single column (`grid-template-columns: 1fr`), `width: min(100% - 40px, 520px)`, `gap: 32px`, `padding-block: 38px 56px`.
  - `.identity-login-intro h1`: `font-size: clamp(3rem, 10vw, 4.2rem)`.
  - `.identity-login-description`: `margin-top: 16px; font-size: 0.98rem`.
  - `.identity-login-note`: `margin-top: 20px`.
- **`@media (max-width: 480px)` (`LoginPage.css`):**
  - `.identity-login-header`, `.identity-login-footer`, `.identity-login-layout`: `width: calc(100% - 36px)`.
  - `.identity-login-header`: `padding-block: 18px`.
  - `.identity-login-header-label`: `font-size: 0.56rem; letter-spacing: 0.1em`.
  - `.identity-login-layout`: `gap: 27px; padding-block: 28px 40px`.
  - `.identity-login-card`: `padding: 24px 20px; border-radius: 18px`.
  - `.identity-login-footer`: `align-items: flex-start; font-size: 0.65rem`.
