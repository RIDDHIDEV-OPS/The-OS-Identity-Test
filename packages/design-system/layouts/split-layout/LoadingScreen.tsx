export interface LoadingScreenProps {
  message?: string;
  brandMark?: string;
  showSpinner?: boolean;
}

export function LoadingScreen({
  message = "Checking your sign-in status...",
  brandMark = "O",
  showSpinner = true,
}: LoadingScreenProps) {
  return (
    <main className="os-page">
      <div className="os-grid-bg" aria-hidden="true" />
      <div className="os-loading-screen" role="status">
        <span
          className="os-brand-mark os-brand-mark--lg"
          aria-hidden="true"
        >
          {brandMark}
        </span>
        {showSpinner && <span className="os-spinner" aria-hidden="true" />}
        <p>{message}</p>
      </div>
    </main>
  );
}
