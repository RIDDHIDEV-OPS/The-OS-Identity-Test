import type { ReactNode } from "react";
import { Button } from "../../components/button";

export interface ApprovalPanelProps {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  approveLabel?: string;
  denyLabel?: string;
  onApprove: () => void;
  onDeny: () => void;
  busy?: boolean;
}

export function ApprovalPanel({
  eyebrow = "AUTHORIZATION",
  title,
  description,
  children,
  approveLabel = "Approve",
  denyLabel = "Deny",
  onApprove,
  onDeny,
  busy = false,
}: ApprovalPanelProps) {
  return (
    <section className="os-approval-panel">
      <div>
        {eyebrow && <p className="os-eyebrow">{eyebrow}</p>}
        <h2 className="os-card-title">{title}</h2>
        {description && <p className="os-card-description">{description}</p>}
      </div>

      {children}

      <div className="os-approval-actions">
        <Button variant="primary" disabled={busy} onClick={onApprove}>
          {approveLabel}
        </Button>
        <Button variant="outline" disabled={busy} onClick={onDeny}>
          {denyLabel}
        </Button>
      </div>
    </section>
  );
}
