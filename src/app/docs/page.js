import Link from "next/link";
import { groups } from "../../docs/registry";
import { summaries } from "../../docs/summaries";

export const metadata = {
  title: { absolute: "Prism" },
  description:
    "Prism, the design system behind Code: its components, when to use each, and the tokens they read.",
};

// The docs' front page: what Prism is, how an entry reads, and every component by what it's for.

const SECTIONS = [
  ["Examples", "Running, in either mode, with the code that made them."],
  [
    "Variants and states",
    "What changes how it looks or acts, and what a person can do in each state.",
  ],
  ["Props", "From the code: each one’s type, default and when to change it."],
  [
    "Usage",
    "When to reach for it, when to reach for something else instead, and the rules the app follows.",
  ],
  [
    "Accessibility",
    "What it rests on, its keys, its focus, and how it’s named for a screen reader.",
  ],
  ["Tokens", "The theme tokens it reads, with their values in light and dark."],
];

export default function DocsHome() {
  return (
    <div className="docs-page docs-page-wide">
      <article className="docs-article">
        <header className="docs-header">
          <h1 className="docs-h1">Prism</h1>
          <p className="docs-lede">
            The components behind Code, built on Ant Design and its theme. Start
            with Ant Design’s components; Prism’s are for what the product needs
            beyond them: the shell, settings, and video.
          </p>
          <p className="docs-body">
            <Link href="/docs/tokens" className="docs-link">
              Tokens
            </Link>{" "}
            lists the theme’s values. Every component page below reads the same
            way:
          </p>
          <dl className="docs-defs docs-defs-compact">
            {SECTIONS.map(([name, what]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{what}</dd>
              </div>
            ))}
          </dl>
        </header>

        {groups.map((g) => {
          const id = g.name.toLowerCase().replace(/\W+/g, "-");
          return (
            <section key={g.name} className="docs-section" aria-labelledby={id}>
              <h2 id={id} className="docs-h2">
                {g.name}
              </h2>
              <ul className="docs-cards">
                {g.items.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/docs/${c.slug}`} className="docs-card">
                      <span className="docs-card-name">{c.name}</span>
                      <span className="docs-card-text">
                        {summaries[c.slug] ?? "Being written."}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </article>
    </div>
  );
}
