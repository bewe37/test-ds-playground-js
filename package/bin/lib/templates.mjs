// The code init writes into an app, in the app's own quote style (`q`) and with or without semicolons
// (`s`), as its other files are written.

export const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Courier+Prime:ital,wght@0,400;0,700;1,400;1,700&display=swap';

/** The font links, for a JSX <head> (Next.js). */
export function fontLinksJsx(indent, q) {
  return [
    `${indent}{/* Inter and Courier Prime: the fonts Prism's theme names. */}`,
    `${indent}<link rel=${q}preconnect${q} href=${q}https://fonts.googleapis.com${q} />`,
    `${indent}<link rel=${q}preconnect${q} href=${q}https://fonts.gstatic.com${q} crossOrigin=${q}${q} />`,
    `${indent}{/* eslint-disable-next-line @next/next/no-page-custom-font -- the root layout: every page gets them. */}`,
    `${indent}<link rel=${q}stylesheet${q} href=${q}${FONTS_HREF}${q} />`,
  ].join('\n');
}

/**
 * For index.html (Vite), between markers so a second run finds them: the font links and, given the two
 * modes' colours, a script that paints the page in the mode prism-providers stored, before the app
 * loads (PrismProvider paints it only once React runs, so a dark reader would see a white page first).
 */
export function fontLinksHtml(indent, colors) {
  const paint = colors
    ? [
        `${indent}<script>`,
        `${indent}  // The mode prism-providers keeps in localStorage, painted before the app loads.`,
        `${indent}  try {`,
        `${indent}    var dark = localStorage.getItem('mode') === 'dark';`,
        `${indent}    var root = document.documentElement.style;`,
        `${indent}    root.colorScheme = dark ? 'dark' : 'light';`,
        `${indent}    root.backgroundColor = dark ? '${colors.dark.background}' : '${colors.light.background}';`,
        `${indent}    root.color = dark ? '${colors.dark.text}' : '${colors.light.text}';`,
        `${indent}  } catch (e) {}`,
        `${indent}</script>`,
      ]
    : [];
  return [
    `${indent}<!-- prism:start: Inter and Courier Prime, the fonts Prism's theme names${colors ? '; the stored mode\'s colours' : ''} -->`,
    `${indent}<link rel="preconnect" href="https://fonts.googleapis.com" />`,
    `${indent}<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />`,
    `${indent}<link rel="stylesheet" href="${FONTS_HREF}" />`,
    ...paint,
    `${indent}<!-- prism:end -->`,
  ].join('\n');
}

/** The page CSS Prism needs from the app (the README's Page CSS), between markers. */
export const PAGE_CSS = `/* prism:start: page CSS for Prism (its styles.css sets nothing on <html> or <body>). Yours to edit. */
html,
body {
  height: 100%; /* App Shell fills the window */
}

body {
  margin: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
/* prism:end */
`;

/** Next.js: the providers file beside the root layout. The mode is in state and in a cookie the layout reads. */
export function nextProviders({ name, ts, q, s }) {
  const types = ts
    ? {
        imports: `import { createContext, useContext, useState, type ReactNode } from ${q}react${q}${s}`,
        mode: `\nexport type Mode = ${q}light${q} | ${q}dark${q}${s}\n`,
        context: `createContext<{ mode: Mode; setMode: (mode: Mode) => void }>`,
        props: `: { initialMode?: Mode; children: ReactNode }`,
        state: `useState<Mode>`,
        next: `next: Mode`,
      }
    : {
        imports: `import { createContext, useContext, useState } from ${q}react${q}${s}`,
        mode: '',
        context: 'createContext',
        props: '',
        state: 'useState',
        next: 'next',
      };
  return `${q}use client${q}${s}

// Added by \`npx ${name} init\`: Prism round the whole app, with the colour mode ('light' or 'dark') in
// state and in a cookie, which the root layout reads so the server renders the mode the reader picked.
// Yours to edit.

${types.imports}
import { PrismProvider } from ${q}${name}${q}${s}
${types.mode}
const ModeContext = ${types.context}({ mode: ${q}light${q}, setMode: () => {} })${s}

/** The colour mode and its setter, for a theme switch anywhere in the app. */
export function useMode() {
  return useContext(ModeContext)${s}
}

export function PrismProviders({ initialMode = ${q}light${q}, children }${types.props}) {
  const [mode, setMode] = ${types.state}(initialMode)${s}
  const changeMode = (${types.next}) => {
    setMode(next)${s}
    // Kept for a year, so the server renders this mode on the next visit.
    document.cookie = \`mode=\${next}; path=/; max-age=31536000; samesite=lax\`${s}
  }${s}
  return (
    <ModeContext value={{ mode, setMode: changeMode }}>
      <PrismProvider mode={mode}>{children}</PrismProvider>
    </ModeContext>
  )${s}
}
`;
}

