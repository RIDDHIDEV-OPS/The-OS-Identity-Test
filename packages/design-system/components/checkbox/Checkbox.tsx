import { useId } from "react";
import type { InputHTMLAttributes } from "react";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
}

export function Checkbox({
  id,
  label,
  className = "",
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;

  return (
    <label className="os-checkbox-row" htmlFor={checkboxId}>
      <input
        id={checkboxId}
        type="checkbox"
        className={["os-checkbox", className].filter(Boolean).join(" ")}
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
