# {{name}}

Prism is Mobii's design system on [antd 6](https://ant.design): its theme (light and dark, built from the
Figma tokens), its own components (Dialog, Dropdown, Data Table, Tooltip, Tag, Sidebar, App Shell and
more), and `PrismProvider` to put them in an app. Docs site: {{docsUrl}}

The code ships as plain, readable ES modules with its comments and JSDoc, and with a Markdown page per
component in `docs/`, so you (and your coding agent) can read it in `node_modules/{{name}}/`.

## Quick start: init

In a Next.js (App Router) or Vite + React app, with access to the registry set up (see [Install](#install)),
run this in the app's folder:

```sh
npx {{name}} init
# or
pnpm dlx {{name}} init
yarn dlx {{name}} init
bunx {{name}} init
```

`init` does the setup below for you:

- installs `{{name}}` and the peers that are missing, with your package manager (and, in Next.js, makes
  sure there's one `@ant-design/cssinjs`: see [Install](#install)). If the install fails it stops there,
  before changing any file;
- wraps the app in `PrismProvider` (a new `prism-providers` file beside the layout or `main`, which keeps
  light or dark in a cookie in Next.js, or in localStorage in Vite);
- imports `styles.css`, and adds the fonts and the page CSS;
- copies Empty State's drawings to `public/hairline/`;
- adds the AGENTS.md block and the ESLint rule.

It only patches files shaped like create-next-app's or create-vite's. For anything else it changes
nothing and prints what to add, and where. Run it again at any time: what's already set up stays as it
is. It backs up each file it changes to `node_modules/.cache/prism-init/<time>/`.

| Option | |
| --- | --- |
| `--dry-run` | Show the changes and make none. |
| `--cwd <dir>` | The app's folder, with its `package.json` (default: the current folder, or the nearest one above it with a `package.json`). |
| `--skip-install` | Print the install command instead of running it. |
| `--yes` | Accepted for scripts. `init` never asks anything. |
| `--help` | The commands and options. |

It exits 0 when Prism is set up, 1 when something failed (see "Failed" in its output), and 2 when the
layout or Vite's `main` couldn't be patched safely, so the app isn't wrapped yet (see "To do by hand").

The rest of this README is the same setup, by hand.

## Install

It's a private package. Point the `@mobii` scope at the registry it's published to, with a token that can
read it, in your project's `.npmrc` (commit this; keep the token in an environment variable, not the file):

```ini
@mobii:registry=https://<your-registry-url>/
//<your-registry-host-and-path>/:_authToken=${NPM_TOKEN}
```

Then install it with its peers:

```sh
npm install {{name}} antd @ant-design/icons react react-dom
# Next.js only: antd's style registry, for server rendering
npm install @ant-design/nextjs-registry
```

Peers: `react` and `react-dom` 19, `antd` ^6.6, `@ant-design/icons` ^6. Nothing else: no build config,
no `transpilePackages`, no loaders.

**Next.js: one `@ant-design/cssinjs`.** antd 6.7 pins `@ant-design/cssinjs` to `~2.1`, while
`@ant-design/nextjs-registry` takes `^2.1`, so a fresh install has two copies (2.1 for antd, 2.2 for the
registry). antd writes the theme's CSS variables through its copy and the registry collects styles from
its own, so the server's HTML has the components without their colours until React loads. Check with
`npm ls @ant-design/cssinjs`; if it lists two versions, install antd's range as your own dependency
(`npm install @ant-design/cssinjs@~2.1.2` with antd 6.7), which leaves one. `init` does this.

## Set up

### Next.js (App Router)

Wrap the app in `PrismProvider`, inside antd's `AntdRegistry`, in the root layout, and import the global
styles there once, with your page CSS (see [Page CSS](#page-css)):

```jsx
// app/layout.js
import { connection } from 'next/server';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { PrismProvider } from '{{name}}';
import { themes } from '{{name}}/theme';
import '{{name}}/styles.css';
import './globals.css';

// Cache Components (create-next-app's default): AntdRegistry
// renders per request. Without it, delete this and connection().
export const instant = false;

const { colorBgContainer, colorText } = themes.light.token;

export default async function RootLayout({ children }) {
  await connection();
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Courier+Prime:ital,wght@0,400;0,700;1,400;1,700&display=swap"
        />
      </head>
      <body style={{ backgroundColor: colorBgContainer, color: colorText }}>
        <AntdRegistry>
          <PrismProvider mode="light">{children}</PrismProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
```

`PrismProvider` is a client component: from a server component pass it only serialisable props. To
switch between light and dark, see [Light and dark](#light-and-dark).

The style on `<body>` paints the page in the theme's colours in the server's HTML: create-next-app's
`globals.css` gives `<body>` a background of its own (white, or near-black on a dark OS), and
`PrismProvider` repaints it only once React has loaded.

**Cache Components** (`cacheComponents: true` in `next.config`, on by default in create-next-app 16):
AntdRegistry calls `Math.random()`, so it can't be prerendered into a static shell. `await connection()`
renders the layout per request, and `instant = false` lets the root layout block, which turns off Next's
static-shell validation for the app. Without Cache Components, delete both: Next rejects `instant` then.

### Vite (or another client-only setup)

There's no style registry to add:

```jsx
// main.jsx
import { createRoot } from 'react-dom/client';
import { PrismProvider } from '{{name}}';
import '{{name}}/styles.css';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <PrismProvider mode="light">
    <App />
  </PrismProvider>,
);
```

Load the fonts with the same `<link>` tags in `index.html`. `index.css` is your page CSS (see
[Page CSS](#page-css)).

### Page CSS

`styles.css` styles antd's components under the theme; it sets nothing on `<html>` or `<body>`, and
`PrismProvider` only paints their colours. Without page CSS of your own, the body keeps the browser's
8px margin and its serif font wherever antd doesn't set one. Add this to your global CSS
(`app/globals.css`, or `src/index.css` with Vite):

```css
html,
body {
  height: 100%; /* App Shell fills the window */
}

body {
  margin: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
```

That `font-family` is the theme's `token.fontFamily`. If you change it on `PrismProvider`, change it here
too. These rules aren't in `styles.css` on purpose: it's imported by every app that uses Prism,
including ones that add it to a page they already have, and element rules on `<html>` and `<body>`
would override that page's own. A fixed `font-family` there also couldn't follow a theme override.

### Light and dark

`mode` is `'light'` or `'dark'`. To switch, keep it in state in a client component of your own and pass
it down. In Next.js, store it in a cookie as well, so the server renders the mode the reader picked
and the page doesn't flash the other one first:

```jsx
// app/providers.jsx
'use client';

import { createContext, useContext, useState } from 'react';
import { PrismProvider } from '{{name}}';

const ModeContext = createContext({ mode: 'light', setMode: () => {} });

/** The colour mode and its setter, for a theme switch anywhere in the app. */
export function useMode() {
  return useContext(ModeContext);
}

export function Providers({ initialMode = 'light', children }) {
  const [mode, setMode] = useState(initialMode);
  const changeMode = (next) => {
    setMode(next);
    // Kept for a year, so the server renders this mode on the next visit.
    document.cookie = `mode=${next}; path=/; max-age=31536000; samesite=lax`;
  };
  return (
    <ModeContext value={{ mode, setMode: changeMode }}>
      <PrismProvider mode={mode}>{children}</PrismProvider>
    </ModeContext>
  );
}
```

```jsx
// app/layout.js
import { cookies } from 'next/headers';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { themes } from '{{name}}/theme';
import '{{name}}/styles.css';
import './globals.css';
import { Providers } from './providers';

export default async function RootLayout({ children }) {
  // The mode the reader picked last (providers.jsx stores it), so the server renders that one.
  const mode = (await cookies()).get('mode')?.value === 'dark' ? 'dark' : 'light';
  const { colorBgContainer, colorText } = themes[mode].token;
  return (
    // Painted on the server too: PrismProvider paints the page only once React has loaded.
    <html lang="en" style={{ colorScheme: mode, backgroundColor: colorBgContainer, color: colorText }}>
      <head>{/* the font <link> tags, as above */}</head>
      <body style={{ backgroundColor: colorBgContainer, color: colorText }}>
        <AntdRegistry>
          <Providers initialMode={mode}>{children}</Providers>
        </AntdRegistry>
      </body>
    </html>
  );
}
```

A theme switch anywhere in the app calls `setMode` from `useMode()`. Reading the cookie makes every
page render per request (Next.js's dynamic rendering), so `await connection()` isn't needed here; with
Cache Components on, keep `export const instant = false;` in this layout too. With Vite there's no
server render: keep the mode in `localStorage`, read it in `useState`'s initialiser, and paint the page
from it in `index.html` before the app loads (`init` adds this script, with the theme's colours):

```html
<script>
  try {
    var dark = localStorage.getItem('mode') === 'dark';
    var root = document.documentElement.style;
    root.colorScheme = dark ? 'dark' : 'light';
    root.backgroundColor = dark ? '#161617' : '#ffffff';
    root.color = dark ? '#eeeeee' : '#151515';
  } catch (e) {}
</script>
```

### Fonts

The theme sets `Inter` for text and `Courier Prime` for code, falling back to the system's fonts. The
package doesn't bundle them: load them as above, from Google Fonts, or self-host them under the same
family names (for example `@fontsource-variable/inter`, after which the family is named
`'Inter Variable'`: then set `theme={{ token: { fontFamily: "'Inter Variable', sans-serif" } }}` on
`PrismProvider`). `next/font` renames the family, so it won't match the theme unless you pass its name
the same way.

### Empty State's drawings

`EmptyState` draws a small animated figure, loaded at run time from your app's `/hairline/` path. Copy the
files into your public folder, for example on install:

```json
{
  "scripts": {
    "postinstall": "node -e \"require('fs').cpSync('node_modules/{{name}}/assets/hairline', 'public/hairline', { recursive: true })\""
  }
}
```

npm runs `postinstall` on a plain `npm install`, not on `npm install <package>`: after adding it, run
`npm run postinstall` once. Without the files, Empty State still shows its title, description and action,
with no drawing.

The path is absolute: Empty State asks for `/hairline/…` at the root of the site, whatever Next.js's
`basePath` or Vite's `base` is. An app served under a sub-path (`basePath: '/app'`) serves the files at
`/app/hairline/`, so the requests 404 and Empty State shows without its drawing. Until Prism takes a
base path, serve the files at the site's root too (from your web server or CDN), or accept Empty State
without the drawing there.

## Use

```jsx
'use client';

import { Button } from 'antd';
import { DataTable, Dropdown, EmptyState, Tag, Tooltip, useDialog } from '{{name}}';
```

Everything is exported from `{{name}}`, and each component from its own subpath too
(`{{name}}/Dialog`, `{{name}}/DataTable`...). The theme is `{{name}}/theme` (`themes.light`,
`themes.dark`), the raw Figma tokens `{{name}}/tokens/light.json` and `dark.json`.

Prism replaces five of antd's components. Use Prism's instead:

| Instead of antd's | Use |
| --- | --- |
| `Modal` | `useDialog` |
| `Dropdown` | `Dropdown` |
| `Table` | `DataTable` |
| `Tooltip` | `Tooltip` |
| `Tag` | `Tag` |

Everything else (Button, Select, Form, Input...) comes straight from `antd`: Prism's theme styles it.

## Docs, for you and your agent

Each component's page is in `node_modules/{{name}}/docs/` as Markdown: `index.md` lists them. They're
the docs site's pages ({{docsUrl}}) as its Copy page button gives them.

### AGENTS.md block

Paste `node_modules/{{name}}/AGENTS.snippet.md` into your app's `AGENTS.md` or `CLAUDE.md`. It points the
agent at the docs and tells it to use Prism's Dialog, Dropdown, Data Table, Tooltip and Tag rather than
antd's.

### ESLint rule

`node_modules/{{name}}/eslint.snippet.mjs` is the `no-restricted-imports` rule that flags importing those
five from `antd`, with a message naming Prism's. Copy it into your `eslint.config.mjs`. It ships at
`"warn"`, for an app that's moving to Prism: its warnings are the list of what's left. Make it `"error"`
when that list is empty, or from the start in a new app. The snippet is a whole config for Next.js:
outside Next.js, drop its `eslint-config-next` import and `...nextVitals`, and add its last block to your
own config.

## Updating

Prism follows semver; `CHANGELOG.md` in the package says what each version changes and what to do about
it. While it's 0.x, a minor version (0.2.0) may break things: read its entry first.

Let a bot open the update PRs. Renovate (`renovate.json`):

```json
{
  "packageRules": [{ "matchPackageNames": ["{{name}}"], "groupName": "Prism" }]
}
```

Dependabot (`.github/dependabot.yml`), with the registry and its token as a secret:

```yaml
version: 2
registries:
  prism:
    type: npm-registry
    url: https://<your-registry-url>
    token: ${{secrets.PRISM_NPM_TOKEN}}
updates:
  - package-ecosystem: npm
    directory: /
    registries: [prism]
    schedule: { interval: weekly }
    allow: [{ dependency-name: '{{name}}' }]
```

After an update, look through the app in light and dark.

## Developing Prism

To try a change before it's published, build the package in the Prism repo and pack it:

```sh
npm run build:package
cd dist/prism
npm pack
```

Then run `init` from the tarball, in the app:

```sh
npx --package=/path/to/prism/dist/prism/mobii-prism-{{version}}.tgz prism init
```

Run this way, `init` installs Prism from that file, and the peers from the registry. If Prism is already
installed, install the new tarball over it after each build:
`npm install /path/to/prism/dist/prism/mobii-prism-{{version}}.tgz`.
