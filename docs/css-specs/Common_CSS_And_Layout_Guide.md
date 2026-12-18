# Common CSS, Layout, Fonts, Classes & Media Queries Guide

This document extracts **all common elements** shared across the two analyzed codebases:
- **Login Page (`/login`):** `frontend/src/pages/LoginPage.tsx` + `frontend/src/pages/LoginPage.css`
- **Forgot Password Page (`/forgot-password`):** `frontend/src/pages/ForgotPasswordPage.tsx` + `frontend/src/pages/ForgotPasswordPage.css`
- **Shared Global Setup:** `frontend/index.html` + `frontend/src/index.css`

Use this reference to integrate the shared **Paper & Vermilion** layout, classes, typography, transitions, and responsive rules into additional pages.

---

## 1. Common Design Tokens (CSS Custom Properties)

Both pages declare these **15 identical CSS variables** on their root page container (`.identity-login-page` / `.identity-recovery-page`) with `color-scheme: light`:

```css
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
--border: rgb(26 22 18 / 12%);
--input: rgb(26 22 18 / 16%);

--font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
--font-display: "Instrument Serif", Georgia, serif;
--font-mono: "Geist Mono", ui-monospace, monospace;
```

---

## 2. Common Fonts & Typography Rules

### Font Loading (`frontend/index.html`)
Both pages rely on the Google Fonts stylesheet in `frontend/index.html`:
- `Geist` (`300`, `400`, `500`, `600`)
- `Geist Mono` (`400`, `500`)
- `Instrument Serif` (`regular`, `italic`)

### Global Root Scaling (`frontend/src/index.css`)
- `:root` sets `font: 18px/145% var(--sans);`
- At `@media (max-width: 1024px)`, `:root` scales down to `font-size: 16px;`

### Identical Typography Styles Across Both Pages

| Element | Font Family | Font Size | Weight | Line Height / Letter Spacing | Color & Style |
|---|---|---|---|---|---|
| Brand mark (`O`) | `--font-display` | `27px` | inherited | `line-height: 1` | `--background` (`#faf6ee`) |
| Brand title (`The OS`) | `--font-display` | `20px` | inherited | `line-height: 1.05` | `--foreground` |
| Brand subtitle (`IDENTITY`) | `--font-mono` | `9px` | inherited | `letter-spacing: 0.17em` | `--muted-foreground` |
| Top-right label (`CENTRAL IDENTITY`) & Eyebrows | `--font-mono` | `0.68rem` | `500` | `line-height: 1.5`, `letter-spacing: 0.16em` | `text-transform: uppercase`, `--primary` |
| Left hero `h1` | `--font-display` | `clamp(3.2rem, 6vw, 5.3rem)` | `400` | `line-height: 0.98`, `letter-spacing: -0.045em` | `--foreground` |
| Left hero `h1 em` | `--font-display` (italic) | inherited | `400` | inherited | `--primary` |
| Hero description | `--font-sans` | `1.05rem` | inherited | `line-height: 1.7` | `--muted-foreground` |
| Status dot note | `--font-mono` | `0.68rem` | inherited | `letter-spacing: 0.06em` | `--muted-foreground` |
| Card `h2` | `--font-display` | `2.45rem` | `400` | `line-height: 1.08`, `letter-spacing: -0.025em` | `--foreground` |
| Card subtitle (`> p:last-child`) | `--font-sans` | `0.9rem` | inherited | *(Recovery also sets `1.65`)* | `--muted-foreground` |
| Field `<label>` | `--font-sans` | `0.82rem` | `500` | inherited | `--foreground` |
| Field `<input>` | `--font-sans` | `0.9rem` | inherited | inherited | `--foreground` |
| Error message | `--font-sans` | `0.82rem` | inherited | `line-height: 1.5` | `--destructive` |
| Submit CTA button | `--font-sans` | `0.92rem` | `600` | inherited | `--background` |

---

## 3. Common Backgrounds & Surface Layers

1. **Page Canvas & Radial Vermilion Glow (`.<prefix>-page`):**
   ```css
   background:
     radial-gradient(ellipse at 86% 44%, rgb(214 66 29 / 7%), transparent 42%),
     var(--background);
   ```
