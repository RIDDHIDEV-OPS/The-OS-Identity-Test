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
        <h1 className="os-account-section-title">Connected apps</h1>

        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={onRetry}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <section className="os-settings-card" aria-label="Connected applications">
        {loading && (
          <div className="os-settings-row">
            <div className="os-account-inline-status" role="status">
              <span className="os-spinner" aria-hidden="true" />
              <span>Loading connected apps...</span>
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="os-settings-row os-settings-row--split os-settings-row--wrap">
            <div className="os-settings-row-copy">
              <p className="os-settings-row-title">
                No apps are connected right now
              </p>
              <p className="os-settings-row-desc">
                Connected ecosystem apps will appear here once linked and synced.
              </p>
            </div>
            <div className="os-settings-row-control">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onRetry}
              >
                Refresh
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && apps && apps.length === 0 && (
          <div className="os-settings-row">
            <div className="os-settings-row-copy">
              <p className="os-settings-row-title">
                No apps connected to your identity yet
              </p>
              <p className="os-settings-row-desc">
                When you sign in to an ecosystem app using The OS Identity, it
                will appear here.
              </p>
            </div>
          </div>
        )}

        {!loading && !error && apps && apps.length > 0 && (
          <>
            <div className="os-settings-row">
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
            </div>

            {filteredApps.length === 0 ? (
              <div className="os-settings-row">
                <p className="os-settings-row-desc">
                  No connected apps match the current filter.
                </p>
              </div>
            ) : (
              filteredApps.map((app) => {
                const safeAppUrl = getSafeAppUrl(app.client_uri);
                const appName = getConnectedAppDisplayName(app.client_name);
                const scopes = app.scopes.split(/\s+/).filter(Boolean);

                return (
                  <div
                    key={app.client_id}
                    className="os-settings-row os-settings-row--split os-settings-row--wrap"
                  >
                    <div className="os-settings-row-copy">
                      <p className="os-settings-row-title">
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
                          appName
                        )}
                      </p>
                      <p className="os-settings-row-desc">
                        Authorized {formatAccountDate(app.granted_at, timeMode)}
                      </p>
                      {scopes.length > 0 && (
                        <div className="os-account-scope-list">
                          {scopes.map((scope) => (
                            <Badge key={scope}>{scope}</Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="os-settings-row-control">
                      <Badge tone={app.revoked_at ? "destructive" : "success"}>
                        {app.revoked_at ? "Disconnected" : "Connected"}
                      </Badge>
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
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}
      </section>
    </div>
  );
}
