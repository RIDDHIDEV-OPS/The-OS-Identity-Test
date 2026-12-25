import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getConnectedApps } from "../services/connectedApps.service";
import type { ConnectedApp } from "../services/connectedApps.service";
import {
  getSafeAvatarUrl,
  rememberAccount,
} from "../services/rememberedAccounts.service";
import {
  ACCOUNT_NAV_ITEMS,
  INTERACT_NAV_ITEMS,
  isFullWorkspaceSection,
} from "../components/account/accountTypes";
import type {
  AccountSectionId,
  TimeDisplayMode,
} from "../components/account/accountTypes";
import {
  AppsGridIcon,
  ChevronDownIcon,
  SectionIcon,
  SidebarToggleIcon,
} from "../components/account/AccountIcons";
import { AccountSearchBar } from "../components/account/AccountSearchBar";
import { PersonalInfoSection } from "../components/account/PersonalInfoSection";
import { SecuritySection } from "../components/account/SecuritySection";
import { PasswordSection } from "../components/account/PasswordSection";
import { ConnectedAppsSection } from "../components/account/ConnectedAppsSection";
import { SessionsSection } from "../components/account/SessionsSection";
import { PrivacyDataSection } from "../components/account/PrivacyDataSection";
import { ContactsSection } from "../components/account/ContactsSection";
import { InboxSection } from "../components/account/InboxSection";
import { CalendarSection } from "../components/account/CalendarSection";
import { ChatsSection } from "../components/account/ChatsSection";
import "./AccountPage.css";

const VALID_SECTIONS = new Set<AccountSectionId>([
  ...ACCOUNT_NAV_ITEMS.map((item) => item.id),
  ...INTERACT_NAV_ITEMS.map((item) => item.id),
  "chats",
]);

const TIME_STORAGE_KEY = "the-os-identity-time-mode";

