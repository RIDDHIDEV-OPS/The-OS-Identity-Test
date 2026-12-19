const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * Resolves the Identity API base URL, falling back to the current origin
 * when deployed on a public host with an empty or loopback VITE_API_URL.
 */
export function resolveIdentityApiUrl(): string {
  const configured = import.meta.env.VITE_API_URL?.trim();
  const browserOrigin =
    typeof window !== "undefined" ? window.location.origin : "";
  const browserHost =
    typeof window !== "undefined" ? window.location.hostname : "";

  if (!configured) {
    return browserOrigin;
  }

  try {
    const parsed = new URL(configured);

    if (
      browserOrigin &&
      !LOOPBACK_HOSTS.has(browserHost) &&
      LOOPBACK_HOSTS.has(parsed.hostname)
    ) {
      return browserOrigin;
    }

    return parsed.toString();
  } catch {
    return browserOrigin;
  }
}