2. **64px × 64px Masked Grid Overlay (`.<prefix>-grid`):**
   ```css
   position: absolute;
   z-index: -1;
   inset: 0;
   background-image:
     linear-gradient(to right, rgb(26 22 18 / 4%) 1px, transparent 1px),
     linear-gradient(to bottom, rgb(26 22 18 / 4%) 1px, transparent 1px);
   background-size: 64px 64px;
   mask-image: linear-gradient(to bottom, #000 0%, #000 48%, transparent 100%);
   pointer-events: none;
   ```
3. **Frosted-Paper Card Surface (`.<prefix>-card`):**
   ```css
   padding: clamp(26px, 4vw, 40px);
   border: 1px solid var(--border);
   border-radius: 24px;
   background:
     linear-gradient(180deg, rgb(250 246 238 / 92%), rgb(242 235 221 / 96%));
   box-shadow: 0 18px 48px color-mix(in oklab, #1a1612 9%, transparent);
   backdrop-filter: blur(14px);
   ```
4. **Status Dot Halo (`.<prefix>-note span`):**
   ```css
   width: 7px;
   height: 7px;
   border-radius: 50%;
   background: var(--primary);
   box-shadow: 0 0 0 4px var(--accent);
   ```

---

## 4. Common Structure & Layout Geometry

### Global `#root` Override
Both files break out of `frontend/src/index.css`'s `1126px` centered `#root` frame:
```css
#root:has(.<prefix>-page) {
  width: 100%;
  max-width: none;
  border-inline: 0;
  text-align: left;
}
```

### Shared DOM Skeleton
```tsx
<main className="<prefix>-page">
  <div className="<prefix>-grid" aria-hidden="true" />

  <header className="<prefix>-header">
    <div className="<prefix>-brand"> {/* Link on Login, div on Forgot Password */}
      <span className="<prefix>-brand-mark" aria-hidden="true">O</span>
      <span className="<prefix>-brand-name">
        <span>The OS</span>
        <span>IDENTITY</span>
      </span>
    </div>
    <span className="<prefix>-header-label">CENTRAL IDENTITY</span>
  </header>

  <section className="<prefix>-layout">
    <div className="<prefix>-intro">
      <p className="<prefix>-eyebrow">...</p>
      <h1>
        ...
        <br />
        <em>...</em>
      </h1>
      <p className="<prefix>-description">...</p>
      <div className="<prefix>-note">
        <span aria-hidden="true" />
        ...
      </div>
    </div>

    <div className="<prefix>-card">
      <div className="<prefix>-card-heading">
        <p className="<prefix>-eyebrow">...</p>
        <h2>...</h2>
        <p>...</p>
      </div>

      <form className="<prefix>-form">
        <div className="<prefix>-field">
          <label htmlFor="...">...</label>
          <input id="..." ... />
        </div>
        {/* Optional .<prefix>-error */}
        <button className="<prefix>-submit" type="submit">
          ...
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">...</svg>
        </button>
      </form>
    </div>
  </section>

  <footer className="<prefix>-footer">
    {/* Left item + Right item */}
  </footer>
</main>
```

### Shared Layout Measurements
- **Page Shell (`.<prefix>-page`):** `position: relative; isolation: isolate; display: flex; min-height: 100svh; flex-direction: column; overflow: hidden;`
- **Header & Footer Container:** `position: relative; z-index: 1; display: flex; width: min(100% - 48px, 1120px); align-items: center; justify-content: space-between; margin-inline: auto;`
  - Header: `padding-block: 26px;`
  - Footer: `gap: 16px; padding-block: 20px 24px; color: var(--muted-foreground);`
- **Brand Lockup:** `display: inline-flex; align-items: center; gap: 11px; color: var(--foreground);`
  - Mark: `display: grid; width: 40px; height: 40px; place-items: center; border-radius: 12px; background: var(--primary);`
  - Name: `display: grid; gap: 1px;`
- **Main 2-Column Grid (`.<prefix>-layout`):**
  - `position: relative; display: grid; width: min(100% - 48px, 1040px); flex: 1; align-items: center;`
  - `gap: clamp(40px, 8vw, 112px);`
  - `grid-template-columns: minmax(0, 1fr) minmax(340px, 440px);`
  - `margin: 0 auto; padding-block: 52px 72px;`
- **Intro Spacing:** `h1` (`margin: 20px 0 0`), `description` (`max-width: 470px; margin-top: 24px`), `note` (`display: flex; align-items: center; gap: 10px; margin-top: 30px`)
- **Form & Fields:** `form` (`display: grid; margin-top: 28px`), `field` (`display: grid; gap: 8px`)