export default function AccountPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    user,
    session,
    status,
    currentLevel,
    nextLevel,
    refreshAuthState,
    logout,
  } = useAuth();

  const rawSection = searchParams.get("section") as AccountSectionId | null;
  const activeSection: AccountSectionId =
    rawSection && VALID_SECTIONS.has(rawSection) ? rawSection : "personal";

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [personalGroupOpen, setPersonalGroupOpen] = useState(true);
  const [workspaceGroupOpen, setWorkspaceGroupOpen] = useState(false);

  const [timeMode, setTimeMode] = useState<TimeDisplayMode>(() => {
    try {
      return window.localStorage.getItem(TIME_STORAGE_KEY) === "utc"
        ? "utc"
        : "local";
    } catch {
      return "local";
    }
  });

  const [appsReloadTick, setAppsReloadTick] = useState(0);
  const [appsResult, setAppsResult] = useState<{
    key: string;
    apps: ConnectedApp[] | null;
    error: string;
  } | null>(null);

  const [openMenu, setOpenMenu] = useState<"profile" | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const headerMenusRef = useRef<HTMLDivElement | null>(null);

  const accessToken =
    status === "authenticated" ? session?.access_token ?? null : null;
  const appsRequestKey = accessToken ? `${accessToken}:${appsReloadTick}` : null;

  useEffect(() => {
    if (status !== "authenticated" || !user) return;
    try {
      rememberAccount(user);
    } catch {
      // Ignore browser storage restrictions
    }
  }, [status, user]);

  useEffect(() => {
    let active = true;

    if (!accessToken || !appsRequestKey) {
      return () => {
        active = false;
      };
    }

    void getConnectedApps(accessToken)
      .then((apps) => {
        if (active) {
          setAppsResult({ key: appsRequestKey, apps, error: "" });
        }
      })
      .catch(() => {
        if (active) {
          setAppsResult({
            key: appsRequestKey,
            apps: null,
            error: "Unable to load connected apps. Please try again later.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [accessToken, appsRequestKey]);

  const appsLoading =
    Boolean(appsRequestKey) && appsResult?.key !== appsRequestKey;
  const appsError =
    appsRequestKey && appsResult?.key === appsRequestKey
      ? appsResult.error
      : "";
  const connectedApps =
    appsRequestKey && appsResult?.key === appsRequestKey
      ? appsResult.apps
      : null;

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        headerMenusRef.current &&
        !headerMenusRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const navigateSection = useCallback(
    (section: AccountSectionId) => {
      setOpenMenu(null);
      if (!isFullWorkspaceSection(section)) {
        setPersonalGroupOpen(true);
      }
      if (section === "personal") {
        setSearchParams({}, { replace: false });
      } else {
        setSearchParams({ section }, { replace: false });
      }
    },
    [setOpenMenu, setPersonalGroupOpen, setSearchParams]
  );

  const isWorkspaceView = isFullWorkspaceSection(activeSection);

  function handleChangeTimeMode(mode: TimeDisplayMode) {
    setTimeMode(mode);
    try {
      window.localStorage.setItem(TIME_STORAGE_KEY, mode);
    } catch {
      // Ignore storage failures
    }
  }

  async function handleQuickLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      setLoggingOut(false);
    }
  }

  if (status !== "authenticated" || !user || !session) {
    return (
      <main className="os-page os-account-shell">
        <div className="os-grid-bg" aria-hidden="true" />
        <div className="os-loading-screen" role="status">
          <span className="os-brand-mark os-brand-mark--lg" aria-hidden="true">
            O
          </span>
          <p>Account information is unavailable.</p>
        </div>
      </main>
    );
  }

  const firstName =
    typeof user.user_metadata.first_name === "string"
      ? user.user_metadata.first_name.trim()
      : "";
  const lastName =
    typeof user.user_metadata.last_name === "string"
      ? user.user_metadata.last_name.trim()
      : "";
  const email = user.email ?? "Unavailable";
  const displayName =
    [firstName, lastName].filter(Boolean).join(" ") ||
    email.split("@")[0] ||
    "The OS Member";
  const initial = displayName.charAt(0).toUpperCase();
  const avatarUrl =
    getSafeAvatarUrl(user.user_metadata.avatar_url) ??
    getSafeAvatarUrl(user.user_metadata.picture);

  const activeAppsCount = (connectedApps ?? []).filter(
    (app) => !app.revoked_at
  ).length;

  return (
    <div className="os-page os-account-shell">
      <div className="os-grid-bg" aria-hidden="true" />

      <header className="os-account-topbar">
        <div className="os-account-topbar-left">
          <button
            type="button"
            className="os-account-icon-btn os-account-sidebar-toggle"
            aria-label={
              isWorkspaceView
                ? "Return to account settings"
                : sidebarCollapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
            }
            aria-expanded={isWorkspaceView ? false : !sidebarCollapsed}
            onClick={() => {
              if (isWorkspaceView) {
                navigateSection("personal");
              } else {
                setSidebarCollapsed((prev) => !prev);
              }
            }}
            title={
              isWorkspaceView
                ? "Return to account settings"
                : sidebarCollapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
            }
          >
            <SidebarToggleIcon width={18} height={18} />
          </button>
          <Link className="os-brand" to="/" aria-label="The OS Identity home">
            <span className="os-brand-mark" aria-hidden="true">
              O
            </span>
            <span className="os-brand-name">
              <span>The OS</span>
              <span>IDENTITY</span>
            </span>
          </Link>
          <span className="os-account-topbar-divider" aria-hidden="true" />
          <button
            type="button"
            className="os-account-topbar-title"
            onClick={() => navigateSection("personal")}
          >
            Account
          </button>
        </div>

        <AccountSearchBar
          connectedApps={connectedApps}
          onNavigate={navigateSection}
          onLogout={logout}
        />

        <div className="os-account-topbar-right" ref={headerMenusRef}>
          <div className="os-account-interact-wrap">
            <span className="os-account-interact-label">Interact</span>
            <div
              className="os-account-interact-pill"
              role="group"
              aria-label="Interact sections"
            >
              {INTERACT_NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`os-account-interact-btn${
                      isActive ? " is-active" : ""
                    }`}
                    aria-label={item.label}
                    aria-current={isActive ? "page" : undefined}
                    title={item.label}
                    onClick={() => navigateSection(item.id)}
                  >
                    <SectionIcon section={item.id} width={16} height={16} />
                    {isActive && (
                      <span className="os-account-interact-active-label">
                        {item.label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="os-account-menu-anchor">
            <button
              type="button"
              className={`os-account-icon-btn os-account-apps-toggle${
                activeSection === "chats" ? " is-active" : ""
              }`}
              aria-label="Messages and chats"
              aria-current={activeSection === "chats" ? "page" : undefined}
              title="Messages & chats"
              onClick={() =>
                navigateSection(activeSection === "chats" ? "personal" : "chats")
              }
            >
              <AppsGridIcon width={18} height={18} />
            </button>
          </div>

          <div className="os-account-menu-anchor">
            <button
              type="button"
              className="os-account-avatar-btn"
              aria-label="Open account switcher menu"
              aria-expanded={openMenu === "profile"}
              onClick={() =>
                setOpenMenu((prev) => (prev === "profile" ? null : "profile"))
              }
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="" />
              ) : (
                <span>{initial}</span>
              )}
            </button>

            {openMenu === "profile" && (
              <div className="os-account-popover os-account-popover--profile">
                <div className="os-account-profile-summary">
                  <div className="os-account-profile-avatar">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" />
                    ) : (
                      initial
                    )}
                  </div>
                  <div className="os-account-profile-meta">
                    <strong>{displayName}</strong>
                    <span>{email}</span>
                  </div>
                </div>

                <div className="os-account-popover-actions">
                  <button
                    type="button"
                    className="os-btn os-btn--secondary os-btn--sm os-btn--full"
                    onClick={() => {
                      setOpenMenu(null);
                      navigate("/account-chooser?switch_account=1");
                    }}
                  >
                    Switch or add account
                  </button>
                  <button
                    type="button"
                    className="os-btn os-btn--primary os-btn--sm os-btn--full"
                    onClick={() => void handleQuickLogout()}
                    disabled={loggingOut}
                  >
                    {loggingOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div
        className={`os-account-body${
          sidebarCollapsed ? " is-sidebar-collapsed" : ""
        }${isWorkspaceView ? " is-full-workspace" : ""}`}
      >
        {!isWorkspaceView && (
          <aside className="os-account-sidebar" aria-label="Account sections">
          <div className="os-account-sidebar-content">
            {!sidebarCollapsed && (
              <button
                type="button"
                className="os-account-group-toggle"
                aria-expanded={personalGroupOpen}
                aria-controls="os-account-personal-group"
                onClick={() => setPersonalGroupOpen((prev) => !prev)}
              >
                <span>Personal</span>
                <ChevronDownIcon
                  width={15}
                  height={15}
                  className={`os-account-group-chevron${
                    personalGroupOpen ? " is-open" : ""
                  }`}
                />
              </button>
            )}

            <div
              id="os-account-personal-group"
              className={`os-account-group-collapse${
                sidebarCollapsed || personalGroupOpen ? " is-open" : ""
              }`}
            >
              <nav className="os-account-nav">
                {ACCOUNT_NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                      <button
                        key={item.id}
                        type="button"
                        aria-current={isActive ? "page" : undefined}
                        title={sidebarCollapsed ? item.label : undefined}
                        aria-label={sidebarCollapsed ? item.label : undefined}
                        className={`os-account-nav-item${
                          isActive ? " is-active" : ""
                        }`}
                        onClick={() => navigateSection(item.id)}
                      >
                        {sidebarCollapsed ? (
                          <span
                            className={`os-account-nav-icon tone-${item.tone}`}
                            aria-hidden="true"
                          >
                            <SectionIcon section={item.id} width={16} height={16} />
                          </span>
                        ) : (
                          <>
                            <span className="os-account-nav-label">
                              {item.label}
                            </span>
                            {item.id === "apps" && activeAppsCount > 0 && (
                              <span className="os-account-nav-count">
                                {activeAppsCount}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                  );
                })}
              </nav>
            </div>

            {!sidebarCollapsed && (
              <>
                <button
                  type="button"
                  className="os-account-group-toggle"
                  aria-expanded={workspaceGroupOpen}
                  aria-controls="os-account-workspace-group"
                  onClick={() => setWorkspaceGroupOpen((prev) => !prev)}
                >
                  <span>Workspace</span>
                  <ChevronDownIcon
                    width={15}
                    height={15}
                    className={`os-account-group-chevron${
                      workspaceGroupOpen ? " is-open" : ""
                    }`}
                  />
                </button>

                <div
                  id="os-account-workspace-group"
                  className={`os-account-group-collapse${
                    workspaceGroupOpen ? " is-open" : ""
                  }`}
                >
                  <div className="os-account-nav" />
                </div>
              </>
            )}
          </div>

          {!sidebarCollapsed && (
            <footer className="os-account-sidebar-footer">
              <Link to="/consent?mode=manage">Privacy</Link>
              <span>&middot;</span>
              <Link to="/">The OS</Link>
              <span>&middot;</span>
              <Link to="/account-chooser?switch_account=1">Accounts</Link>
            </footer>
          )}
        </aside>
        )}

        <main
          className={`os-account-main${
            isWorkspaceView ? " os-account-main--workspace" : ""
          }`}
        >
          {activeSection === "personal" && (
            <PersonalInfoSection
              user={user}
              timeMode={timeMode}
              onChangeTimeMode={handleChangeTimeMode}
              onProfileUpdated={refreshAuthState}
            />
          )}

          {activeSection === "security" && (
            <SecuritySection
              user={user}
              currentLevel={currentLevel}
              nextLevel={nextLevel}
              onRefreshAuth={refreshAuthState}
              onNavigate={navigateSection}
            />
          )}

          {activeSection === "password" && <PasswordSection email={email} />}

          {activeSection === "apps" && (
            <ConnectedAppsSection
              apps={connectedApps}
              loading={appsLoading}
              error={appsError}
              timeMode={timeMode}
              onRetry={() => setAppsReloadTick((t) => t + 1)}
            />
          )}

          {activeSection === "sessions" && (
            <SessionsSection
              user={user}
              session={session}
              timeMode={timeMode}
              onLogoutCurrent={logout}
            />
          )}

          {activeSection === "privacy" && (
            <PrivacyDataSection user={user} timeMode={timeMode} />
          )}

          {activeSection === "contacts" && <ContactsSection />}
          {activeSection === "inbox" && <InboxSection />}
          {activeSection === "calendar" && <CalendarSection />}
          {activeSection === "chats" && (
            <ChatsSection
              userName={displayName}
              userInitial={initial}
              onOpenSettings={() => navigateSection("personal")}
            />
          )}
        </main>
      </div>
    </div>
  );
}
