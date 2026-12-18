# CSS & Layout Specification — Forgot Password Page (`/forgot-password`)

## 1. Source Files & Route
- **Route:** `/forgot-password` (defined in `frontend/src/App.tsx`)
- **Component:** `frontend/src/pages/ForgotPasswordPage.tsx` (`ForgotPasswordPage` + `RecoveryShell`)
- **Page Stylesheet:** `frontend/src/pages/ForgotPasswordPage.css`
- **Global / Font Setup:**
  - `frontend/index.html` (Google Fonts: `Geist`, `Geist Mono`, `Instrument Serif`)
  - `frontend/src/index.css` (base `:root` `18px` font-size scaling to `16px` at `<= 1024px`; `#root` overridden via `#root:has(.identity-recovery-page)`)

---

## 2. Design Tokens & Color Palette (Paper & Vermilion)

Scoped locally on `.identity-recovery-page` (`color-scheme: light`):

| CSS Variable | Value | Usage |
|---|---|---|
| `--background` | `#faf6ee` | Warm paper page canvas, brand mark text, submit CTA text, focus input fill |
| `--foreground` | `#1a1612` | Primary ink text (headings, labels, input text) |
| `--primary` | `#d6421d` | Vermilion accent (brand mark fill, eyebrows, `<em>` headline, status dot, submit button, focus ring, spinner top border) |
| `--primary-deep` | `#b8341a` | Deeper brick vermilion (back links, submit hover fill, mail icon color) |
| `--card` | `#f2ebdd` | Card surface gradient bottom stop |
| `--secondary` | `#e3d8c3` | Defined token |
| `--muted` | `#ece4d4` | Mixed with `--background` (`55%`) for `.identity-recovery-success-note` |
| `--muted-foreground` | `#5e554a` | Sub-labels, hero description, status note, card subtitle, footer copy |
| `--accent` | `#f3dccf` | Peach halo around `.identity-recovery-note` dot and `.identity-recovery-mail-icon` fill |
| `--destructive` | `#b42318` | Error text, border, and subtle 7% alert tint |
| `--border` | `rgb(26 22 18 / 12%)` | Card border, spinner track, success note border |
| `--input` | `rgb(26 22 18 / 16%)` | Input field border |

---

## 3. Background & Visual Surfaces

1. **Page Canvas & Ambient Glow (`.identity-recovery-page`):**
   ```css
   background:
     radial-gradient(ellipse at 86% 44%, rgb(214 66 29 / 7%), transparent 42%),
     var(--background);
   ```
2. **Grid Overlay (`.identity-recovery-grid`):**
   - `position: absolute; inset: 0; z-index: -1; pointer-events: none;`
   - `background-image`: `1px` right/bottom lines using `rgb(26 22 18 / 4%)`
   - `background-size: 64px 64px;`
   - `mask-image: linear-gradient(to bottom, #000 0%, #000 48%, transparent 100%);`
3. **Frosted-Paper Card (`.identity-recovery-card`):**
   - `box-sizing: border-box;`
   - `min-height: 606px;` *(holds steady vertical height across form, loading, and email-sent states)*
   - `padding: clamp(26px, 4vw, 40px);`
   - `border: 1px solid var(--border);`
   - `border-radius: 24px;`
   - `background: linear-gradient(180deg, rgb(250 246 238 / 92%), rgb(242 235 221 / 96%));`
   - `box-shadow: 0 18px 48px color-mix(in oklab, #1a1612 9%, transparent);`
   - `backdrop-filter: blur(14px);`
4. **Status Dot Halo (`.identity-recovery-note span`):**
   - `7px × 7px` circle, `background: var(--primary)`, `box-shadow: 0 0 0 4px var(--accent);`

---

## 4. Typography & Fonts

Font stacks declared on `.identity-recovery-page`:
- `--font-sans`: `"Geist", ui-sans-serif, system-ui, sans-serif`
- `--font-display`: `"Instrument Serif", Georgia, serif`
- `--font-mono`: `"Geist Mono", ui-monospace, monospace`