---

## 5. Complete Common Class Mapping Table

| Component Role | `LoginPage.css` Class | `ForgotPasswordPage.css` Class | Unified Reusable Class (`os-auth-*`) |
|---|---|---|---|
| Root page shell | `.identity-login-page` | `.identity-recovery-page` | `.os-auth-page` |
| Grid backdrop | `.identity-login-grid` | `.identity-recovery-grid` | `.os-auth-grid` |
| Top header bar | `.identity-login-header` | `.identity-recovery-header` | `.os-auth-header` |
| Brand wrapper | `.identity-brand` | `.identity-recovery-brand` | `.os-brand` |
| Brand "O" badge | `.identity-brand-mark` | `.identity-recovery-brand-mark` | `.os-brand-mark` |
| Brand wordmark | `.identity-brand-name` | `.identity-recovery-brand-name` | `.os-brand-name` |
| Top-right label | `.identity-login-header-label` | `.identity-recovery-header-label` | `.os-auth-eyebrow` |
| Eyebrow label | `.identity-login-eyebrow` | `.identity-recovery-eyebrow` | `.os-auth-eyebrow` |
| 2-column grid | `.identity-login-layout` | `.identity-recovery-layout` | `.os-auth-layout` |
| Left hero block | `.identity-login-intro` | `.identity-recovery-intro` | `.os-auth-intro` |
| Hero paragraph | `.identity-login-description` | `.identity-recovery-description` | `.os-auth-description` |
| Hero status note | `.identity-login-note` | `.identity-recovery-note` | `.os-auth-note` |
| Right glass card | `.identity-login-card` | `.identity-recovery-card` | `.os-auth-card` |
| Card title block | `.identity-login-card-heading` | `.identity-recovery-card-heading` | `.os-auth-card-heading` |
| Form wrapper | `.identity-login-form` | `.identity-recovery-form` | `.os-auth-form` |
| Input group | `.identity-login-field` | `.identity-recovery-field` | `.os-auth-field` |
| Error banner | `.identity-login-error` | `.identity-recovery-error` | `.os-auth-error` |
| Primary CTA | `.identity-login-submit` | `.identity-recovery-submit` | `.os-auth-btn-primary` |
| Loading container | `.identity-login-loading` | `.identity-recovery-loading` | `.os-auth-loading` |
| Bottom footer bar | `.identity-login-footer` | `.identity-recovery-footer` | `.os-auth-footer` |

---

## 6. Common Interactive States, Transitions & Accessibility

1. **Input Styling & Focus Transition:**
   ```css
   width: 100%;
   min-width: 0;
   box-sizing: border-box;
   padding: 12px 14px;
   border: 1px solid var(--input);
   border-radius: 10px;
   outline: none;
   background: rgb(250 246 238 / 82%);
   color: var(--foreground);
   font: inherit;
   font-size: 0.9rem;
   transition:
     border-color 150ms ease,
     box-shadow 150ms ease,
     background-color 150ms ease;
   ```
   - `::placeholder`: `color: color-mix(in oklab, var(--muted-foreground) 70%, transparent);`
   - `:focus-visible`: `border-color: var(--primary); background: var(--background); box-shadow: 0 0 0 3px color-mix(in oklab, var(--primary) 16%, transparent);`
   - `:disabled`: `cursor: not-allowed; opacity: 0.65;`

2. **Error Box:**
   ```css
   padding: 11px 13px;
   border: 1px solid color-mix(in oklab, var(--destructive) 24%, transparent);
   border-radius: 9px;
   background: color-mix(in oklab, var(--destructive) 7%, var(--background));
   color: var(--destructive);
   font-size: 0.82rem;
   line-height: 1.5;
   ```

3. **Primary Submit Button & Hover Lift:**
   ```css
   display: flex;
   min-height: 48px;
   align-items: center;
   justify-content: center;
   gap: 10px;
   padding: 11px 18px;
   border: 1px solid var(--primary);
   border-radius: 10px;
   background: var(--primary);
   color: var(--background);
   cursor: pointer;
   font: inherit;
   font-size: 0.92rem;
   font-weight: 600;
   transition:
     background-color 150ms ease,
     box-shadow 150ms ease,
     transform 150ms ease;
   ```
   - `svg`: `width: 18px; height: 18px;`
   - `:hover:not(:disabled)`: `transform: translateY(-1px); background: var(--primary-deep); box-shadow: 0 10px 24px -14px color-mix(in oklab, var(--primary) 70%, transparent);`
   - `:disabled`: `cursor: not-allowed; opacity: 0.6;`

