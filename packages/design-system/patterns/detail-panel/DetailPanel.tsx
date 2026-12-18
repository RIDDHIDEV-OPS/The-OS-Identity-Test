import type { ReactNode } from "react";

export interface DetailRow {
  label: string;
  value: ReactNode;
}

export interface DetailPanelProps {
  eyebrow?: string;
  title: string;
  rows: readonly DetailRow[];
  footer?: ReactNode;
}

export function DetailPanel({
  eyebrow,
  title,
  rows,
  footer,
}: DetailPanelProps) {
  return (
    <aside className="os-detail-panel">
      <div>
        {eyebrow && <p className="os-eyebrow">{eyebrow}</p>}
        <h3 className="os-card-title">{title}</h3>
      </div>

      <dl className="os-detail-rows">
        {rows.map((row) => (
          <div className="os-detail-row" key={row.label}>
            <dt className="os-detail-key">{row.label}</dt>
            <dd className="os-detail-value">{row.value}</dd>
          </div>
        ))}
      </dl>

      {footer}
    </aside>
  );
}
