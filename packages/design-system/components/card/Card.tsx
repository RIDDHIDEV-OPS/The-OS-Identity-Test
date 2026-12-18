import type { HTMLAttributes, ReactNode } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  eyebrow?: string;
  heading?: string;
  description?: string;
  tall?: boolean;
  compact?: boolean;
  footer?: ReactNode;
}

export function Card({
  eyebrow,
  heading,
  description,
  tall = false,
  compact = false,
  footer,
  className = "",
  children,
  ...props
}: CardProps) {
  const classes = [
    "os-card",
    tall ? "os-card--tall" : "",
    compact ? "os-card--compact" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} {...props}>
      {(eyebrow || heading || description) && (
        <div className="os-card-header">
          {eyebrow && <p className="os-eyebrow">{eyebrow}</p>}
          {heading && <h2 className="os-card-title">{heading}</h2>}
          {description && <p className="os-card-description">{description}</p>}
        </div>
      )}
      {children}
      {footer && <div className="os-card-footer">{footer}</div>}
    </div>
  );
}
