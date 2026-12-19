import type { User } from "@supabase/supabase-js";

const STORAGE_KEY = "the-os-identity-remembered-accounts";

export interface RememberedAccount {
  userId: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
}

export function getSafeAvatarUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  ) {
    return trimmed;
  }
  return undefined;
}

function isRememberedAccount(
  value: unknown
): value is RememberedAccount {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const account = value as Record<string, unknown>;

  return (
    typeof account.userId === "string" &&
    account.userId.length > 0 &&
    typeof account.email === "string" &&
    account.email.length > 0 &&
    typeof account.displayName === "string" &&
    (account.avatarUrl === undefined || typeof account.avatarUrl === "string")
  );
}

export function getRememberedAccounts(): RememberedAccount[] {
  const storedValue = window.localStorage.getItem(STORAGE_KEY);

  if (storedValue === null) {
    return [];
  }

  let parsedValue: unknown;

  try {
    parsedValue = JSON.parse(storedValue);
  } catch {
    throw new Error("Saved account list is not valid JSON.");
  }

  if (
    !Array.isArray(parsedValue) ||
    !parsedValue.every(isRememberedAccount)
  ) {
    throw new Error("Saved account list has an invalid format.");
  }

  return parsedValue;
}

export function rememberAccount(user: User): RememberedAccount[] {
  const email = user.email?.trim();

  if (!email) {
    throw new Error("This identity does not have an email address.");
  }

  const metadata = user.user_metadata;
  const firstName =
    typeof metadata.first_name === "string"
      ? metadata.first_name.trim()
      : "";
  const lastName =
    typeof metadata.last_name === "string"
      ? metadata.last_name.trim()
      : "";
  const displayName =
    [firstName, lastName].filter(Boolean).join(" ") ||
    email.split("@")[0];
  const avatarUrl =
    getSafeAvatarUrl(metadata.avatar_url) ??
    getSafeAvatarUrl(metadata.picture);
  const accounts = getRememberedAccounts().filter(
    (account) => account.userId !== user.id
  );

  const updatedAccounts = [
    {
      userId: user.id,
      email,
      displayName,
      ...(avatarUrl ? { avatarUrl } : {}),
    },
    ...accounts,
  ];

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedAccounts)
  );

  return updatedAccounts;
}

export function forgetAccount(userId: string): RememberedAccount[] {
  const updatedAccounts = getRememberedAccounts().filter(
    (account) => account.userId !== userId
  );

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedAccounts)
  );

  return updatedAccounts;
}
