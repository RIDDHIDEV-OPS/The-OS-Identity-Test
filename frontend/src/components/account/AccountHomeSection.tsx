import { useMemo, useState } from "react";
import { CloseIcon, SearchIcon } from "@os/design-system";
import type { ConnectedApp } from "../../services/connectedApps.service";
import {
  ACCOUNT_NAV_ITEMS,
  getConnectedAppDisplayName,
} from "./accountTypes";
import type { AccountSectionId } from "./accountTypes";
import { EditPencilIcon, SecurityNavIcon, SectionIcon } from "./AccountIcons";

interface AccountHomeSectionProps {
  displayName: string;
  email: string;
  initial: string;
  avatarUrl?: string;
  verified: boolean;
  assuranceBadge: string;
  connectedApps: ConnectedApp[] | null;
  onNavigate: (section: AccountSectionId) => void;
}

export function AccountHomeSection({
  displayName,
  email,
  initial,
  avatarUrl,
  verified,
  assuranceBadge,
  connectedApps,
  onNavigate,
}: AccountHomeSectionProps) {
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const searchResults = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];

    const sectionMatches = ACCOUNT_NAV_ITEMS.filter(
      (item) =>
        item.id !== "home" &&
        (item.label.toLowerCase().includes(term) ||
          item.description.toLowerCase().includes(term) ||
          item.keywords.some((kw) => kw.includes(term)))
    ).map((item) => ({
      id: `section-${item.id}`,
      title: item.label,
      subtitle: item.description,
      section: item.id,
      badge: "Setting",
    }));

    const appMatches = (connectedApps ?? [])
      .filter((app) =>
        getConnectedAppDisplayName(app.client_name)
          .toLowerCase()
          .includes(term)
      )
      .slice(0, 4)
      .map((app) => ({
        id: `app-${app.client_id}`,
        title: getConnectedAppDisplayName(app.client_name),
        subtitle: `Connected app · ${app.session_state}`,
        section: "apps" as AccountSectionId,
        badge: "App",
      }));

    return [...sectionMatches, ...appMatches].slice(0, 6);
  }, [connectedApps, query]);

  const activeIndex =
    highlightedIndex >= 0 && highlightedIndex < searchResults.length
      ? highlightedIndex
      : -1;

  function selectResult(section: AccountSectionId) {
    onNavigate(section);
    setQuery("");
    setHighlightedIndex(-1);
  }

  return (
    <div className="os-account-home">
      <div className="os-account-hero-avatar-wrap">
        <div className="os-account-hero-avatar" aria-hidden="true">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" />
          ) : (
            <span>{initial}</span>
          )}
        </div>
        <button
          type="button"
          className="os-account-avatar-edit"
          onClick={() => onNavigate("personal")}
          aria-label="Edit personal profile"
          title="Edit personal profile"
        >
          <EditPencilIcon width={14} height={14} />
        </button>
      </div>

      <span className="os-account-status-pill">
        {verified ? "Verified" : "Unverified"} &middot; {assuranceBadge}
      </span>

      <h1 className="os-account-hero-name">{displayName}</h1>
      <p className="os-account-hero-email">{email}</p>

      <form
        className="os-account-search-wrap"
        onSubmit={(event) => {
          event.preventDefault();
          const target =
            activeIndex >= 0 ? searchResults[activeIndex] : searchResults[0];
          if (target) {
            selectResult(target.section);
          }
        }}
      >
        <div className="os-account-search-box">
          <SearchIcon className="os-account-search-icon" />
          <input
            type="text"
            role="combobox"
            aria-expanded={Boolean(query.trim())}
            aria-controls="os-account-search-listbox"
            aria-activedescendant={
              activeIndex >= 0 ? `os-search-opt-${activeIndex}` : undefined
            }
            aria-autocomplete="list"
            className="os-account-search-input"
            placeholder="Search The OS Account"
            aria-label="Search The OS Account"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setHighlightedIndex(-1);
            }}
            onKeyDown={(event) => {
              if (!query.trim() || searchResults.length === 0) {
                if (event.key === "Escape" && query) {
                  setQuery("");
                  setHighlightedIndex(-1);
                }
                return;
              }

              if (event.key === "ArrowDown") {
                event.preventDefault();
                setHighlightedIndex((prev) =>
                  prev < searchResults.length - 1 ? prev + 1 : 0
                );
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setHighlightedIndex((prev) =>
                  prev <= 0 ? searchResults.length - 1 : prev - 1
                );
              } else if (event.key === "Escape") {
                event.preventDefault();
                setQuery("");
                setHighlightedIndex(-1);
              }
            }}
          />
          {query && (
            <button
              type="button"
              className="os-account-search-clear"
              onClick={() => {
                setQuery("");
                setHighlightedIndex(-1);
              }}
              aria-label="Clear search"
            >
              <CloseIcon width={15} height={15} />
            </button>
          )}
        </div>

        {query.trim() && (
          <div
            id="os-account-search-listbox"
            className="os-account-search-dropdown"
            role="listbox"
          >
            {searchResults.length > 0 ? (
              searchResults.map((result, index) => {
                const isHighlighted = index === activeIndex;
                return (
                  <button
                    key={result.id}
                    id={`os-search-opt-${index}`}
                    type="button"
                    role="option"
                    aria-selected={isHighlighted}
                    className={`os-account-search-result${
                      isHighlighted ? " is-highlighted" : ""
                    }`}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => selectResult(result.section)}
                  >
                    <SectionIcon
                      section={result.section}
                      className="os-account-search-result-icon"
                    />
                    <span className="os-account-search-result-copy">
                      <strong>{result.title}</strong>
                      <span>{result.subtitle}</span>
                    </span>
                    <span className="os-badge">{result.badge}</span>
                  </button>
                );
              })
            ) : (
              <p className="os-account-search-empty">
                No account settings matched &ldquo;{query.trim()}&rdquo;.
              </p>
            )}
          </div>
        )}
      </form>

      <div className="os-account-home-notice">
        <p>
          Only you can see your central identity settings. Review your{" "}
          <button
            type="button"
            className="os-link os-account-inline-btn"
            onClick={() => onNavigate("apps")}
          >
            connected apps
          </button>{" "}
          or{" "}
          <button
            type="button"
            className="os-link os-account-inline-btn"
            onClick={() => onNavigate("privacy")}
          >
            privacy controls
          </button>{" "}
          anytime.
        </p>
        <span className="os-account-shield-badge" aria-hidden="true">
          <SecurityNavIcon width={18} height={18} />
        </span>
      </div>
    </div>
  );
}
