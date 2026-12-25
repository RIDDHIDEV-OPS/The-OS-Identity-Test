export type AccountSectionId =
  | "personal"
  | "security"
  | "password"
  | "apps"
  | "sessions"
  | "privacy"
  | "contacts"
  | "inbox"
  | "calendar"
  | "chats";

export type InteractSectionId = "contacts" | "inbox" | "calendar";

export function isFullWorkspaceSection(section: AccountSectionId): boolean {
  return (
    section === "contacts" ||
    section === "inbox" ||
    section === "calendar" ||
    section === "chats"
  );
}

export type TimeDisplayMode = "local" | "utc";

export interface AccountNavEntry {
  id: AccountSectionId;
  label: string;
  description: string;
  keywords: string[];
  tone: "vermilion" | "sage" | "cobalt" | "amber" | "plum" | "teal";
}

export const INTERACT_NAV_ITEMS: readonly AccountNavEntry[] = [
  {
    id: "contacts",
    label: "Contacts",
    description: "People, teammates, and directory connections across The OS",
    keywords: ["contacts", "people", "directory", "interact", "teammates"],
    tone: "cobalt",
  },
  {
    id: "inbox",
    label: "Inbox",
    description: "Messages, invitations, and account notifications",
    keywords: ["inbox", "messages", "notifications", "interact", "mail"],
    tone: "vermilion",
  },
  {
    id: "calendar",
    label: "Calendar",
    description: "Upcoming events, schedules, and reminders",
    keywords: ["calendar", "schedule", "events", "meetings", "interact"],
    tone: "sage",
  },
];

export const ACCOUNT_NAV_ITEMS: readonly AccountNavEntry[] = [
  {
    id: "personal",
    label: "Personal info",
    description: "Edit your photo, name, email address, and identity ID",
    keywords: ["name", "email", "personal", "identity", "id", "timezone", "created", "photo", "avatar"],
    tone: "sage",
  },
  {
    id: "security",
    label: "Security & sign-in",
    description: "Two-factor authentication, assurance level, and providers",
    keywords: ["security", "mfa", "2fa", "totp", "authenticator", "aal1", "aal2", "sign-in"],
    tone: "cobalt",
  },
  {
    id: "password",
    label: "Password",
    description: "Change your password or send a reset link",
    keywords: ["password", "reset", "credentials", "change password"],
    tone: "amber",
  },
  {
    id: "apps",
    label: "Connected apps",
    description: "Apps and profiles authorized across The OS ecosystem",
    keywords: ["apps", "connected", "ecosystem", "oauth", "permissions", "scopes"],
    tone: "teal",
  },
  {
    id: "sessions",
    label: "Sessions & devices",
    description: "Active browser session, global sign-out, and saved profiles",
    keywords: ["sessions", "devices", "browser", "sign out", "logout", "remembered", "profiles"],
    tone: "plum",
  },
  {
    id: "privacy",
    label: "Data & privacy",
    description: "Legal consent preferences and policy choices",
    keywords: ["privacy", "data", "consent", "terms"],
    tone: "vermilion",
  },
];

export function formatAccountDate(
  value?: string | null,
  mode: TimeDisplayMode = "local"
): string {
  if (!value) return "Unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return mode === "utc"
    ? `${date.toLocaleString(undefined, { timeZone: "UTC" })} UTC`
    : date.toLocaleString();
}

export function getConnectedAppDisplayName(name: string): string {
  const appName = name
    .replace(/\s*[—–-]\s*Supabase Auth\s*$/i, "")
    .trim();

  return appName || name;
}

export function describeCurrentBrowser(): string {
  if (typeof navigator === "undefined") return "Current browser";

  const ua = navigator.userAgent;
  const browser = ua.includes("Edg/")
    ? "Microsoft Edge"
    : ua.includes("Chrome/")
      ? "Google Chrome"
      : ua.includes("Firefox/")
        ? "Mozilla Firefox"
        : ua.includes("Safari/")
          ? "Safari"
          : "Web Browser";

  const os = ua.includes("Windows")
    ? "Windows"
    : ua.includes("Mac OS X")
      ? "macOS"
      : ua.includes("Linux")
        ? "Linux"
        : ua.includes("Android")
          ? "Android"
          : ua.includes("iPhone") || ua.includes("iPad")
            ? "iOS"
            : "Desktop";

  return `${browser} on ${os}`;
}

export async function processAvatarImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file (PNG, JPG, WebP, or GIF).");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Image must be smaller than 10 MB.");
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Could not read image file."));
      element.src = objectUrl;
    });

    const size = 160;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Unable to process image in this browser.");
    }

    const srcSize = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - srcSize) / 2;
    const sy = (img.naturalHeight - srcSize) / 2;
    ctx.drawImage(img, sx, sy, srcSize, srcSize, 0, 0, size, size);

    const webp = canvas.toDataURL("image/webp", 0.82);
    if (webp.startsWith("data:image/webp")) {
      return webp;
    }
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
