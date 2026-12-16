<!-- prism:start -->
## UI: Prism ({{name}})

This app's UI is Prism, a design system on antd 6. Before writing or changing UI, read `node_modules/{{name}}/docs/index.md`, then the page for each component you use (`node_modules/{{name}}/docs/<component>.md`): props, states, examples and rules.

- Import Prism's components from `{{name}}`. Use Prism's, never antd's, for these: Dialog (`useDialog`) instead of antd's `Modal`, `Dropdown` instead of antd's `Dropdown`, Data Table (`DataTable`) instead of antd's `Table`, `Tooltip` instead of antd's `Tooltip`, and `Tag` instead of antd's `Tag`. ESLint's `no-restricted-imports` rule enforces this.
- Everything else (Button, Select, Form, Input...) comes from `antd` as usual: Prism's theme styles it. Don't restyle antd with your own colours or sizes: use the theme's tokens (`theme.useToken()`).
- The app is wrapped once in `PrismProvider` (light or dark) and imports `{{name}}/styles.css` once. Check UI in both modes.
- Prism's source is in `node_modules/{{name}}/` (readable, commented). Don't edit it there: ask for a change to Prism.
<!-- prism:end -->
