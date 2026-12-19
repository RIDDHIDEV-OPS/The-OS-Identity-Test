import { resolveIdentityApiUrl } from "../utils/apiUrl";

export interface ConnectedApp {
  client_id: string;
  client_name: string;
  client_uri: string | null;
  scopes: string;
  granted_at: string;
  revoked_at: string | null;
  session_state: "active" | "idle" | "offline";
}

interface ConnectedAppsResponse {
  apps: ConnectedApp[];
}

function isConnectedApp(value: unknown): value is ConnectedApp {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const app = value as Record<string, unknown>;

  return (
    typeof app.client_id === "string" &&
    typeof app.client_name === "string" &&
    (typeof app.client_uri === "string" ||
      app.client_uri === null) &&
    typeof app.scopes === "string" &&
    typeof app.granted_at === "string" &&
    (typeof app.revoked_at === "string" ||
      app.revoked_at === null) &&
    (app.session_state === "active" ||
      app.session_state === "idle" ||
      app.session_state === "offline")
  );
}

export async function getConnectedApps(
  accessToken: string
): Promise<ConnectedApp[]> {
  const apiUrl = resolveIdentityApiUrl();

  if (!apiUrl) {
    throw new Error("The Identity API URL is not configured.");
  }

  const response = await fetch(
    new URL("/auth/connected-apps", apiUrl),
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
    }
  );

  if (!response.ok) {
    throw new Error("Unable to load connected apps.");
  }

  const result: unknown = await response.json();

  if (
    typeof result !== "object" ||
    result === null ||
    !Array.isArray((result as ConnectedAppsResponse).apps) ||
    !(result as ConnectedAppsResponse).apps.every(isConnectedApp)
  ) {
    throw new Error("The connected apps response was invalid.");
  }

  return (result as ConnectedAppsResponse).apps;
}

export function getSafeAppUrl(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);

    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}
