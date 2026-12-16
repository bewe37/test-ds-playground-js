import { CodeView } from "../_components/CodeView";
import { CopyButton } from "../_components/CopyButton";
import { Text } from "../_components/Text";
import { TokenTable } from "../_components/TokenTable";
import { Toc } from "../_components/Toc";
import { GROUPS } from "./groups";
import { DARK_SELECTOR, EXPORTS } from "./tokenExport";

export const metadata = {
  title: "Tokens",
  description:
    "The theme tokens Prism’s components read, with their values in light and dark.",
};

// The Export section's snippets: the JSON in antd, the CSS outside it.
const JSON_SNIPPET = `import { ConfigProvider, theme } from "antd";
import prism from "./prism-theme.json";

// The file names each mode's algorithm ("default", "dark"): pass antd's own.
const prismThemes = {
  light: { ...prism.light, algorithm: theme.defaultAlgorithm },
  dark: { ...prism.dark, algorithm: theme.darkAlgorithm },
};

export function ThemeProvider({ mode, children }) {
  return <ConfigProvider theme={prismThemes[mode]}>{children}</ConfigProvider>;
}`;

const CSS_SNIPPET = `/* Or <link rel="stylesheet" href="prism-tokens.css">.
   Dark: ${DARK_SELECTOR.replace(/^\[|\]$/g, "")} on <html>, or on any element. */
@import "./prism-tokens.css";

.panel {
  padding: var(--prism-padding);
  border: var(--prism-line-width) solid var(--prism-color-border-secondary);
  border-radius: var(--prism-border-radius-lg);
  background: var(--prism-color-bg-container);
  color: var(--prism-color-text);
}`;

const FILES = [
  {
    ...EXPORTS.json,
    about:
      'The antd theme, light and dark: the global tokens and every component\'s. Pass a mode to `ConfigProvider` as its `theme`, with the antd algorithm its `algorithm` names: `theme.defaultAlgorithm` for `"default"`, `theme.darkAlgorithm` for `"dark"`.',
  },
  {
    ...EXPORTS.css,
    about: `The global tokens as antd resolves them, as CSS custom properties for code outside antd: light on \`:root\`, dark under \`${DARK_SELECTOR}\`.`,
  },
];

const SNIPPETS = [
  {
    id: "export-antd",
    title: "In an antd app",
    file: "ThemeProvider.jsx",
    code: JSON_SNIPPET,
  },
  {
    id: "export-css",
    title: "In CSS",
    file: "panel.css",
    code: CSS_SNIPPET,
    note: "Names are antd's, in kebab case after `--prism-`: `colorPrimary` is `--prism-color-primary`, `borderRadiusLG` is `--prism-border-radius-lg`, in px. The component tokens on this page are there too, after their component: `--prism-menu-dark-item-bg`, `--prism-layout-body-bg`.",
  },
];

function DownloadIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  );
}

function Export() {
  return (
    <section className="docs-section" aria-labelledby="export">
      <h2 id="export" className="docs-h2">
        <a href="#export" className="docs-anchor">
          Export
        </a>
      </h2>
      <p className="docs-body">
        Prism’s theme as files, for an antd app of your own or plain CSS. Both
        are built from the theme the app runs on, with Prism’s fixes to Figma’s
        values applied, so they match the values below.
      </p>
      <dl className="docs-defs docs-downloads">
        {FILES.map((f) => (
          <div key={f.file}>
            <dt>
              <a href={f.href} download={f.file} className="docs-button">
                <DownloadIcon />
                {f.file}
              </a>
            </dt>
            <dd>
              <Text>{f.about}</Text>
            </dd>
          </div>
        ))}
      </dl>
      {SNIPPETS.map((s) => (
        <div key={s.id} className="docs-sub">
          <h3 id={s.id} className="docs-h3">
            {s.title}
          </h3>
          <div className="docs-preview">
            <div className="docs-preview-bar">
              <span className="docs-file">{s.file}</span>
              <CopyButton text={s.code} label={`Copy ${s.file}`} />
            </div>
            <div className="docs-preview-code">
              <CodeView code={s.code} />
            </div>
          </div>
          {s.note && (
            <p className="docs-body docs-export-note">
              <Text>{s.note}</Text>
            </p>
          )}
        </div>
      ))}
      <div className="docs-sub">
        <h3 id="export-not-covered" className="docs-h3">
          What tokens don’t cover
        </h3>
        <p className="docs-body">
          <Text>
            {
              "Tokens are the theme, not the whole look. Prism also passes `typography`, `locale` and `floatingConfigs` (the outlines on tooltips, popovers and dropdowns) to `ConfigProvider`, and loads global CSS for floating surfaces, the Segmented control, text selection, narrow actions and tables. [Migrating to Prism](/docs/migrating) covers them."
            }
          </Text>
        </p>
      </div>
    </section>
  );
}

const TOC = [
  { id: "export", label: "Export" },
  ...GROUPS.map((g) => ({ id: g.id, label: g.title })),
];

export default function TokensPage() {
  return (
    <div className="docs-page">
      <article className="docs-article">
        <header className="docs-header">
          <h1 className="docs-h1">Tokens</h1>
          <p className="docs-lede">
            Every colour, size and radius a component uses has a name.
            Components read these names, never a raw value, so both modes and
            any change to the theme reach everything at once. Values here are
            read live from the theme the app runs on.
          </p>
        </header>
        <Export />
        {GROUPS.map((g) => (
          <section key={g.id} className="docs-section" aria-labelledby={g.id}>
            <h2 id={g.id} className="docs-h2">
              <a href={`#${g.id}`} className="docs-anchor">
                {g.title}
              </a>
            </h2>
            <p className="docs-body">{g.intro}</p>
            <TokenTable items={g.items} label={`${g.title} tokens`} />
          </section>
        ))}
      </article>
      <aside className="docs-aside">
        <Toc items={TOC} />
      </aside>
    </div>
  );
}
