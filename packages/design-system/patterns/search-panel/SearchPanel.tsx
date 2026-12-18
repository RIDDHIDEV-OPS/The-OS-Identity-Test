import type { FormEvent } from "react";
import { Button } from "../../components/button";
import { Input } from "../../components/input";
import { SearchIcon } from "../../icons";

export interface SearchPanelProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  submitLabel?: string;
  disabled?: boolean;
}

export function SearchPanel({
  value,
  onChange,
  onSubmit,
  placeholder = "Search...",
  submitLabel = "Search",
  disabled = false,
}: SearchPanelProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit?.();
  }

  return (
    <form className="os-search-panel" onSubmit={handleSubmit}>
      <div className="os-toolbar">
        <div style={{ flex: "1 1 240px" }}>
          <Input
            type="search"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            aria-label={placeholder}
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={disabled}
          icon={<SearchIcon />}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