4. **Inline Action Links:**
   - Normal: `color: var(--primary-deep); font-weight: 500; text-decoration: underline; text-decoration-color: color-mix(in oklab, var(--primary) 38%, transparent);`
   - Hover: `color: var(--primary); text-decoration-color: currentColor;`

5. **Focus-Visible Outline (Keyboard Accessibility):**
   ```css
   .<prefix>-page a:focus-visible,
   .<prefix>-page button:focus-visible {
     outline: 3px solid var(--primary);
     outline-offset: 3px;
   }
   ```

---

## 7. Common `@media` Queries (Responsive & Reduced Motion)

Both CSS files declare the exact same three `@media` blocks:

### 1. Root Font-Size Media Query (`frontend/src/index.css`)
```css
@media (max-width: 1024px) {
  :root {
    font-size: 16px;
  }
}
```

### 2. Tablet / Small Desktop (`@media (max-width: 800px)`)
```css
@media (max-width: 800px) {
  .<prefix>-layout {
    width: min(100% - 40px, 520px);
    grid-template-columns: 1fr;
    gap: 32px;
    padding-block: 38px 56px;
  }

  .<prefix>-intro h1 {
    font-size: clamp(3rem, 10vw, 4.2rem);
  }

  .<prefix>-description {
    margin-top: 16px;
    font-size: 0.98rem;
  }

  .<prefix>-note {
    margin-top: 20px;
  }
}
```

### 3. Mobile (`@media (max-width: 480px)`)
```css
@media (max-width: 480px) {
  .<prefix>-header,
  .<prefix>-footer {
    width: calc(100% - 36px);
  }

  .<prefix>-header {
    padding-block: 18px;
  }

  .<prefix>-header-label {
    font-size: 0.56rem;
    letter-spacing: 0.1em;
  }

  .<prefix>-layout {
    width: calc(100% - 36px);
    gap: 27px;
    padding-block: 28px 40px;
  }

  .<prefix>-card {
    padding: 24px 20px;
    border-radius: 18px;
  }

  .<prefix>-footer {
    align-items: flex-start;
  }
}
```

### 4. Reduced Motion (`@media (prefers-reduced-motion: reduce)`)
```css
@media (prefers-reduced-motion: reduce) {
  .<prefix>-page *,
  .<prefix>-page *::before,
  .<prefix>-page *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
```
*(Note: pages with a loading spinner such as Forgot Password also include `animation-duration: 1.6s;` on the spinner inside `prefers-reduced-motion`.)*

---

## 8. Quick Reference: Minor Differences to Parameterize When Reusing

When extracting this into a shared stylesheet + shell component for new pages, only these items vary per page:
1. **Card height:** `ForgotPasswordPage.css` adds `min-height: 606px` (`542px` at `<= 480px`) to prevent height jumps between form/loading/success views; `LoginPage.css` auto-sizes.
2. **Footer font:** `LoginPage.css` uses `--font-sans` (`0.72rem`, `0.65rem` mobile) with a `<Link>`; `ForgotPasswordPage.css` uses `--font-mono` (`0.65rem`, `0.58rem` mobile, `letter-spacing: 0.08em`) with `<span>`.
3. **Minor spacing tweaks:** `LoginPage` uses `gap: 19px` on the form and `margin: 8px 0 5px` on card `h2`; `ForgotPasswordPage` uses `gap: 20px`, `margin: 8px 0 8px`, and `line-height: 1.65` on the card subtitle.
4. **Page-specific card internals:**
   - **Login only:** `.identity-login-label-row`, `.identity-login-password` (inline `Show`/`Hide` button), `.identity-login-switch-notice`, `.identity-login-divider`, `.identity-login-create`, `.identity-login-verification`.
   - **Forgot Password only:** `.identity-recovery-spinner` (`@keyframes identity-recovery-spin`), `.identity-recovery-mail-icon`, `.identity-recovery-success-note`, `.identity-recovery-back`, `.identity-recovery-back-link`.
