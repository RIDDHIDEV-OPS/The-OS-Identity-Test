# Reusable Paper & Vermilion CSS Architecture & Definition

This document analyzes the layout, CSS format, backgrounds, typography, interactive states, and animations used in the migrated **Paper & Vermilion** authentication pages (`LoginPage.css`, `ForgotPasswordPage.css`, `ResetPasswordPage.css`) and defines a **unified, reusable CSS template** (`.os-auth-*`) and HTML/JSX structure that can be applied directly to any other page in the application.

---

## 1. Layout & CSS Format Analysis

### A. Global Shell Override (`#root:has(...)`)
`frontend/src/index.css` constrains `#root` to `width: 1126px; border-inline: 1px solid var(--border); text-align: center;` and sets a root font-size of `18px` (`16px` at `<= 1024px`).
Every full-bleed Paper & Vermilion page breaks out of that container using:
```css
#root:has(.os-auth-page) {
  width: 100%;
  max-width: none;
  border-inline: 0;
  text-align: left;
}
```

### B. 3-Band Vertical Flex Shell + Asymmetric 2-Column Hero/Card Grid
1. **Outer Shell (`.os-auth-page`):**
   - `display: flex; flex-direction: column; min-height: 100svh; position: relative; isolation: isolate; overflow: hidden;`
   - Ensures the header stays pinned at the top, the footer stays pinned at the bottom, and the main layout centers vertically across remaining viewport height (`flex: 1`).
2. **Header & Footer Bands (`.os-auth-header`, `.os-auth-footer`):**
   - Centered container with `width: min(100% - 48px, 1120px); margin-inline: auto; display: flex; align-items: center; justify-content: space-between;`.
3. **Main 2-Column Content Grid (`.os-auth-layout`):**
   - `width: min(100% - 48px, 1040px); margin: 0 auto; flex: 1; display: grid; align-items: center;`
   - `grid-template-columns: minmax(0, 1fr) minmax(340px, 440px);`
   - `gap: clamp(40px, 8vw, 112px);`
   - `padding-block: 52px 72px;`
   - Left column (`.os-auth-intro`): flexible editorial hero (`1fr`), `minmax(0, 1fr)` prevents long headings/URLs from overflowing.
   - Right column (`.os-auth-card`): constrained form card (`340px`–`440px`) with frosted-paper glass treatment.

### C. Background & Depth Layering
- **Layer 0 (Canvas + Ambient Glow):** `.os-auth-page` paints `radial-gradient(ellipse at 86% 44%, rgb(214 66 29 / 7%), transparent 42%), var(--background)` — placing a warm 7% vermilion halo behind the right card.
- **Layer 1 (Architectural Grid):** `.os-auth-grid` (`position: absolute; inset: 0; z-index: -1; pointer-events: none;`) draws `64px × 64px` 1px lines (`rgb(26 22 18 / 4%)`) and fades vertically using `mask-image: linear-gradient(to bottom, #000 0%, #000 48%, transparent 100%);`.
- **Layer 2 (Frosted Card):** `.os-auth-card` layers a semi-opaque vertical paper gradient (`rgb(250 246 238 / 92%)` → `rgb(242 235 221 / 96%)`), `backdrop-filter: blur(14px)`, 1px `--border`, `border-radius: 24px`, and a soft warm drop shadow (`0 18px 48px color-mix(in oklab, #1a1612 9%, transparent)`).

### D. Typography System
Fonts loaded in `frontend/index.html`:
- **`--font-display`** (`"Instrument Serif", Georgia, serif`): Brand mark (`O`), brand title (`The OS`), hero `h1` (`clamp(3.2rem, 6vw, 5.3rem)`, `line-height: 0.98`, `-0.045em` tracking, italic `em` in `--primary`), and card `h2` (`2.45rem`, `-0.025em` tracking).
- **`--font-mono`** (`"Geist Mono", ui-monospace, monospace`): Uppercase eyebrows (`0.68rem`, `0.16em` tracking, `--primary`), brand sub-label (`IDENTITY`, `9px`, `0.17em`), status pill copy (`0.68rem`), and section dividers (`0.62rem`, `0.12em`).
- **`--font-sans`** (`"Geist", ui-sans-serif, system-ui, sans-serif`): Body descriptions (`1.05rem`, `line-height: 1.7`), form labels (`0.82rem`, weight `500`), inputs (`0.9rem`), buttons (`0.92rem`, weight `600`), helper links (`0.8rem`), and footer (`0.72rem`).