/** Vite: the providers file beside main. No server render, so the mode is kept in localStorage. */
export function viteProviders({ name, ts, q, s }) {
  const t = ts
    ? {
        imports: `import { createContext, useContext, useState, type ReactNode } from ${q}react${q}${s}`,
        mode: `\nexport type Mode = ${q}light${q} | ${q}dark${q}${s}\n`,
        context: `createContext<{ mode: Mode; setMode: (mode: Mode) => void }>`,
        stored: `(): Mode`,
        props: `: { children: ReactNode }`,
        state: `useState<Mode>`,
        next: `next: Mode`,
      }
    : {
        imports: `import { createContext, useContext, useState } from ${q}react${q}${s}`,
        mode: '',
        context: 'createContext',
        stored: '()',
        props: '',
        state: 'useState',
        next: 'next',
      };
  return `// Added by \`npx ${name} init\`: Prism round the whole app, with the colour mode ('light' or 'dark') in
// state and in localStorage, so it's the same on the next visit. Yours to edit.

${t.imports}
import { PrismProvider } from ${q}${name}${q}${s}
${t.mode}
const ModeContext = ${t.context}({ mode: ${q}light${q}, setMode: () => {} })${s}

/** The colour mode and its setter, for a theme switch anywhere in the app. */
export function useMode() {
  return useContext(ModeContext)${s}
}

function storedMode${t.stored} {
  try {
    return localStorage.getItem(${q}mode${q}) === ${q}dark${q} ? ${q}dark${q} : ${q}light${q}${s}
  } catch {
    return ${q}light${q}${s}
  }
}

export function PrismProviders({ children }${t.props}) {
  const [mode, setMode] = ${t.state}(storedMode)${s}
  const changeMode = (${t.next}) => {
    setMode(next)${s}
    try {
      localStorage.setItem(${q}mode${q}, next)${s}
    } catch {
      // Private browsing: the mode lasts until the page closes.
    }
  }${s}
  return (
    <ModeContext value={{ mode, setMode: changeMode }}>
      <PrismProvider mode={mode}>{children}</PrismProvider>
    </ModeContext>
  )${s}
}
`;
}

/** The ESLint rule's block for an eslint.config file, between markers. */
export function eslintBlock({ name, docsUrl, list, level, q, s }) {
  const rows = list
    .map(({ name: n, use, page }) => `  { name: ${q}${n}${q}, use: ${q}${use}${q}, page: ${q}${page}${q} },`)
    .join('\n');
  const about =
    level === 'warn'
      ? `// prism:start: antd components Prism replaces. Importing them from antd warns, listing what's left to
// move to Prism; make it "error" once nothing is.`
      : `// prism:start: antd components Prism replaces. Importing them from antd is an error (the app had none
// of them when Prism was added); "warn" instead lets an app move to Prism a screen at a time.`;
  return `${about}
const prismInstead = [
${rows}
]${s}

const prismConfig = [
  // Empty State's drawings, copied in by \`npx ${name} init\`: Prism's files, not the app's.
  { ignores: [${q}public/hairline/**${q}] },
  {
    files: [${q}**/*.{js,jsx,ts,tsx}${q}],
    rules: {
      ${q}no-restricted-imports${q}: [
        ${q}${level}${q},
        {
          paths: prismInstead.map(({ name, use, page }) => ({
            name: ${q}antd${q},
            importNames: [name],
            message: \`Prism replaces antd's \${name}: use \${use}. See node_modules/${name}/docs/\${page}.md or ${docsUrl}/\${page}.\`,
          })),
        },
      ],
    },
  },
]${s}
// prism:end`;
}
