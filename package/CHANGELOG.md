# Changelog

{{name}} follows [semantic versioning](https://semver.org): a patch (0.1.x) fixes something without
changing how it's used; a minor (0.x.0) adds something; a major changes or removes something, with what
to do about it written here. While Prism is 0.x, a minor may also break: read its entry before you update.

## 0.1.0

First release.

- The theme for antd 6, light and dark (`themes`, `typography`, `locale`, `floatingConfigs`), built from
  the Figma tokens, which ship too (`tokens/light.json`, `tokens/dark.json`).
- `PrismProvider`: the theme for a mode, round the whole app, with each mode in its own CSS-variable scope.
- Components: App Shell, Collection Card, Color Picker, Data Table, Dialog, Dropdown, Empty State, Input
  Field, Media Card, Player Controls, Section Card, Sidebar, Tag, Timeline, Tooltip and Tree, plus the
  helpers `KeyboardShortcut`, `isApplePlatform` and `formatTime`.
- Global styles in `styles.css`.
- A Markdown page per component in `docs/`, an AGENTS.md block and an ESLint rule.
- `prism init` (`npx {{name}} init`): sets Prism up in a Next.js App Router or Vite + React app.
- Loose TypeScript declarations: every export is `any` for now, so a strict TypeScript app can import it.