| Element / Class | Font Family | Size | Weight | Line-Height / Tracking | Color / Style |
|---|---|---|---|---|---|
| `.identity-recovery-brand-mark` | `--font-display` | `27px` | inherited | `1` | `--background` (`#faf6ee`) |
| `.identity-recovery-brand-name` (`The OS`) | `--font-display` | `20px` | inherited | `1.05` | `--foreground` |
| `.identity-recovery-brand-name span + span` (`IDENTITY`) | `--font-mono` | `9px` | inherited | `letter-spacing: 0.17em` | `--muted-foreground` |
| `.identity-recovery-header-label`, `.identity-recovery-eyebrow` | `--font-mono` | `0.68rem` | `500` | `1.5`, `0.16em` tracking | `uppercase`, `--primary` |
| `.identity-recovery-intro h1` | `--font-display` | `clamp(3.2rem, 6vw, 5.3rem)` | `400` | `0.98`, `-0.045em` tracking | `--foreground` |
| `.identity-recovery-intro h1 em` | `--font-display` (italic) | inherited | `400` | inherited | `--primary` |
| `.identity-recovery-description` | `--font-sans` | `1.05rem` | inherited | `1.7` | `--muted-foreground` |
| `.identity-recovery-note` | `--font-mono` | `0.68rem` | inherited | `0.06em` tracking | `--muted-foreground` |
| `.identity-recovery-card-heading h2` | `--font-display` | `2.45rem` | `400` | `1.08`, `-0.025em` tracking | `--foreground` |
| `.identity-recovery-card-heading > p:last-child` | `--font-sans` | `0.9rem` | inherited | `1.65` | `--muted-foreground` |
| `.identity-recovery-field label` | `--font-sans` | `0.82rem` | `500` | inherited | `--foreground` |
| `.identity-recovery-field input` | `--font-sans` | `0.9rem` | inherited | inherited | `--foreground` |
| `.identity-recovery-submit` | `--font-sans` | `0.92rem` | `600` | inherited | `--background` |
| `.identity-recovery-back a`, `.identity-recovery-back-link` | `--font-sans` | `0.82rem` | `500` | `text-underline-offset: 4px` | `--primary-deep` |
| `.identity-recovery-footer` | `--font-mono` | `0.65rem` | inherited | `0.08em` tracking | `--muted-foreground` |

---

## 5. Total Layout Structure & Class Hierarchy

`#root:has(.identity-recovery-page)` resets `#root` (`width: 100%; max-width: none; border-inline: 0; text-align: left;`).

```text
main.identity-recovery-page (flex column, min-height: 100svh, position: relative, isolation: isolate, overflow: hidden)
├── div.identity-recovery-grid (absolute inset: 0, z-index: -1, 64px grid)
├── header.identity-recovery-header (flex space-between, width: min(100% - 48px, 1120px), padding-block: 26px)
│   ├── div.identity-recovery-brand (inline-flex, align-items: center, gap: 11px)
│   │   ├── span.identity-recovery-brand-mark (40x40 grid center, radius: 12px -> "O")
│   │   └── span.identity-recovery-brand-name (grid, gap: 1px -> "The OS" / "IDENTITY")
│   └── span.identity-recovery-header-label ("CENTRAL IDENTITY")
├── section.identity-recovery-layout (flex: 1, 2-col grid, width: min(100% - 48px, 1040px), padding-block: 52px 72px)
│   │   grid-template-columns: minmax(0, 1fr) minmax(340px, 440px)
│   │   gap: clamp(40px, 8vw, 112px), align-items: center
│   ├── div.identity-recovery-intro (Left Column)
│   │   ├── p.identity-recovery-eyebrow ("ACCOUNT RECOVERY")
│   │   ├── h1 ("A way back" + br + em "to your account.") [margin-top: 20px]
│   │   ├── p.identity-recovery-description (max-width: 470px, margin-top: 24px)
│   │   └── div.identity-recovery-note (flex, gap: 10px, margin-top: 30px)
│   │       └── span (7x7 vermilion dot + 4px peach shadow)
│   └── div.identity-recovery-card (Right Column, min-height: 606px, padding: clamp(26px, 4vw, 40px), radius: 24px)
│       ├── [Default Form View]
│       │   ├── div.identity-recovery-card-heading ("RESET YOUR PASSWORD" / h2 "Forgot your password?" / p)
│       │   ├── form.identity-recovery-form (grid, gap: 20px, margin-top: 28px)
│       │   │   ├── div.identity-recovery-field (grid, gap: 8px -> label + email input)
│       │   │   ├── [optional] p.identity-recovery-error
│       │   │   └── button.identity-recovery-submit (min-height: 48px, radius: 10px + 18x18 right arrow svg)
│       │   └── p.identity-recovery-back (margin-top: 23px, centered)
│       │       └── Link (inline-flex, gap: 8px -> 18x18 left arrow svg + "Back to account chooser")
│       ├── [Loading State View: status === "loading"]
│       │   └── div.identity-recovery-loading (grid, justify-items: center, gap: 18px)
│       │       ├── span.identity-recovery-spinner (32x32 spinning circle)
│       │       └── p ("Checking your sign-in status...")
│       └── [Success State View: success === true]
│           ├── div.identity-recovery-card-heading ("NEXT STEP" / span.identity-recovery-mail-icon (52x52, radius: 16px) / h2 / p)
│           ├── div.identity-recovery-success-note (margin-top: 24px, padding: 14px 15px, radius: 10px)
│           └── Link.identity-recovery-back-link (margin-top: 24px, inline-flex, gap: 8px)
└── footer.identity-recovery-footer (flex space-between, width: min(100% - 48px, 1120px), padding-block: 20px 24px)
    ├── span ("THE OS IDENTITY")
    └── span ("One sign-in across your connected apps")
```

### Reusable CSS Definition (for this layout pattern)
This page maps directly onto the shared `.os-auth-*` architecture in `Login_page_CSS_Define.md`, with two page-specific additions you can add as modifiers/components:

```css
/* Tall steady-height card modifier (prevents layout jump across form -> loading -> success) */
.os-auth-card--tall {
  box-sizing: border-box;
  min-height: 606px;
}

/* Centered back link with leading icon */
.os-auth-back {
  margin-top: 23px;
  text-align: center;
}

.os-auth-back a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--primary-deep);
  font-size: 0.82rem;
  font-weight: 500;
  text-decoration: underline;
  text-decoration-color: color-mix(in oklab, var(--primary) 38%, transparent);
  text-underline-offset: 4px;
}

.os-auth-back a:hover {
  color: var(--primary);
  text-decoration-color: currentColor;
}

.os-auth-back svg {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
}

/* Mono footer variant */
.os-auth-footer--mono {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.08em;
}

/* Success icon badge & info box */
.os-auth-icon-badge {
  display: grid;
  width: 52px;
  height: 52px;
  place-items: center;
  margin-top: 22px;
  border: 1px solid color-mix(in oklab, var(--primary) 18%, transparent);
  border-radius: 16px;
  background: var(--accent);
  color: var(--primary-deep);
}

.os-auth-icon-badge svg {
  width: 25px;
  height: 25px;
}

.os-auth-info-box {
  margin-top: 24px;
  padding: 14px 15px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: color-mix(in oklab, var(--muted) 55%, var(--background));
  color: var(--muted-foreground);
  font-size: 0.84rem;
  line-height: 1.6;
}
```

---

## 6. Animations, Transitions & Interactive States

1. **Keyframes Spinner (`.identity-recovery-spinner`):**
   ```css
   .identity-recovery-spinner {
     width: 32px;
     height: 32px;
     border: 2px solid var(--border);
     border-top-color: var(--primary);
     border-radius: 50%;
     animation: identity-recovery-spin 800ms linear infinite;
   }

   @keyframes identity-recovery-spin {
     to {
       transform: rotate(360deg);
     }
   }
   ```
2. **Input Transitions (`.identity-recovery-field input`):**
   - `transition: border-color 150ms ease, box-shadow 150ms ease, background-color 150ms ease;`
   - `:focus-visible`: `border-color: var(--primary); background: var(--background); box-shadow: 0 0 0 3px color-mix(in oklab, var(--primary) 16%, transparent);`
   - `:disabled`: `cursor: not-allowed; opacity: 0.65;`
3. **Submit Button Hover & Disabled (`.identity-recovery-submit`):**
   - `transition: background-color 150ms ease, box-shadow 150ms ease, transform 150ms ease;`
   - `:hover:not(:disabled)`: `transform: translateY(-1px); background: var(--primary-deep); box-shadow: 0 10px 24px -14px color-mix(in oklab, var(--primary) 70%, transparent);`
   - `:disabled`: `cursor: not-allowed; opacity: 0.6;`
4. **Link Hover & Keyboard Focus:**
   - `.identity-recovery-back a:hover`, `.identity-recovery-back-link:hover`: color changes from `--primary-deep` to `--primary`, underline color becomes `currentColor` (`.identity-recovery-back-link` switches from `text-decoration: none` to `underline` on hover).
   - `.identity-recovery-page a:focus-visible, .identity-recovery-page button:focus-visible`: `outline: 3px solid var(--primary); outline-offset: 3px;`.
5. **Reduced Motion (`@media (prefers-reduced-motion: reduce)`):**
   - Clamps transitions to `0.01ms !important` and `scroll-behavior: auto !important`.
   - Slows `.identity-recovery-spinner` to `animation-duration: 1.6s`.

---

## 7. Responsive Breakpoints

- **`@media (max-width: 1024px)` (`index.css`):** Root font size shifts from `18px` to `16px`.
- **`@media (max-width: 800px)` (`ForgotPasswordPage.css`):**
  - `.identity-recovery-layout`: single column (`grid-template-columns: 1fr`), `width: min(100% - 40px, 520px)`, `gap: 32px`, `padding-block: 38px 56px`.
  - `.identity-recovery-intro h1`: `font-size: clamp(3rem, 10vw, 4.2rem)`.
  - `.identity-recovery-description`: `margin-top: 16px; font-size: 0.98rem`.
  - `.identity-recovery-note`: `margin-top: 20px`.
- **`@media (max-width: 480px)` (`ForgotPasswordPage.css`):**
  - `.identity-recovery-header`, `.identity-recovery-footer`, `.identity-recovery-layout`: `width: calc(100% - 36px)`.
  - `.identity-recovery-header`: `padding-block: 18px`.
  - `.identity-recovery-header-label`: `font-size: 0.56rem; letter-spacing: 0.1em`.
  - `.identity-recovery-layout`: `gap: 27px; padding-block: 28px 40px`.
  - `.identity-recovery-card`: `min-height: 542px; padding: 24px 20px; border-radius: 18px`.
  - `.identity-recovery-footer`: `align-items: flex-start; font-size: 0.58rem`.
