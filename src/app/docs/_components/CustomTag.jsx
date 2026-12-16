// The tag on a component Prism built itself, not one of antd's (registry.js: antd's carry `antd: true`).
// Shown beside its name in the sidebar, on the Components page and beside its page's title, so a
// developer knows whether antd's own docs apply.
export function CustomTag() {
  return <span className="docs-tag">Custom</span>;
}
