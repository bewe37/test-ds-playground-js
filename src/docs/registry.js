// The docs' sidebar: Prism's components by what they're for, grouped as antd groups its own (layout, data
// entry, data display, overlays), so a component sits where someone looking for it in antd would look.
// Each slug is a page, /docs/<slug>, whose entry is src/docs/entries/<slug>.js.

export const guides = [
  { slug: "", name: "Introduction" },
  { slug: "tokens", name: "Tokens" },
];

export const groups = [
  {
    name: "Shell",
    items: [
      { slug: "app-shell", name: "App Shell" },
      { slug: "sidebar", name: "Sidebar" },
    ],
  },
  {
    name: "Layout",
    items: [{ slug: "section-card", name: "Section Card" }],
  },
  {
    name: "Data entry",
    items: [
      { slug: "input-field", name: "Input Field" },
      { slug: "color-picker", name: "Color Picker" },
    ],
  },
  {
    name: "Data display",
    items: [
      { slug: "data-table", name: "Data Table" },
      { slug: "tag", name: "Tag" },
      { slug: "tree", name: "Tree" },
      { slug: "media-card", name: "Media Card" },
      { slug: "collection-card", name: "Collection Card" },
      { slug: "empty-state", name: "Empty State" },
    ],
  },
  {
    name: "Overlays and actions",
    items: [
      { slug: "tooltip", name: "Tooltip" },
      { slug: "overflow-menu", name: "Overflow Menu" },
      { slug: "confirm-dialog", name: "Confirm Dialog" },
    ],
  },
];

// antd's own components that Prism's theme changes (src/theme.js, and the global CSS it loads). Their
// pages say what's changed and why; usage and rules are hidden for now (`hide: ["usage"]`).
groups.push({
  name: "Ant Design",
  items: [
    { slug: "antd-auto-complete", name: "Auto Complete" },
    { slug: "antd-badge", name: "Badge" },
    { slug: "antd-button", name: "Button" },
    { slug: "antd-cascader", name: "Cascader" },
    { slug: "antd-checkbox", name: "Checkbox" },
    { slug: "antd-date-picker", name: "Date Picker" },
    { slug: "antd-dropdown", name: "Dropdown" },
    { slug: "antd-input", name: "Input" },
    { slug: "antd-layout", name: "Layout" },
    { slug: "antd-menu", name: "Menu" },
    { slug: "antd-message", name: "Message" },
    { slug: "antd-modal", name: "Modal" },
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
    { slug: "antd-table", name: "Table" },
    { slug: "antd-time-picker", name: "Time Picker" },
    { slug: "antd-tooltip", name: "Tooltip" },
    { slug: "antd-tour", name: "Tour" },
    { slug: "antd-transfer", name: "Transfer" },
    { slug: "antd-tree", name: "Tree" },
    { slug: "antd-tree-select", name: "Tree Select" },
  ],
});

export const components = groups.flatMap((g) =>
  g.items.map((item) => ({ ...item, group: g.name })),
);

/** @param {string} slug */
export function findComponent(slug) {
  return components.find((c) => c.slug === slug);
}
