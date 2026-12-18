import type { DesignRegistryCategory } from "../types";
import { componentRegistry } from "./components";
import { layoutRegistry } from "./layouts";
import { patternRegistry } from "./patterns";

export { componentRegistry } from "./components";
export { patternRegistry } from "./patterns";
export { layoutRegistry } from "./layouts";

export interface DesignCategoryDefinition {
  category: DesignRegistryCategory;
  subcategories: readonly string[];
}

export const designRegistryCategories: readonly DesignCategoryDefinition[] = [
  { category: "Backgrounds", subcategories: ["Primary", "Secondary", "Tertiary", "Canvas", "Surface", "Overlay"] },
  { category: "Colors", subcategories: ["Primary", "Secondary", "Accent", "Neutral", "Semantic (Success, Warning, Error, Info)"] },
  { category: "Typography", subcategories: ["Headings", "Body", "Labels", "Captions", "Links"] },
  { category: "Buttons", subcategories: ["Primary", "Secondary", "Tertiary", "Ghost", "Outline", "Destructive", "Icon"] },
  { category: "Inputs", subcategories: ["Text", "Number", "Email", "Password", "Search", "Textarea"] },
  { category: "Selection Controls", subcategories: ["Checkbox", "Radio", "Switch", "Toggle", "Multi-select"] },
  { category: "Dropdowns", subcategories: ["Select", "Combobox", "Autocomplete", "Menu"] },
  { category: "Navigation", subcategories: ["Sidebar", "Topbar", "Breadcrumbs", "Tabs", "Pagination"] },
  { category: "Containers", subcategories: ["Cards", "Panels", "Sections", "Drawers", "Modals"] },
  { category: "Tables", subcategories: ["Data Tables", "Simple Tables", "Editable Tables", "Tree Tables"] },
  { category: "Data Display", subcategories: ["Badges", "Tags", "Avatars", "Tooltips", "Progress Bars", "Stat Cards"] },
  { category: "Forms", subcategories: ["Form Layouts", "Field Groups", "Validation", "Form Actions"] },
  { category: "Feedback", subcategories: ["Alerts", "Toasts", "Notifications", "Empty States", "Loading States", "Error States"] },
  { category: "Icons", subcategories: ["System Icons", "Action Icons", "Status Icons", "Navigation Icons"] },
  { category: "Charts & Visualizations", subcategories: ["Bar", "Line", "Pie", "Donut", "Area", "KPI", "Graphs"] },
  { category: "Layouts", subcategories: ["Page Layouts", "Dashboard Layouts", "Split Views", "Grid Layouts"] },
  { category: "Spacing & Sizing", subcategories: ["Padding", "Margin", "Gaps", "Width", "Height"] },
  { category: "Borders & Elevation", subcategories: ["Border Styles", "Radius", "Shadows", "Dividers"] },
  { category: "Interactions", subcategories: ["Hover", "Focus", "Active", "Disabled", "Selected", "Drag & Drop"] },
  { category: "Themes", subcategories: ["Light", "Dark", "Brand", "Custom"] },
];

export const designSystemRegistry = {
  categories: designRegistryCategories,
  components: componentRegistry,
  patterns: patternRegistry,
  layouts: layoutRegistry,
} as const;
