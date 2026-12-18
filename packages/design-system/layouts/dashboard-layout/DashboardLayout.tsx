import type { ReactNode } from "react";

export interface DashboardLayoutProps {
  header?: ReactNode;
  children: ReactNode;
}

export function DashboardLayout({ header, children }: DashboardLayoutProps) {
  return (
    <main className="os-page">
      <div className="os-grid-bg" aria-hidden="true" />
      <div className="os-dashboard-layout">
        {header}
        <div className="os-dashboard-grid">{children}</div>
      </div>
    </main>
  );
}
