import Link from "next/link";
import { components } from "../../../docs/registry";
import { CustomTag } from "../_components/CustomTag";
import { PageActions } from "../_components/PageActions";

export const metadata = {
  title: "Components",
  description:
    "Every component in Prism: its own, and the antd ones the theme changes.",
};

// Every component, A–Z, as plain links in a grid: Prism's own carry the Custom tag, as in the sidebar.
// The list is the sidebar's (src/docs/registry.js), so a new entry shows up here too.

const LEDE =
  "Every component in Prism: our own, and the antd ones the theme changes.";

const markdown = [
  "# Components",
  "",
  LEDE,
  "",
  ...components.map(
    (c) =>
      `- [${c.name}](/docs/${c.slug}): ${c.antd ? "antd’s, restyled by Prism’s theme" : "Prism’s own (Custom)"}`,
  ),
  "",
].join("\n");

export default function ComponentsPage() {
  return (
    <div className="docs-page docs-page-wide">
      <article className="docs-article">
        <header className="docs-header">
          <div className="docs-title-row">
            <h1 className="docs-h1">Components</h1>
            <div className="docs-actions">
              <PageActions markdown={markdown} />
            </div>
          </div>
          <p className="docs-lede">{LEDE}</p>
        </header>

        <ul className="docs-index" aria-label="Components">
          {components.map((c) => (
            <li key={c.slug}>
              <Link href={`/docs/${c.slug}`} className="docs-index-link">
                <span className="docs-index-name">{c.name}</span>
                {!c.antd && <CustomTag />}
              </Link>
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}
