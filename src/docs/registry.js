// The docs' sidebar: the guides, then every component in one list, A–Z: Prism's own and the antd ones
// its theme changes, side by side (antd's carry `antd: true`, so a link can still say "antd Badge").
// Each slug is a page, /docs/<slug>, whose entry is src/docs/entries/<slug>.js.

export const guides = [
  { slug: "", name: "Introduction" },
  { slug: "installation", name: "Installation" },
  { slug: "components", name: "Components" },
  { slug: "tokens", name: "Tokens" },
  { slug: "migrating", name: "Migrating to Prism" },
];

const prism = [
  { slug: "collection-card", name: "Collection Card" },
  { slug: "color-picker", name: "Color Picker" },
  { slug: "dialog", name: "Dialog", aliases: ["Modal"] },
  { slug: "data-table", name: "Data Table", aliases: ["Table"] },
  { slug: "empty-state", name: "Empty State" },
  { slug: "input-field", name: "Input Field" },
  { slug: "media-card", name: "Media Card" },
  {
    slug: "player-controls",
    name: "Player Controls",
    aliases: ["Video controls", "Transport", "Player"],
  },
  {
    slug: "dropdown",
    name: "Dropdown",
    aliases: ["Overflow Menu", "More menu", "Menu"],
  },
  { slug: "section-card", name: "Section Card" },
  { slug: "sidebar", name: "Sidebar" },
  { slug: "tag", name: "Tag" },
  { slug: "timeline", name: "Timeline" },
  { slug: "tooltip", name: "Tooltip" },
  { slug: "tree", name: "Tree" },
  { slug: "app-shell", name: "App Shell" },
];

// antd's own components that Prism's theme changes (src/theme.js, and the global CSS it loads). Their
// pages say what's changed and why; usage and rules are hidden for now (`hide: ["usage"]`).
const antd = [
  { slug: "antd-auto-complete", name: "Auto Complete" },
  { slug: "antd-badge", name: "Badge" },
  { slug: "antd-button", name: "Button" },
  { slug: "antd-cascader", name: "Cascader" },
  { slug: "antd-checkbox", name: "Checkbox" },
  { slug: "antd-date-picker", name: "Date Picker" },
  { slug: "antd-message", name: "Message" },
  { slug: "antd-notification", name: "Notification" },
  { slug: "antd-popconfirm", name: "Popconfirm" },
  { slug: "antd-popover", name: "Popover" },
  { slug: "antd-radio", name: "Radio" },
  { slug: "antd-segmented", name: "Segmented" },
  { slug: "antd-select", name: "Select" },
  { slug: "antd-slider", name: "Slider" },
  { slug: "antd-splitter", name: "Splitter" },
  { slug: "antd-steps", name: "Steps" },
  { slug: "antd-switch", name: "Switch" },
  { slug: "antd-time-picker", name: "Time Picker" },
  { slug: "antd-tour", name: "Tour" },
  { slug: "antd-transfer", name: "Transfer" },
  { slug: "antd-tree-select", name: "Tree Select" },
].map((item) => ({ ...item, antd: true }));

export const components = [...prism, ...antd].sort((a, b) =>
  a.name.localeCompare(b.name),
);

/** @param {string} slug */
export function findComponent(slug) {
  return components.find((c) => c.slug === slug);
}

// Usage (when to use, when not to, rules) is hidden on every page for now, and from Copy page with it.
// Set to true to bring it back; an entry can still hide its own (`hide: ["usage"]`).
const USAGE_ON = false;

export function showsUsage(entry) {
  return USAGE_ON && !(entry.hide ?? []).includes("usage");
}