> **Important `rem` scaling note:** `frontend/src/index.css` sets `font: 18px/145% var(--sans)` on `:root` (`16px` at `<= 1024px`). If you reuse this CSS in a project with a standard `16px` root font-size, multiply `rem` values by `1.125` (`18/16`) on desktop or keep `18px` on `:root` to preserve identical sizing.

### E. Animations, Transitions & Accessibility Motion
1. **Interactive Transitions (`150ms ease`):**
   - **Inputs:** `border-color`, `box-shadow`, and `background-color` transition smoothly (`150ms ease`) into a crisp `--primary` border + `3px` soft vermilion focus halo (`color-mix(in oklab, var(--primary) 16%, transparent)`).
   - **Primary CTA Button:** `background-color`, `box-shadow`, and `transform` transition (`150ms ease`), lifting `-1px` (`translateY(-1px)`) with a vermilion shadow (`0 10px 24px -14px color-mix(in oklab, var(--primary) 70%, transparent)`) and darkening to `--primary-deep` on hover.
2. **Loading Spinner (`@keyframes os-auth-spin`):**
   - Used in async card/page loading states (`32px × 32px`, `2px solid var(--border)`, `border-top-color: var(--primary)`, `800ms linear infinite`).
3. **Keyboard Focus & Reduced Motion:**
   - Visible `3px solid var(--primary)` outline with `outline-offset: 3px` for `a:focus-visible` and `button:focus-visible`.
   - `@media (prefers-reduced-motion: reduce)` clamps all transitions to `0.01ms !important` and slows any active spinner to `1.6s`.

---

## 2. Reusable CSS Definition (`shared-auth-theme.css`)

Drop this stylesheet into a shared CSS file (e.g. `frontend/src/styles/auth-shell.css`) and import it into any auth/onboarding page instead of duplicating rules per page.

