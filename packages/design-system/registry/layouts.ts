import type { DesignRegistryItem } from "../types";

export const layoutRegistry: readonly DesignRegistryItem[] = [
  {
    id: "split-layout",
    name: "SplitLayout",
    category: "Layouts",
    subcategories: ["Split Views", "Page Layouts"],
    source: "layouts/split-layout",
    description: "Paper & Vermilion 2-column auth/editorial shell (with centered single-card mode).",
  },
  {
    id: "app-shell",
    name: "AppShell",
    category: "Layouts",
    subcategories: ["Page Layouts", "Grid Layouts"],
    source: "layouts/app-shell",
    description: "Sidebar + main workspace shell for OS modules.",
  },
  {
    id: "workspace-layout",
    name: "WorkspaceLayout",
    category: "Layouts",
    subcategories: ["Page Layouts", "Split Views"],
    source: "layouts/workspace-layout",
    description: "Primary work area paired with a secondary detail aside.",
  },
  {
    id: "dashboard-layout",
    name: "DashboardLayout",
    category: "Layouts",
    subcategories: ["Dashboard Layouts", "Grid Layouts"],
    source: "layouts/dashboard-layout",
    description: "2-column responsive Paper & Vermilion dashboard shell.",
  },
];
