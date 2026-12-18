import type { ReactNode } from "react";

export interface SplitLayoutProps {
  brandHref?: string;
  brandSlot?: ReactNode;
  brandTitle?: string;
  brandSubtitle?: string;
  brandMark?: string;
  headerLabel?: string;
  eyebrow: string;
  headline: string;
  headlineAccent?: string;
  description: string;
  statusNote?: string;
  cardTall?: boolean;
  centered?: boolean;
  footerLeft?: ReactNode;
  footerRight?: ReactNode;
  monoFooter?: boolean;
  children: ReactNode;
}

export function SplitLayout({
  brandHref,
  brandSlot,
  brandTitle = "The OS",
  brandSubtitle = "IDENTITY",
  brandMark = "O",
  headerLabel = "CENTRAL IDENTITY",
  eyebrow,
  headline,
  headlineAccent,
  description,
  statusNote,
  cardTall = false,
  centered = false,
  footerLeft = "THE OS IDENTITY",
  footerRight = "One sign-in across your connected apps",
  monoFooter = false,
  children,
}: SplitLayoutProps) {
  const brandContent = (
    <>
      <span className="os-brand-mark" aria-hidden="true">
        {brandMark}
      </span>
      <span className="os-brand-name">
        <span>{brandTitle}</span>
        <span>{brandSubtitle}</span>
      </span>
    </>
  );

  return (
    <main className="os-page">
      <div className="os-grid-bg" aria-hidden="true" />

      <header className="os-shell-header">
        {brandSlot ? (
          brandSlot
        ) : brandHref ? (
          <a
            className="os-brand"
            href={brandHref}
            aria-label={`${brandTitle} ${brandSubtitle} home`}
          >
            {brandContent}
          </a>
        ) : (
          <div
            className="os-brand"
            aria-label={`${brandTitle} ${brandSubtitle}`}
          >
            {brandContent}
          </div>
        )}
        {headerLabel && <span className="os-eyebrow">{headerLabel}</span>}
      </header>

      <section
        className={`os-split-layout${
          centered ? " os-split-layout--centered" : ""
        }`}
      >
        {!centered && (
          <div className="os-split-intro">
            <p className="os-eyebrow">{eyebrow}</p>
            <h1>
              {headline}
              {headlineAccent && (
                <>
                  <br />
                  <em>{headlineAccent}</em>
                </>
              )}
            </h1>
            <p className="os-split-description">{description}</p>
            {statusNote && (
              <div className="os-dot-note os-split-note">
                <span className="os-dot-note-indicator" aria-hidden="true" />
                {statusNote}
              </div>
            )}
          </div>
        )}

        <div className={`os-card${cardTall ? " os-card--tall" : ""}`}>
          {children}
        </div>
      </section>

      <footer
        className={`os-shell-footer${
          monoFooter ? " os-shell-footer--mono" : ""
        }`}
      >
        <span>{footerLeft}</span>
        <span>{footerRight}</span>
      </footer>
    </main>
  );
}
