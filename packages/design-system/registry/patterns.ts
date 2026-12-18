import type { DesignRegistryItem } from "../types";

export const patternRegistry: readonly DesignRegistryItem[] = [
  {
    id: "page-header",
    name: "PageHeader",
    category: "Typography",
    subcategories: ["Headings", "Labels"],
    source: "patterns/page-header",
    description: "Editorial serif heading paired with mono eyebrow and action toolbar.",
  },
  {
    id: "filter-bar",
    name: "FilterBar",
    category: "Forms",
    subcategories: ["Form Layouts", "Field Groups"],
    source: "patterns/filter-bar",
    description: "Horizontal control bar for filters and secondary actions.",
  },
  {
    id: "empty-state",
    name: "EmptyState",
    category: "Feedback",
    subcategories: ["Empty States"],
    source: "patterns/empty-state",
    description: "Dashed-border placeholder container for empty views.",
  },
  {
    id: "detail-panel",
    name: "DetailPanel",
    category: "Containers",
    subcategories: ["Panels", "Sections"],
    source: "patterns/detail-panel",
    description: "Key-value inspection panel for account or resource metadata.",
  },
  {
    id: "approval-panel",
    name: "ApprovalPanel",
    category: "Feedback",
    subcategories: ["Alerts", "Form Actions"],
    source: "patterns/approval-panel",
    description: "OAuth / consent decision panel with Approve and Deny actions.",
  },
  {
    id: "search-panel",
    name: "SearchPanel",
    category: "Inputs",
    subcategories: ["Search"],
    source: "patterns/search-panel",
    description: "Search toolbar pairing input field with primary submit button.",
  },
];
