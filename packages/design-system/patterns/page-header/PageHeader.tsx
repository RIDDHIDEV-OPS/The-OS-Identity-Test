import type { ReactNode } from "react";

export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <header className="os-page-header">
      <div>
        {eyebrow && <p className="os-eyebrow">{eyebrow}</p>}
        <h1 className="os-page-header-title">{title}</h1>
        {description && (
          <p className="os-card-description">{description}</p>
        )}
      </div>
      {actions && <div className="os-toolbar-group">{actions}</div>}
    </header>
  );
}
