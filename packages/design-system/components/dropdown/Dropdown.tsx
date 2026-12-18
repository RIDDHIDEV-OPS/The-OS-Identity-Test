import { useState } from "react";
import type { ReactNode } from "react";

export interface DropdownItem {
  id: string;
  label: string;
  onSelect: () => void;
}

export interface DropdownProps {
  triggerLabel: string;
  items: readonly DropdownItem[];
  triggerIcon?: ReactNode;
}

export function Dropdown({
  triggerLabel,
  items,
  triggerIcon,
}: DropdownProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="os-dropdown">
      <button
        type="button"
        className="os-btn os-btn--secondary os-btn--md"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
      >
        {triggerLabel}
        {triggerIcon}
      </button>

      {open && (
        <div className="os-dropdown-menu" role="menu">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              className="os-dropdown-item"
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
