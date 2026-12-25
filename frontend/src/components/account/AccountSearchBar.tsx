import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SearchIcon } from "@os/design-system";
import type { ConnectedApp } from "../../services/connectedApps.service";
import {
  ACCOUNT_NAV_ITEMS,
  INTERACT_NAV_ITEMS,
  getConnectedAppDisplayName,
} from "./accountTypes";
import type { AccountSectionId } from "./accountTypes";
import { SectionIcon } from "./AccountIcons";

interface AccountSearchBarProps {
  connectedApps: ConnectedApp[] | null;
  onNavigate: (section: AccountSectionId) => void;
  onLogout: () => Promise<void>;
}

interface PaletteItem {
  id: string;
  group: "Account sections" | "Quick actions" | "Connected apps";
  title: string;
  subtitle: string;
  category: string;
  iconSection: AccountSectionId;
  keywords: string[];
  run: () => void;
}

export function AccountSearchBar({
  connectedApps,
  onNavigate,
  onLogout,
}: AccountSearchBarProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const shortcutLabel = useMemo(() => {
    if (
      typeof navigator !== "undefined" &&
      /Mac|iPhone|iPad/i.test(navigator.platform)
    ) {
      return "⌘K";
    }
    return "Ctrl K";
  }, []);

  const allItems = useMemo<PaletteItem[]>(() => {
    const sections: PaletteItem[] = [
      ...ACCOUNT_NAV_ITEMS.map((item) => ({
        id: `section-${item.id}`,
        group: "Account sections" as const,
        title: item.label,
        subtitle: item.description,
        category: "Section",
        iconSection: item.id,
        keywords: item.keywords,
        run: () => onNavigate(item.id),
      })),
      ...INTERACT_NAV_ITEMS.map((item) => ({
        id: `interact-${item.id}`,
        group: "Account sections" as const,
        title: item.label,
        subtitle: item.description,
        category: "Interact",
        iconSection: item.id,
        keywords: item.keywords,
        run: () => onNavigate(item.id),
      })),
      {
        id: "interact-chats",
        group: "Account sections" as const,
        title: "Messages & Chats",
        subtitle: "Conversations, phone calls, and status updates",
        category: "Interact",
        iconSection: "chats",
        keywords: ["chats", "messages", "dm", "phone", "status"],
        run: () => onNavigate("chats"),
      },
    ];

    const quickActions: PaletteItem[] = [
      {
        id: "action-photo",
        group: "Quick actions",
        title: "Upload or change profile photo",
        subtitle: "Set your profile image across The OS Identity",
        category: "Action",
        iconSection: "personal",
        keywords: ["photo", "avatar", "image", "picture", "upload", "profile"],
        run: () => onNavigate("personal"),
      },
      {
        id: "action-mfa",
        group: "Quick actions",
        title: "Set up 2-Step Verification (TOTP)",
        subtitle: "Enroll an authenticator app for extra security",
        category: "Action",
        iconSection: "security",
        keywords: ["2fa", "mfa", "totp", "authenticator", "qr", "security"],
        run: () => onNavigate("security"),
      },
      {
        id: "action-password",
        group: "Quick actions",
        title: "Change or reset password",
        subtitle: "Update your password or send a reset link",
        category: "Action",
        iconSection: "password",
        keywords: ["password", "change", "reset", "forgot"],
        run: () => onNavigate("password"),
      },
      {
        id: "action-switch",
        group: "Quick actions",
        title: "Switch or add another account",
        subtitle: "Open the account chooser to switch profiles",
        category: "Action",
        iconSection: "sessions",
        keywords: ["switch", "account", "chooser", "add", "profile"],
        run: () => navigate("/account-chooser?switch_account=1"),
      },
      {
        id: "action-consent",
        group: "Quick actions",
        title: "Manage legal consent preferences",
        subtitle: "Review Terms, Privacy Notice, and optional choices",
        category: "Action",
        iconSection: "privacy",
        keywords: ["consent", "terms", "privacy", "legal", "policy"],
        run: () => navigate("/consent?mode=manage"),
      },
      {
        id: "action-signout",
        group: "Quick actions",
        title: "Sign out of current session",
        subtitle: "End your active session on this browser",
        category: "Action",
        iconSection: "sessions",
        keywords: ["sign out", "logout", "exit", "session"],
        run: () => {
          void onLogout();
        },
      },
    ];

    const appItems: PaletteItem[] = (connectedApps ?? []).map((app) => {
      const name = getConnectedAppDisplayName(app.client_name);
      return {
        id: `app-${app.client_id}`,
        group: "Connected apps",
        title: name,
        subtitle: `${app.revoked_at ? "Disconnected" : "Connected"} · ${app.session_state}`,
        category: "App",
        iconSection: "apps",
        keywords: [name.toLowerCase(), app.scopes.toLowerCase()],
        run: () => onNavigate("apps"),
      };
    });

    return [...sections, ...quickActions, ...appItems];
  }, [connectedApps, navigate, onLogout, onNavigate]);

  const filteredItems = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return allItems;

    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(term) ||
        item.subtitle.toLowerCase().includes(term) ||
        item.keywords.some((kw) => kw.includes(term))
    );
  }, [allItems, query]);

  const groupedItems = useMemo(() => {
    const groups: Array<{ label: PaletteItem["group"]; items: PaletteItem[] }> = [];
    const order: PaletteItem["group"][] = [
      "Account sections",
      "Quick actions",
      "Connected apps",
    ];

    for (const label of order) {
      const items = filteredItems.filter((item) => item.group === label);
      if (items.length > 0) {
        groups.push({ label, items });
      }
    }
    return groups;
  }, [filteredItems]);

  const activeIndex =
    filteredItems.length === 0
      ? -1
      : Math.min(Math.max(highlightedIndex, 0), filteredItems.length - 1);

  useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
        setHighlightedIndex(0);
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        setOpen(false);
        setQuery("");
      }
    }

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    if (open && activeIndex >= 0) {
      itemRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, open]);

  function openPalette() {
    setOpen(true);
    setHighlightedIndex(0);
  }

  function closePalette() {
    setOpen(false);
    setQuery("");
    setHighlightedIndex(0);
  }

  function runItem(item: PaletteItem) {
    closePalette();
    item.run();
  }

  let runningIndex = -1;

  return (
    <>
      <button
        type="button"
        className="os-account-search-trigger"
        onClick={openPalette}
        aria-label="Search The OS Account"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <SearchIcon className="os-account-search-icon" />
        <span className="os-account-search-placeholder">Search</span>
        <kbd className="os-account-search-kbd">{shortcutLabel}</kbd>
      </button>

      {open && (
        <div
          className="os-cmdk-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closePalette();
            }
          }}
        >
          <div
            className="os-cmdk-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Search The OS Account"
          >
            <div className="os-cmdk-input-row">
              <SearchIcon className="os-cmdk-search-icon" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="os-cmdk-listbox"
                aria-activedescendant={
                  activeIndex >= 0 ? `os-cmdk-opt-${activeIndex}` : undefined
                }
                aria-autocomplete="list"
                className="os-cmdk-input"
                placeholder="Search..."
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setHighlightedIndex(0);
                }}
                onKeyDown={(event) => {
                  if (filteredItems.length === 0) {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      closePalette();
                    }
                    return;
                  }

                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setHighlightedIndex((prev) =>
                      prev < filteredItems.length - 1 ? prev + 1 : 0
                    );
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setHighlightedIndex((prev) =>
                      prev <= 0 ? filteredItems.length - 1 : prev - 1
                    );
                  } else if (event.key === "Enter") {
                    event.preventDefault();
                    if (activeIndex >= 0 && filteredItems[activeIndex]) {
                      runItem(filteredItems[activeIndex]);
                    }
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    closePalette();
                  }
                }}
              />
              <button
                type="button"
                className="os-cmdk-esc"
                onClick={closePalette}
                aria-label="Close search"
              >
                esc
              </button>
            </div>

            <div id="os-cmdk-listbox" className="os-cmdk-list" role="listbox">
              {groupedItems.length === 0 ? (
                <p className="os-cmdk-empty">
                  No matching sections or actions for &ldquo;{query.trim()}&rdquo;.
                </p>
              ) : (
                groupedItems.map((group) => (
                  <div key={group.label} className="os-cmdk-group">
                    <div className="os-cmdk-group-label">{group.label}</div>
                    {group.items.map((item) => {
                      runningIndex += 1;
                      const currentIdx = runningIndex;
                      const isHighlighted = currentIdx === activeIndex;

                      return (
                        <button
                          key={item.id}
                          ref={(el) => {
                            itemRefs.current[currentIdx] = el;
                          }}
                          id={`os-cmdk-opt-${currentIdx}`}
                          type="button"
                          role="option"
                          aria-selected={isHighlighted}
                          className={`os-cmdk-item${
                            isHighlighted ? " is-highlighted" : ""
                          }`}
                          onMouseEnter={() => setHighlightedIndex(currentIdx)}
                          onClick={() => runItem(item)}
                        >
                          <SectionIcon
                            section={item.iconSection}
                            className="os-cmdk-item-icon"
                          />
                          <span className="os-cmdk-item-title">{item.title}</span>
                          <span className="os-cmdk-item-category">
                            {item.category}
                          </span>
                          {isHighlighted && (
                            <span className="os-cmdk-return" aria-hidden="true">
                              ↵
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
