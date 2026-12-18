import { useId, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelAction?: ReactNode;
  hint?: string;
  error?: string;
  allowPasswordToggle?: boolean;
}

export function Input({
  id,
  label,
  labelAction,
  hint,
  error,
  allowPasswordToggle = false,
  type = "text",
  className = "",
  disabled,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [visible, setVisible] = useState(false);

  const isPassword = type === "password" && allowPasswordToggle;
  const resolvedType = isPassword ? (visible ? "text" : "password") : type;

  return (
    <div className="os-field">
      {(label || labelAction) && (
        <div className="os-field-label-row">
          {label && (
            <label className="os-label" htmlFor={inputId}>
              {label}
            </label>
          )}
          {labelAction}
        </div>
      )}

      <div className={isPassword ? "os-password-wrap" : undefined}>
        <input
          id={inputId}
          type={resolvedType}
          className={["os-input", className].filter(Boolean).join(" ")}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="os-password-toggle"
            onClick={() => setVisible((prev) => !prev)}
            disabled={disabled}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>

      {hint && <p className="os-field-hint">{hint}</p>}

      {error && (
        <p className="os-alert os-alert--error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