```css
/* ==========================================================================
   The OS Identity — Reusable Paper & Vermilion Auth Shell
   Requires Google Fonts: Geist, Geist Mono, Instrument Serif
   ========================================================================== */

.os-auth-page {
  /* Semantic Palette */
  --background: #faf6ee;
  --foreground: #1a1612;
  --primary: #d6421d;
  --primary-deep: #b8341a;
  --card: #f2ebdd;
  --secondary: #e3d8c3;
  --muted: #ece4d4;
  --muted-foreground: #5e554a;
  --accent: #f3dccf;
  --destructive: #b42318;
  --destructive-foreground: #faf6ee;
  --border: rgb(26 22 18 / 12%);
  --input: rgb(26 22 18 / 16%);

  /* Typography Stacks */
  --font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
  --font-display: "Instrument Serif", Georgia, serif;
  --font-mono: "Geist Mono", ui-monospace, monospace;

  /* Radii & Shadows */
  --radius-sm: 8px;
  --radius-md: 10px;
  --radius-lg: 12px;
  --radius-xl: 18px;
  --radius-2xl: 24px;
  --shadow-card: 0 18px 48px color-mix(in oklab, #1a1612 9%, transparent);
  --shadow-cta-hover: 0 10px 24px -14px color-mix(in oklab, var(--primary) 70%, transparent);

  position: relative;
  isolation: isolate;
  display: flex;
  min-height: 100svh;
  flex-direction: column;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 86% 44%, rgb(214 66 29 / 7%), transparent 42%),
    var(--background);
  color: var(--foreground);
  color-scheme: light;
  font-family: var(--font-sans);
  text-align: left;
}

/* Override centered #root constraints from global index.css */
#root:has(.os-auth-page) {
  width: 100%;
  max-width: none;
  border-inline: 0;
  text-align: left;
}

/* Subtle 64px broadsheet grid fading downward */
.os-auth-grid {
  position: absolute;
  z-index: -1;
  inset: 0;
  background-image:
    linear-gradient(to right, rgb(26 22 18 / 4%) 1px, transparent 1px),
    linear-gradient(to bottom, rgb(26 22 18 / 4%) 1px, transparent 1px);
  background-size: 64px 64px;
  mask-image: linear-gradient(to bottom, #000 0%, #000 48%, transparent 100%);
  pointer-events: none;
}

/* --------------------------------------------------------------------------
   Header & Footer Shell
   -------------------------------------------------------------------------- */

.os-auth-header,
.os-auth-footer {
  position: relative;
  z-index: 1;
  display: flex;
  width: min(100% - 48px, 1120px);
  align-items: center;
  justify-content: space-between;
  margin-inline: auto;
}

.os-auth-header {
  padding-block: 26px;
}

.os-brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--foreground);
  text-decoration: none;
}

.os-brand-mark {
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: var(--radius-lg);
  background: var(--primary);
  color: var(--background);
  font-family: var(--font-display);
  font-size: 27px;
  line-height: 1;
}

.os-brand-name {
  display: grid;
  gap: 1px;
  font-family: var(--font-display);
  font-size: 20px;
  line-height: 1.05;
}

.os-brand-name span + span {
  color: var(--muted-foreground);
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.17em;
}

.os-auth-eyebrow {
  color: var(--primary);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.16em;
  line-height: 1.5;
  text-transform: uppercase;
}

.os-auth-footer {
  gap: 16px;
  padding-block: 20px 24px;
  color: var(--muted-foreground);
  font-size: 0.72rem;
}

.os-auth-footer a {
  color: var(--foreground);
  text-decoration-color: color-mix(in oklab, var(--primary) 45%, transparent);
  text-underline-offset: 4px;
}

.os-auth-footer a:hover {
  color: var(--primary-deep);
}

/* --------------------------------------------------------------------------
   2-Column Editorial Layout & Single-Column Variant
   -------------------------------------------------------------------------- */

.os-auth-layout {
  position: relative;
  display: grid;
  width: min(100% - 48px, 1040px);
  flex: 1;
  align-items: center;
  gap: clamp(40px, 8vw, 112px);
  grid-template-columns: minmax(0, 1fr) minmax(340px, 440px);
  margin: 0 auto;
  padding-block: 52px 72px;
}

/* Optional centered single-card variant (e.g., Verification Pending / Account Chooser) */
.os-auth-layout--centered {
  width: min(100% - 48px, 480px);
  grid-template-columns: 1fr;
}

.os-auth-intro h1 {
  margin: 20px 0 0;
  color: var(--foreground);
  font-family: var(--font-display);
  font-size: clamp(3.2rem, 6vw, 5.3rem);
  font-weight: 400;
  letter-spacing: -0.045em;
  line-height: 0.98;
}

.os-auth-intro h1 em {
  color: var(--primary);
  font-weight: 400;
}

.os-auth-description {
  max-width: 470px;
  margin-top: 24px;
  color: var(--muted-foreground);
  font-size: 1.05rem;
  line-height: 1.7;
}

.os-auth-note {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 30px;
  color: var(--muted-foreground);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.06em;
}

.os-auth-note span {
  width: 7px;
  height: 7px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: var(--primary);
  box-shadow: 0 0 0 4px var(--accent);
}

/* --------------------------------------------------------------------------
   Frosted-Paper Card
   -------------------------------------------------------------------------- */

.os-auth-card {
  padding: clamp(26px, 4vw, 40px);
  border: 1px solid var(--border);
  border-radius: var(--radius-2xl);
  background: linear-gradient(
    180deg,
    rgb(250 246 238 / 92%),
    rgb(242 235 221 / 96%)
  );
  box-shadow: var(--shadow-card);
  backdrop-filter: blur(14px);
}

.os-auth-card-heading h2 {
  margin: 8px 0 5px;
  color: var(--foreground);
  font-family: var(--font-display);
  font-size: 2.45rem;
  font-weight: 400;
  letter-spacing: -0.025em;
  line-height: 1.08;
}

.os-auth-card-heading > p:last-child {
  color: var(--muted-foreground);
  font-size: 0.9rem;
}

/* --------------------------------------------------------------------------
   Form Controls, Links, Notices & Buttons
   -------------------------------------------------------------------------- */

.os-auth-form {
  display: grid;
  gap: 19px;
  margin-top: 28px;
}

.os-auth-field {
  display: grid;
  gap: 8px;
}

.os-auth-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.os-auth-field label,
.os-auth-label-row label {
  color: var(--foreground);
  font-size: 0.82rem;
  font-weight: 500;
}

.os-auth-field input {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 12px 14px;
  border: 1px solid var(--input);
  border-radius: var(--radius-md);
  outline: none;
  background: rgb(250 246 238 / 82%);
  color: var(--foreground);
  font: inherit;
  font-size: 0.9rem;
  transition:
    border-color 150ms ease,
    box-shadow 150ms ease,
    background-color 150ms ease;
}

.os-auth-field input::placeholder {
  color: color-mix(in oklab, var(--muted-foreground) 70%, transparent);
}

.os-auth-field input:focus-visible {
  border-color: var(--primary);
  background: var(--background);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--primary) 16%, transparent);
}

.os-auth-field input:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

/* Password field with inline Show/Hide toggle */
.os-auth-password {
  position: relative;
}

.os-auth-password input {
  padding-right: 64px;
}

.os-auth-password button {
  position: absolute;
  top: 50%;
  right: 12px;
  padding: 4px;
  transform: translateY(-50%);
  border: 0;
  background: transparent;
  color: var(--muted-foreground);
  cursor: pointer;
  font: inherit;
  font-size: 0.75rem;
  font-weight: 500;
}

.os-auth-password button:hover:not(:disabled) {
  color: var(--primary-deep);
}

/* Inline Links */
.os-auth-link {
  color: var(--primary-deep);
  font-size: 0.8rem;
  font-weight: 500;
  text-decoration: underline;
  text-decoration-color: color-mix(in oklab, var(--primary) 38%, transparent);
  text-underline-offset: 3px;
}

.os-auth-link:hover:not(:disabled) {
  color: var(--primary);
  text-decoration-color: currentColor;
}

.os-auth-link-button {
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  font: inherit;
}

.os-auth-link-button:disabled {
  cursor: not-allowed;
  opacity: 0.48;
  text-decoration: none;
}

/* Status / Alert Banners */
.os-auth-notice {
  margin-top: 20px;
  padding: 12px 14px;
  border: 1px solid color-mix(in oklab, var(--primary) 24%, transparent);
  border-radius: var(--radius-md);
  background: var(--accent);
  color: var(--foreground);
  font-size: 0.82rem;
  line-height: 1.5;
}

.os-auth-error {
  padding: 11px 13px;
  border: 1px solid color-mix(in oklab, var(--destructive) 24%, transparent);
  border-radius: 9px;
  background: color-mix(in oklab, var(--destructive) 7%, var(--background));
  color: var(--destructive);
  font-size: 0.82rem;
  line-height: 1.5;
}

/* Primary & Secondary Action Buttons */
.os-auth-btn-primary {
  display: flex;
  width: 100%;
  min-height: 48px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 11px 18px;
  border: 1px solid var(--primary);
  border-radius: var(--radius-md);
  background: var(--primary);
  color: var(--background);
  cursor: pointer;
  font: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  text-decoration: none;
  transition:
    background-color 150ms ease,
    box-shadow 150ms ease,
    transform 150ms ease;
}

.os-auth-btn-primary svg {
  width: 18px;
  height: 18px;
}

.os-auth-btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
  background: var(--primary-deep);
  box-shadow: var(--shadow-cta-hover);
}

.os-auth-btn-primary:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.os-auth-btn-secondary {
  display: flex;
  width: 100%;
  min-height: 46px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 10px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: rgb(250 246 238 / 72%);
  color: var(--foreground);
  cursor: pointer;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  transition:
    border-color 150ms ease,
    background-color 150ms ease;
}

.os-auth-btn-secondary:hover:not(:disabled) {
  border-color: var(--primary);
  background: var(--background);
}

/* Divider & Helper Footer inside Card */
.os-auth-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 22px 0 14px;
  color: var(--muted-foreground);
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.os-auth-divider::before,
.os-auth-divider::after {
  height: 1px;
  flex: 1;
  background: var(--border);
  content: "";
}

.os-auth-card-meta {
  margin-top: 21px;
  color: var(--muted-foreground);
  font-size: 0.82rem;
  text-align: center;
}

.os-auth-card-subnote {
  color: var(--muted-foreground);
  font-size: 0.78rem;
  line-height: 1.5;
  text-align: center;
}

/* --------------------------------------------------------------------------
   Loading State & Spinner Animation
   -------------------------------------------------------------------------- */

.os-auth-loading {
  position: relative;
  display: grid;
  min-height: 100svh;
  align-content: center;
  justify-items: center;
  gap: 18px;
  color: var(--muted-foreground);
  text-align: center;
}

.os-auth-loading--inline {
  min-height: auto;
  padding-block: 32px;
}

.os-auth-spinner {
  width: 32px;
  height: 32px;
  border: 2px solid var(--border);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: os-auth-spin 800ms linear infinite;
}

@keyframes os-auth-spin {
  to {
    transform: rotate(360deg);
  }
}

/* Accessibility Focus Ring */
.os-auth-page a:focus-visible,
.os-auth-page button:focus-visible {
  outline: 3px solid var(--primary);
  outline-offset: 3px;
}

/* --------------------------------------------------------------------------
   Responsive Breakpoints
   -------------------------------------------------------------------------- */

@media (max-width: 800px) {
  .os-auth-layout {
    width: min(100% - 40px, 520px);
    grid-template-columns: 1fr;
    gap: 32px;
    padding-block: 38px 56px;
  }

  .os-auth-intro h1 {
    font-size: clamp(3rem, 10vw, 4.2rem);
  }

  .os-auth-description {
    margin-top: 16px;
    font-size: 0.98rem;
  }

  .os-auth-note {
    margin-top: 20px;
  }
}

@media (max-width: 480px) {
  .os-auth-header,
  .os-auth-footer {
    width: calc(100% - 36px);
  }

  .os-auth-header {
    padding-block: 18px;
  }

  .os-auth-header .os-auth-eyebrow {
    font-size: 0.56rem;
    letter-spacing: 0.1em;
  }

  .os-auth-layout {
    width: calc(100% - 36px);
    gap: 27px;
    padding-block: 28px 40px;
  }

  .os-auth-card {
    padding: 24px 20px;
    border-radius: var(--radius-xl);
  }

  .os-auth-footer {
    align-items: flex-start;
    font-size: 0.65rem;
  }
}

/* Respect Reduced Motion Preferences */
@media (prefers-reduced-motion: reduce) {
  .os-auth-page *,
  .os-auth-page *::before,
  .os-auth-page *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }

  .os-auth-spinner {
    animation-duration: 1.6s;
  }
}
```

