export type ThemeMode = "light" | "dark";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive";

export type ButtonSize = "sm" | "md" | "lg";

export type BadgeTone =
  | "neutral"
  | "primary"
  | "success"
  | "warning"
  | "destructive";

export type AlertTone = "error" | "info" | "muted";

export type DesignRegistryCategory =
  | "Backgrounds"
  | "Colors"
  | "Typography"
  | "Buttons"
  | "Inputs"
  | "Selection Controls"
  | "Dropdowns"
  | "Navigation"
  | "Containers"
  | "Tables"
  | "Data Display"
  | "Forms"
  | "Feedback"
  | "Icons"
  | "Charts & Visualizations"
  | "Layouts"
  | "Spacing & Sizing"
  | "Borders & Elevation"
  | "Interactions"
  | "Themes";

export interface DesignRegistryItem {
  id: string;
  name: string;
  category: DesignRegistryCategory;
  subcategories: readonly string[];
  source: string;
  description: string;
}
