import { PageActions } from "./_components/PageActions";
import { Text } from "./_components/Text";
import { Toc } from "./_components/Toc";

export const metadata = {
  title: { absolute: "Prism" },
  description:
    "Prism, Mobii’s design system on antd 6: what it is, why it exists, what’s in it and where to start.",
};

// The docs' front page: what Prism is, why it exists, what's in it and where to start. The words are
// data, written in the inline form Text reads (`code` and [links](/docs/slug)), so the page and its Copy
// page Markdown are the same text.

const LEDE =
  "Mobii’s design system, built on antd 6: one look and one way of working for every Mobii product.";

const SECTIONS = [
  {
    id: "what",
    label: "What Prism is",
    body: "Prism is Mobii’s design system, built on antd 6. It has three parts:",
    list: [
      "A theme, built from the Figma tokens, in light and dark.",
      "antd’s components, restyled by that theme: Button, Select, Form and the rest come straight from antd.",
      "Prism’s own components, for what antd lacks: the app shell and its sidebar, a confirm dialog, a menu that opens as a sheet on a phone, a table that loads as you scroll, and video controls.",
    ],
  },
  {
    id: "why",
    label: "Why it exists",
    body: "Mobii makes a suite of products, and Prism keeps them consistent: every product looks and behaves the same, so someone who knows one knows the next, and no team redesigns what another has already built. Every app installs Prism as a package, so one change in Prism reaches every app with its next update.",
  },
  {
    id: "contents",
    label: "What’s in it",
    defs: [
      [
        "Theme and tokens",
        "antd’s light and dark themes, built from the Figma variables. [Tokens](/docs/tokens) lists every value and exports them.",
      ],
      [
        "Components",
        "Prism’s own and the antd ones its theme changes, each with examples, props, accessibility notes and its tokens. [Components](/docs/components) lists them all.",
      ],
      [
        "Docs for developers and for Claude",
        "Each component page has a Copy page button that gives it as Markdown. The package ships the same pages in `node_modules/@mobii/prism/docs/`, with an AGENTS.md block that points Claude at them and tells it which antd components Prism replaces.",
      ],
    ],
  },
  {
    id: "start",
    label: "Where to start",
    list: [
      "[Installation](/docs/installation): add Prism to an app. A new project needs only this.",
      "[Migrating to Prism](/docs/migrating): move an existing app’s screens onto Prism, once it’s installed.",
      "[Components](/docs/components): every component, A–Z.",
      "[Tokens](/docs/tokens): the theme’s values, in light and dark.",
    ],
  },
];

const markdown = [
  "# Prism",
  "",
  LEDE,
  ...SECTIONS.flatMap((s) => [
    "",
    `## ${s.label}`,
    ...(s.body ? ["", s.body] : []),
    ...(s.list ? ["", ...s.list.map((item) => `- ${item}`)] : []),
    ...(s.defs
      ? ["", ...s.defs.map(([name, what]) => `- **${name}**: ${what}`)]
      : []),
  ]),
  "",
].join("\n");

export default function DocsHome() {
  return (
    <div className="docs-page">
      <article className="docs-article docs-guide">
        <header className="docs-header">
          <div className="docs-title-row">
            <h1 className="docs-h1">Prism</h1>
            <div className="docs-actions">
              <PageActions markdown={markdown} />
            </div>
          </div>
          <p className="docs-lede">{LEDE}</p>
        </header>

        {SECTIONS.map((s) => (
          <section key={s.id} className="docs-section" aria-labelledby={s.id}>
            <h2 id={s.id} className="docs-h2">
              <a href={`#${s.id}`} className="docs-anchor">
                {s.label}
              </a>
            </h2>
            {s.body && (
              <p className="docs-body">
                <Text>{s.body}</Text>
              </p>
            )}
            {s.list && (
              <ul className="docs-list docs-guide-list">
                {s.list.map((item) => (
                  <li key={item}>
                    <Text>{item}</Text>
                  </li>
                ))}
              </ul>
            )}
            {s.defs && (
              <dl className="docs-defs">
                {s.defs.map(([name, what]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>
                      <Text>{what}</Text>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        ))}
      </article>
      <aside className="docs-aside">
        <Toc items={SECTIONS} />
      </aside>
    </div>
  );
}
