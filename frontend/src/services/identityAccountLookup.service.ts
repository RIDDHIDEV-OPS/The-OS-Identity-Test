import { resolveIdentityApiUrl } from "../utils/apiUrl";

interface AccountLookupResponse {
  exists: boolean;
}

export async function identityAccountExists(
  email: string
): Promise<boolean> {
  const apiUrl = resolveIdentityApiUrl();

  if (!apiUrl) {
    throw new Error("The Identity API URL is not configured.");
  }

  const response = await fetch(
    new URL("/auth/account-exists", apiUrl),
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
    }
  );

  if (!response.ok) {
    throw new Error("The account lookup request failed.");
  }

  const result: unknown = await response.json();

  if (
    typeof result !== "object" ||
    result === null ||
    typeof (result as AccountLookupResponse).exists !== "boolean"
  ) {
    throw new Error("The account lookup response was invalid.");
  }

  return (result as AccountLookupResponse).exists;
}
