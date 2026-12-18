import { Link } from "react-router-dom";
import "./LandingPage.css";

const connectedApps = ["App A", "App B", "App C"];

function BrandMark() {
  return (
    <Link
      className="flex items-center gap-3 text-ink no-underline"
      to="/"
      aria-label="The OS Identity home"
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-vermilion font-display text-2xl leading-none text-paper">
        O
      </span>
      <span className="grid leading-tight">
        <span className="font-display text-xl">The OS</span>
        <span className="font-mono text-[0.62rem] tracking-[0.17em] text-espresso">
          IDENTITY
        </span>
      </span>
    </Link>
  );
}

function IdentityDiagram() {
  return (
    <div
      className="landing-paper-shadow relative z-10 rounded-3xl border border-line bg-card p-5 sm:p-8"
      role="img"
      aria-label="One shared identity connects multiple apps"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">THE IDENTITY LAYER</p>
          <h2 className="mt-2 font-display text-3xl leading-tight text-ink sm:text-4xl">
            One shared identity
          </h2>
        </div>
        <span className="whitespace-nowrap rounded-full border border-line bg-paper px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-espresso">
          Cross-domain
        </span>
      </div>

      <div className="relative mt-8">
        <div className="relative z-10 mx-auto flex w-fit items-center gap-3 rounded-2xl border border-vermilion/20 bg-paper px-5 py-3">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 place-items-center rounded-full bg-peach text-vermilion"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <path
                d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7 8a7 7 0 0 0-14 0"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.7"
              />
            </svg>
          </span>
          <span>
            <span className="block font-medium text-ink">Your user</span>
            <span className="block text-sm text-espresso">One sign-in</span>
          </span>
        </div>

        <svg
          aria-hidden="true"
          className="mx-auto -my-1 block h-14 w-full max-w-[25rem] text-vermilion/35"
          viewBox="0 0 400 56"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M200 0v15M200 15C200 35 65 24 65 56M200 15v41M200 15c0 20 135 9 135 41"
            stroke="currentColor"
            strokeDasharray="4 5"
            strokeWidth="1.5"
          />
        </svg>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {connectedApps.map((app) => (
            <div
              className="rounded-xl border border-line bg-paper p-3 text-center sm:p-4"
              key={app}
            >
              <span
                aria-hidden="true"
                className="mx-auto grid h-8 w-8 place-items-center rounded-lg border border-line bg-secondary font-mono text-xs text-ink"
              >
                {app.slice(-1)}
              </span>
              <span className="mt-2 block text-xs font-medium text-ink sm:text-sm">
                {app}
              </span>
              <span className="mt-1 block whitespace-nowrap font-mono text-[0.58rem] uppercase tracking-[0.08em] text-espresso">
                Connected app
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-espresso">
          Shared sign-in experience
        </span>
        <span className="rounded-full bg-peach px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-brick">
          Coordinated sign-out · in development
        </span>
      </div>
    </div>
  );
}

function LandingPage() {
  return (
    <main className="landing-page min-h-screen overflow-hidden bg-paper text-ink">
      <div className="relative isolate">
        <div aria-hidden="true" className="landing-grid pointer-events-none absolute inset-0" />

        <header className="relative mx-auto flex max-w-7xl items-center justify-between gap-5 px-6 py-6 sm:px-8 lg:px-12">
          <BrandMark />
          <nav aria-label="Main navigation" className="flex items-center gap-4 sm:gap-8">
            <a
              className="hidden text-sm text-espresso no-underline transition-colors hover:text-ink sm:inline"
              href="#how-it-works"
            >
              How it works
            </a>
            <a
              className="hidden text-sm text-espresso no-underline transition-colors hover:text-ink sm:inline"
              href="#benefits"
            >
              Why shared identity
            </a>
            <Link
              className="rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium text-ink no-underline transition-colors hover:border-vermilion hover:text-vermilion focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
              to="/login"
            >
              Sign in
            </Link>
          </nav>
        </header>

        <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-12 sm:px-8 sm:pb-24 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-12 lg:pb-28 lg:pt-20">
          <div className="relative z-10">
            <p className="eyebrow">CROSS-DOMAIN IDENTITY FOR CONNECTED PRODUCTS</p>
            <h1 className="mt-6 max-w-3xl font-display text-5xl leading-[0.98] tracking-[-0.045em] text-ink sm:text-6xl lg:text-7xl">
              One sign-in.
              <br />
              Your whole <em className="text-vermilion">ecosystem.</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-espresso sm:text-xl">
              Give people one consistent identity across your connected apps.
              Reduce repeated login prompts and the friction that drives
              sign-in drop-off.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-vermilion px-6 py-3 font-medium text-paper no-underline transition-colors hover:bg-brick focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                href="#how-it-works"
              >
                See how it works
                <svg aria-hidden="true" className="ml-2 h-4 w-4" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M4 10h12m-5-5 5 5-5 5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.6"
                  />
                </svg>
              </a>
              <Link
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-card px-6 py-3 font-medium text-ink no-underline transition-colors hover:border-vermilion hover:text-vermilion focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                to="/login"
              >
                Sign in to Identity
              </Link>
            </div>
            <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.68rem] uppercase tracking-[0.09em] text-espresso">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-vermilion" />
              Single sign-in
              <span aria-hidden="true">·</span>
              Coordinated sign-out in development
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
            <div
              aria-hidden="true"
              className="landing-orbit pointer-events-none absolute -inset-5 z-0 rounded-[2rem]"
            />
            <IdentityDiagram />
            <p className="mt-4 text-center text-xs text-espresso">
              A shared identity layer for participating apps in your ecosystem.
            </p>
          </div>
        </section>
      </div>

      <section
        className="border-y border-line bg-card/70 px-6 py-16 sm:px-8 sm:py-20 lg:px-12"
        id="benefits"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="eyebrow">LESS FRICTION, MORE FLOW</p>
            <h2 className="mt-4 font-display text-4xl leading-tight tracking-[-0.03em] text-ink sm:text-5xl">
              Don’t make users start over at every domain.
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-espresso">
              Each extra sign-in is another interruption in the journey. A
              shared identity helps people move between the products they
              already use in your ecosystem.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-line bg-paper p-6 sm:p-7">
              <span className="font-mono text-xs tracking-[0.16em] text-vermilion">01 / CONTINUITY</span>
              <h3 className="mt-5 font-display text-2xl text-ink">Keep the journey moving</h3>
              <p className="mt-3 text-sm leading-relaxed text-espresso">
                Reduce repeat authentication steps as people move between
                participating apps.
              </p>
            </article>
            <article className="rounded-2xl border border-line bg-paper p-6 sm:p-7">
              <span className="font-mono text-xs tracking-[0.16em] text-vermilion">02 / CONSISTENCY</span>
              <h3 className="mt-5 font-display text-2xl text-ink">One identity across apps</h3>
              <p className="mt-3 text-sm leading-relaxed text-espresso">
                Give users a familiar account experience across the platforms
                in your ecosystem.
              </p>
            </article>
            <article className="rounded-2xl border border-line bg-paper p-6 sm:p-7">
              <span className="font-mono text-xs tracking-[0.16em] text-vermilion">03 / CONTROL</span>
              <h3 className="mt-5 font-display text-2xl text-ink">A clearer session story</h3>
              <p className="mt-3 text-sm leading-relaxed text-espresso">
                Build toward coordinated sign-out so users can end connected
                sessions with confidence.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="px-6 py-16 sm:px-8 sm:py-20 lg:px-12" id="how-it-works">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow">HOW IT WORKS</p>
            <h2 className="mt-4 font-display text-4xl leading-tight tracking-[-0.03em] text-ink sm:text-5xl">
              One identity.
              <br />
              Connected experiences.
            </h2>
            <p className="mt-4 max-w-lg leading-relaxed text-espresso">
              Connect your apps to a shared sign-in experience, while keeping
              each app’s own product journey intact.
            </p>
          </div>

          <ol className="grid gap-3">
            <li className="flex gap-5 rounded-2xl border border-line bg-card p-5 sm:p-6">
              <span className="font-display text-3xl text-vermilion">01</span>
              <div>
                <h3 className="font-medium text-ink">Connect your apps</h3>
                <p className="mt-1 text-sm leading-relaxed text-espresso">
                  Set up participating products to use the shared identity
                  service.
                </p>
              </div>
            </li>
            <li className="flex gap-5 rounded-2xl border border-line bg-card p-5 sm:p-6">
              <span className="font-display text-3xl text-vermilion">02</span>
              <div>
                <h3 className="font-medium text-ink">Users sign in once</h3>
                <p className="mt-1 text-sm leading-relaxed text-espresso">
                  Give users a consistent authentication step across connected
                  domains.
                </p>
              </div>
            </li>
            <li className="flex gap-5 rounded-2xl border border-line bg-card p-5 sm:p-6">
              <span className="font-display text-3xl text-vermilion">03</span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-medium text-ink">Coordinate sign-out</h3>
                  <span className="rounded-full bg-peach px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-brick">
                    In development
                  </span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-espresso">
                  Extend the shared experience to ending sessions across
                  participating apps.
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <footer className="border-t border-line bg-secondary/60 px-6 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <BrandMark />
          <p className="text-sm text-espresso">
            A more connected sign-in experience for your ecosystem.
          </p>
          <Link
            className="text-sm font-medium text-ink underline decoration-vermilion/50 underline-offset-4 hover:text-vermilion"
            to="/login"
          >
            Sign in
          </Link>
        </div>
      </footer>
    </main>
  );
}

export default LandingPage;
