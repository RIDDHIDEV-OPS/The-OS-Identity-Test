import type { ReactNode } from "react";
import { CloseIcon } from "../../icons";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Dialog({
  open,
  onClose,
  title,
  eyebrow,
  children,
  footer,
}: DialogProps) {
  if (!open) return null;

  return (
    <div
      className="os-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="os-dialog">
        <div className="os-dialog-header">
          <div>
            {eyebrow && <p className="os-eyebrow">{eyebrow}</p>}
            <h2 className="os-card-title">{title}</h2>
          </div>
          <button
            type="button"
            className="os-btn os-btn--ghost os-btn--sm"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="os-dialog-body">{children}</div>
        {footer && <div className="os-dialog-footer">{footer}</div>}
      </div>
    </div>
  );
}
