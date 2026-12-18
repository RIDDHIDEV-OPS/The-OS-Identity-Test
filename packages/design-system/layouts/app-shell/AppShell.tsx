import type { ReactNode } from "react";

export interface AppShellNavItem {
  id: string;
  label: string;
  href?: string;
  active?: boolean;
  onClick?: () => void;
}

export interface AppShellProps {
  brand?: ReactNode;
  navItems: readonly AppShellNavItem[];
  sidebarFooter?: ReactNode;
  children: ReactNode;
}

export function AppShell({
  brand,
  navItems,
  sidebarFooter,
  children,
}: AppShellProps) {
  return (
    <div className="os-page">
      <div className="os-grid-bg" aria-hidden="true" />
      <div className="os-app-shell">
        <aside className="os-sidebar">
          {brand}
          <nav className="os-sidebar-nav">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href ?? "#"}
                className={`os-sidebar-item${
                  item.active ? " os-sidebar-item--active" : ""
                }`}
                onClick={
                  item.onClick
                    ? (event) => {
                        event.preventDefault();
                        item.onClick?.();
                      }
                    : undefined
                }
              >
                {item.label}
              </a>
            ))}
          </nav>
          {sidebarFooter && (
            <div style={{ marginTop: "auto" }}>{sidebarFooter}</div>
          )}
        </aside>
        <main className="os-app-main">{children}</main>
      </div>
    </div>
  );
}
