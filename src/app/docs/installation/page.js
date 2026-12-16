import { readFile } from "node:fs/promises";
import path from "node:path";
import { CodeBlock } from "../_components/CodeBlock";
import { CodeTabs, CommandTabs } from "../_components/CommandTabs";
import { CodeView } from "../_components/CodeView";
import { Text } from "../_components/Text";
import { Toc } from "../_components/Toc";

export const metadata = {
  title: "Installation",
  description:
    "Add Prism to a Next.js or Vite app: run init, or set it up by hand in three steps.",
};

// Setting Prism up in an app: `@mobii/prism init`, or three steps by hand. The rest (page CSS, light and
// dark, Empty State's drawings, the ESLint rule, updating) is one line each here, in full in the
// package's README (package/README.md). The two wrap snippets were built (`next build`, `vite build`)
// in fresh create-next-app 16.5.1 (Cache Components on) and create-vite apps against the packed tarball;
// the AGENTS.md block is read from package/, as the package ships it.

const SECTIONS = [
  { id: "cli", label: "Use the CLI" },
  { id: "manual", label: "Manual setup" },
  { id: "more", label: "More" },
];

const INIT = {
  pnpm: "pnpm dlx @mobii/prism init",
  npm: "npx @mobii/prism init",
  yarn: "yarn dlx @mobii/prism init",
  bun: "bunx @mobii/prism init",
};

const PEERS = "antd @ant-design/icons @ant-design/nextjs-registry";
const INSTALL = {
  pnpm: `pnpm add @mobii/prism ${PEERS}`,
  npm: `npm install @mobii/prism ${PEERS}`,
  yarn: `yarn add @mobii/prism ${PEERS}`,
  bun: `bun add @mobii/prism ${PEERS}`,
};

const LAYOUT = `import { connection } from "next/server";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { PrismProvider } from "@mobii/prism";
import { themes } from "@mobii/prism/theme";
import "@mobii/prism/styles.css";
import "./globals.css";

// Cache Components (create-next-app's default): AntdRegistry
// renders per request. Without it, delete this and connection().
export const instant = false;

const { colorBgContainer, colorText } = themes.light.token;

export default async function RootLayout({ children }) {
  await connection();
  return (
    <html lang="en">
      <head>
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
`;

const VITE_MAIN = `import { createRoot } from "react-dom/client";
import { PrismProvider } from "@mobii/prism";
import "@mobii/prism/styles.css";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <PrismProvider mode="light">
    <App />
  </PrismProvider>,
);
`;

// One line each: what it is, and where the full version is.
const MORE = [
  "Page CSS: `body { margin: 0 }`, the theme’s font, and `height: 100%` for [App Shell](/docs/app-shell). README, “Page CSS”.",
  "Light and dark: switch `mode`, and keep it in a cookie so the server renders it without a flash. README, “Light and dark”.",
  "[Empty State](/docs/empty-state)’s drawings: copied to `public/hairline/` on install; they don’t load under a `basePath` or `base`. README, “Empty State’s drawings”.",
  "The ESLint rule: flags antd’s `Modal`, `Dropdown`, `Table`, `Tooltip` and `Tag`, at `warn`. README, “ESLint rule”.",
  "Updating: semver, `CHANGELOG.md`, and a Renovate or Dependabot config. README, “Updating”.",
  "An existing app: install, then [Migrating to Prism](/docs/migrating).",
];

const PACKAGE = path.join(process.cwd(), "package");

// The AGENTS.md block as the package ships it (scripts/build-package.mjs fills the same placeholders).
async function packageFile(file) {
  const template = JSON.parse(
    await readFile(path.join(PACKAGE, "package.json"), "utf8"),
  );
  const text = await readFile(path.join(PACKAGE, file), "utf8");
  return text
    .replaceAll("{{name}}", template.name)
    .replaceAll("{{version}}", template.version)
    .replaceAll("{{docsUrl}}", template.homepage);
}

function Section({ id, title, children }) {
  return (
    <section className="docs-section" aria-labelledby={id}>
      <h2 id={id} className="docs-h2">
        <a href={`#${id}`} className="docs-anchor">
          {title}
        </a>
      </h2>
      {children}
    </section>
  );
}

function Sub({ id, title, children }) {
  return (
    <div className="docs-sub">
      <h3 id={id} className="docs-h3">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Body({ children }) {
  return (
    <p className="docs-body">
      <Text>{children}</Text>
    </p>
  );
}

export default async function InstallationPage() {
  const agents = await packageFile("AGENTS.snippet.md");

  return (
    <div className="docs-page">
      <article className="docs-article docs-guide">
        <header className="docs-header">
          <h1 className="docs-h1">Installation</h1>
          <p className="docs-lede">Add Prism to a Next.js or Vite app.</p>
        </header>

        <Section id="cli" title="Use the CLI">
          <Body>Run init in your project; it sets Prism up for you.</Body>
          <CommandTabs label="Run init" commands={INIT} />
        </Section>

        <Section id="manual" title="Manual setup">
          <Body>For a project init can’t patch.</Body>
          <Sub id="install" title="1. Install the package and its peers">
            <CommandTabs label="Install" commands={INSTALL} />
            <Body>Leave out `@ant-design/nextjs-registry` with Vite.</Body>
            <Body>
              With Next.js, `npm ls @ant-design/cssinjs` should list one
              version. Two leave the server’s HTML unstyled: README, “Install”.
            </Body>
          </Sub>
          <Sub id="wrap" title="2. Wrap your app">
            <CodeTabs
              label="Wrap your app"
              tabs={[
                {
                  key: "next",
                  label: "Next.js",
                  file: "app/layout.js",
                  code: LAYOUT,
                  view: <CodeView code={LAYOUT} />,
                },
                {
                  key: "vite",
                  label: "Vite",
                  file: "src/main.jsx",
                  code: VITE_MAIN,
                  view: <CodeView code={VITE_MAIN} />,
                },
              ]}
            />
            <Body>
              {
                "With Vite, the font `<link>` goes in `index.html`. To switch modes, see Light and dark below."
              }
            </Body>
          </Sub>
          <Sub id="agents" title="3. Add the AGENTS.md block">
            <Body>
              Paste it into your `AGENTS.md` or `CLAUDE.md`, so Claude reads
              Prism’s docs in `node_modules/@mobii/prism/docs/`.
            </Body>
            <CodeBlock file="AGENTS.md" code={agents} />
          </Sub>
        </Section>

        <Section id="more" title="More">
          <Body>
            The package’s README (`node_modules/@mobii/prism/README.md`) has
            each in full.
          </Body>
          <ul className="docs-list docs-guide-list">
            {MORE.map((item) => (
              <li key={item}>
                <Text>{item}</Text>
              </li>
            ))}
          </ul>
        </Section>
      </article>
      <aside className="docs-aside">
        <Toc items={SECTIONS} />
      </aside>
    </div>
  );
}
