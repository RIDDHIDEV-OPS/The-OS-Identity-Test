import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: EmptyStateProps) {
  return (
    <div className="os-empty-state">
      {icon}
      <h3 className="os-card-title">{title}</h3>
      {description && <p className="os-card-description">{description}</p>}
      {action}
    </div>
  );
}
