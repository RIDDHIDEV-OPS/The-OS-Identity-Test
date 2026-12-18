import type { ReactNode } from "react";

export interface WorkspaceLayoutProps {
  header?: ReactNode;
  primary: ReactNode;
  aside?: ReactNode;
}

export function WorkspaceLayout({
  header,
  primary,
  aside,
}: WorkspaceLayoutProps) {
  return (
    <div className="os-dashboard-layout">
      {header}
      <div className="os-workspace-layout">
        <div>{primary}</div>
        {aside && <div>{aside}</div>}
      </div>
    </div>
  );
}
