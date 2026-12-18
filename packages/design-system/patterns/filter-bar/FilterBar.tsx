import type { ReactNode } from "react";

export interface FilterBarProps {
  children: ReactNode;
  actions?: ReactNode;
}

export function FilterBar({ children, actions }: FilterBarProps) {
  return (
    <div className="os-filter-bar">
      <div className="os-toolbar-group">{children}</div>
      {actions && <div className="os-toolbar-group">{actions}</div>}
    </div>
  );
}
