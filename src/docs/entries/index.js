// Each entry's loader, by slug: static imports Next can see, so each page bundles only its own entry
// (and its examples), rather than every entry through a computed path.

export const entries = {
  "app-shell": () => import("./app-shell"),
  sidebar: () => import("./sidebar"),
  "section-card": () => import("./section-card"),
  "input-field": () => import("./input-field"),
  "color-picker": () => import("./color-picker"),
  "data-table": () => import("./data-table"),
  tag: () => import("./tag"),
  tree: () => import("./tree"),
  "media-card": () => import("./media-card"),
  "collection-card": () => import("./collection-card"),
  "empty-state": () => import("./empty-state"),
  tooltip: () => import("./tooltip"),
  "overflow-menu": () => import("./overflow-menu"),
  "confirm-dialog": () => import("./confirm-dialog"),
  "antd-button": () => import("./antd-button"),
  "antd-input": () => import("./antd-input"),
  "antd-select": () => import("./antd-select"),
  "antd-auto-complete": () => import("./antd-auto-complete"),
  "antd-checkbox": () => import("./antd-checkbox"),
  "antd-radio": () => import("./antd-radio"),
  "antd-switch": () => import("./antd-switch"),
  "antd-slider": () => import("./antd-slider"),
  "antd-date-picker": () => import("./antd-date-picker"),
  "antd-time-picker": () => import("./antd-time-picker"),
  "antd-cascader": () => import("./antd-cascader"),
  "antd-tree-select": () => import("./antd-tree-select"),
  "antd-tree": () => import("./antd-tree"),
  "antd-transfer": () => import("./antd-transfer"),
  "antd-steps": () => import("./antd-steps"),
  "antd-tooltip": () => import("./antd-tooltip"),
  "antd-popover": () => import("./antd-popover"),
  "antd-popconfirm": () => import("./antd-popconfirm"),
  "antd-dropdown": () => import("./antd-dropdown"),
  "antd-modal": () => import("./antd-modal"),
  "antd-notification": () => import("./antd-notification"),
  "antd-message": () => import("./antd-message"),
  "antd-tour": () => import("./antd-tour"),
  "antd-table": () => import("./antd-table"),
  "antd-menu": () => import("./antd-menu"),
  "antd-segmented": () => import("./antd-segmented"),
  "antd-layout": () => import("./antd-layout"),
  "antd-splitter": () => import("./antd-splitter"),
  "antd-badge": () => import("./antd-badge"),
};

/** @param {string} slug */
export async function loadEntry(slug) {
  const load = entries[slug];
  if (!load) return null;
  return (await load()).default;
}
