import { useMemo, useState } from "react";
import { Badge, Button, SearchIcon } from "@os/design-system";
import { getSafeAppUrl } from "../../services/connectedApps.service";
import type { ConnectedApp } from "../../services/connectedApps.service";
import {
  formatAccountDate,
  getConnectedAppDisplayName,
} from "./accountTypes";
import type { TimeDisplayMode } from "./accountTypes";

interface ConnectedAppsSectionProps {
  apps: ConnectedApp[] | null;
  loading: boolean;
  error: string;
  timeMode: TimeDisplayMode;
  onRetry: () => void;
}

type AppFilter = "all" | "active" | "idle" | "offline" | "disconnected";

export function ConnectedAppsSection({
  apps,
  loading,
  error,
  timeMode,
  onRetry,
}: ConnectedAppsSectionProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<AppFilter>("all");

  const stats = useMemo(() => {
    const list = apps ?? [];
    return {
      total: list.length,
      active: list.filter((a) => !a.revoked_at && a.session_state === "active")
        .length,
      connected: list.filter((a) => !a.revoked_at).length,
      disconnected: list.filter((a) => Boolean(a.revoked_at)).length,
    };
  }, [apps]);

  const filteredApps = useMemo(() => {
    const list = apps ?? [];
    const term = search.trim().toLowerCase();

    return list.filter((app) => {
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "disconnected"
            ? Boolean(app.revoked_at)
            : !app.revoked_at && app.session_state === filter;

      if (!matchesFilter) return false;
      if (!term) return true;

      const name = getConnectedAppDisplayName(app.client_name).toLowerCase();
      return (
        name.includes(term) ||
        app.scopes.toLowerCase().includes(term) ||
        (app.client_uri?.toLowerCase().includes(term) ?? false)
      );
    });
  }, [apps, filter, search]);

  return (
    <div className="os-account-section-stack">
      <div className="os-account-section-head">
        <div>
          <p className="os-eyebrow">CONNECTED ECOSYSTEM</p>
          <h1 className="os-account-section-title">Connected apps &amp; profiles</h1>
          <p className="os-account-section-subtitle">
            Applications authorized through The OS Identity, along with granted
            permissions and live session presence.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          onClick={onRetry}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <article className="os-card os-account-panel">
        {loading && (
          <div className="os-account-inline-status" role="status">
            <span className="os-spinner" aria-hidden="true" />
            <p>Loading connected apps...</p>
          </div>
        )}

        {!loading && error && (
          <div className="os-empty-state">
            <p>No apps are connected to your identity right now.</p>
            <p className="os-field-hint">
              Connected ecosystem apps will appear here once linked and synced.
            </p>
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Refresh
            </Button>
          </div>
        )}

        {!loading && !error && apps && apps.length === 0 && (
          <div className="os-empty-state">
            <p>No apps have been connected to your identity yet.</p>
            <p className="os-field-hint">
              When you sign in to an ecosystem app using The OS Identity, it
              will appear here.
            </p>
          </div>
        )}

        {!loading && !error && apps && apps.length > 0 && (
          <>
            <div className="os-account-apps-toolbar">
              <div className="os-account-filter-pills" role="tablist">
                {(
                  [
                    ["all", `All (${stats.total})`],
                    ["active", `Active (${stats.active})`],
                    ["idle", "Idle"],
                    ["offline", "Offline"],
                    ["disconnected", `Disconnected (${stats.disconnected})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={filter === key}
                    className={`os-account-filter-pill${
                      filter === key ? " is-active" : ""
                    }`}
                    onClick={() => setFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="os-account-mini-search">
                <SearchIcon width={15} height={15} />
                <input
                  type="search"
                  placeholder="Filter apps or scopes..."
                  aria-label="Filter connected apps"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>

            {filteredApps.length === 0 ? (
              <p className="os-field-hint" style={{ marginTop: "16px" }}>
                No connected apps match the current filter.
              </p>
            ) : (
              <div className="os-table-wrap" style={{ marginTop: "16px" }}>
                <table className="os-table">
                  <thead>
                    <tr>
                      <th scope="col">App</th>
                      <th scope="col">Authorized</th>
                      <th scope="col">Permissions</th>
                      <th scope="col">Connection</th>
                      <th scope="col">Session presence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApps.map((app) => {
                      const safeAppUrl = getSafeAppUrl(app.client_uri);
                      const appName = getConnectedAppDisplayName(
                        app.client_name
                      );
                      const scopes = app.scopes.split(/\s+/).filter(Boolean);

                      return (
                        <tr key={app.client_id}>
                          <th scope="row">
                            {safeAppUrl ? (
                              <a
                                href={safeAppUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="os-link"
                              >
                                {appName}
                              </a>
                            ) : (
                              <strong>{appName}</strong>
                            )}
                          </th>
                          <td>{formatAccountDate(app.granted_at, timeMode)}</td>
                          <td>
                            <div className="os-account-scope-list">
                              {scopes.map((scope) => (
                                <Badge key={scope}>{scope}</Badge>
                              ))}
                            </div>
                          </td>
                          <td>
                            <Badge
                              tone={app.revoked_at ? "destructive" : "success"}
                            >
                              {app.revoked_at ? "Disconnected" : "Connected"}
                            </Badge>
                          </td>
                          <td>
                            <Badge
                              tone={
                                app.session_state === "active"
                                  ? "primary"
                                  : app.session_state === "idle"
                                    ? "warning"
                                    : "neutral"
                              }
                            >
                              {app.session_state === "active"
                                ? "Active"
                                : app.session_state === "idle"
                                  ? "Idle"
                                  : "Offline"}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </article>
    </div>
  );
}