---

## 3. Reusable JSX / HTML Skeleton

To build a new page (such as `/signup`, `/account-chooser`, `/auth/verification-pending`, or `/mfa`) with this exact aesthetic:

```tsx
<main className="os-auth-page">
  <div className="os-auth-grid" aria-hidden="true" />

  <header className="os-auth-header">
    <Link className="os-brand" to="/" aria-label="The OS Identity home">
      <span className="os-brand-mark" aria-hidden="true">O</span>
      <span className="os-brand-name">
        <span>The OS</span>
        <span>IDENTITY</span>
      </span>
    </Link>
    <span className="os-auth-eyebrow">CENTRAL IDENTITY</span>
  </header>

  <section className="os-auth-layout">
    <div className="os-auth-intro">
      <p className="os-auth-eyebrow">SECTION EYEBROW</p>
      <h1>
        Primary headline.
        <br />
        <em>Vermilion italic accent.</em>
      </h1>
      <p className="os-auth-description">
        Supporting editorial description copy.
      </p>
      <div className="os-auth-note">
        <span aria-hidden="true" />
        Cross-domain sign-in for connected apps
      </div>
    </div>

    <div className="os-auth-card">
      <div className="os-auth-card-heading">
        <p className="os-auth-eyebrow">THE OS IDENTITY</p>
        <h2>Card Title</h2>
        <p>Concise instruction line.</p>
      </div>

      <form className="os-auth-form">
        <div className="os-auth-field">
          <label htmlFor="field-id">Field label</label>
          <input id="field-id" type="email" placeholder="you@example.com" />
        </div>

        <button className="os-auth-btn-primary" type="submit">
          Continue
        </button>
      </form>

      <div className="os-auth-divider">
        <span>Need a hand?</span>
      </div>
      <p className="os-auth-card-subnote">Helper action text</p>
    </div>
  </section>

  <footer className="os-auth-footer">
    <Link to="/">Back to The OS Identity</Link>
    <span>One sign-in across your connected apps</span>
  </footer>
</main>
```

---

## 4. UnoCSS Equivalent Mapping (`frontend/uno.config.ts`)

If building a new page with UnoCSS utilities instead of custom CSS classes, use these mapped tokens from `frontend/uno.config.ts`:

| Semantic Role | CSS Variable | UnoCSS Token |
|---|---|---|
| Page canvas | `var(--background)` | `bg-paper`, `text-paper` |
| Primary ink | `var(--foreground)` | `text-ink`, `bg-ink` |
| Primary vermilion | `var(--primary)` | `bg-vermilion`, `text-vermilion`, `border-vermilion` |
| Hover vermilion | `var(--primary-deep)` | `hover:bg-brick` |
| Card surface | `var(--card)` | `bg-card` |
| Muted text | `var(--muted-foreground)` | `text-espresso` |
| Soft peach | `var(--accent)` | `bg-peach` |
| Hairline border | `var(--border)` | `border-line` |
| Fonts | `--font-sans` / `--font-display` / `--font-mono` | `font-sans`, `font-display`, `font-mono` |
| Eyebrow shortcut | `.os-auth-eyebrow` | `eyebrow` |
