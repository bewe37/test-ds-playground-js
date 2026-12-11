import Link from "next/link";
import { findComponent } from "../../../docs/registry";
import { CodeView } from "./CodeView";
import { CopyButton } from "./CopyButton";
import { ExternalLink } from "./ExternalLink";
import { Preview } from "./Preview";
import { storyUrl } from "./storybook";
import { Text } from "./Text";
import { Toc } from "./Toc";
import { TokenTable } from "./TokenTable";

// A component's page: its entry (src/docs/entries/<slug>.js) in the nine sections every entry has, in
// order (src/docs/README.md). Rendered on the server; only the examples, the token values, copying and
// "On this page" run in the browser.

const SECTIONS = [
  { id: "examples", label: "Examples" },
  { id: "variants", label: "Variants" },
  { id: "states", label: "States" },
  { id: "props", label: "Props" },
  { id: "usage", label: "Usage" },
  { id: "when-to-use", label: "When to use", level: 2 },
  { id: "when-not-to-use", label: "When not to use", level: 2 },
  { id: "rules", label: "Rules", level: 2 },
  { id: "accessibility", label: "Accessibility" },
  { id: "tokens", label: "Tokens" },
  { id: "related", label: "Related" },
];

// The Usage section and its parts, which an entry can hide (`hide: ["usage"]`), as antd's pages do
// while their usage is still being written.
const USAGE_IDS = new Set(["usage", "when-to-use", "when-not-to-use", "rules"]);

/** The page's sections, less the hidden ones, with Prism adjustments after Examples when it has any. */
function sectionsFor(entry) {
  const hidden = new Set(entry.hide ?? []);
  return SECTIONS.flatMap((s) => {
    if (hidden.has("usage") && USAGE_IDS.has(s.id)) return [];
    if (s.id === "examples" && entry.adjustments?.length)
      return [s, { id: "adjustments", label: "Prism adjustments" }];
    return [s];
  });
}

const notApplicable = (section) =>
  section && !Array.isArray(section) && section.notApplicable;

function NotApplicable({ reason }) {
  return (
    <p className="docs-muted">
      Not applicable: <Text>{reason}</Text>
    </p>
  );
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

function List({ items }) {
  return (
    <ul className="docs-list">
      {items.map((item, i) => (
        <li key={i}>
          <Text>{item}</Text>
        </li>
      ))}
    </ul>
  );
}

/** A related component: a link to its page when it has one. */
function Ref({ to }) {
  const c = findComponent(to);
  if (c) {
    return (
      <Link href={`/docs/${c.slug}`} className="docs-link">
        {c.group === "Ant Design" ? `antd ${c.name}` : c.name}
      </Link>
    );
  }
  return <span>{to}</span>;
}

/**
 * @param {{ entry: object, examples: { title: string, caption?: string, file: string, code: string, element: import('react').ReactNode }[], markdown: string }} props
 */
export function ComponentDoc({ entry, examples, markdown }) {
  const meta = findComponent(entry.slug);
  const [hero, ...more] = examples;
  const usage = entry.usage ?? {};
  const showUsage = !(entry.hide ?? []).includes("usage");
  const tokenItems = notApplicable(entry.tokens) ? [] : entry.tokens;

  return (
    <div className="docs-page">
      <article className="docs-article">
        <header className="docs-header">
          <nav aria-label="Breadcrumb">
            <ol className="docs-breadcrumb">
              <li>
                <Link href="/docs">Components</Link>
              </li>
              <li aria-current="page">{meta?.group}</li>
            </ol>
          </nav>
          <div className="docs-title-row">
            <h1 className="docs-h1">{entry.name}</h1>
            <div className="docs-actions">
              <CopyButton text={markdown} label="Copy page as Markdown">
                Copy page
              </CopyButton>
              {entry.antd?.url && (
                <ExternalLink href={entry.antd.url} className="docs-button">
                  antd docs
                </ExternalLink>
              )}
              {entry.storybook && (
                <ExternalLink
                  href={storyUrl(entry.storybook)}
                  className="docs-button"
                >
                  Storybook
                </ExternalLink>
              )}
            </div>
          </div>
          <p className="docs-lede">
            <Text>{entry.description}</Text>
          </p>
          <div className="docs-import">
            <code>{entry.import}</code>
            <CopyButton text={entry.import} label="Copy import" />
          </div>
          <dl className="docs-facts">
            <div>
              <dt>Source</dt>
              <dd>
                <code className="docs-code-inline">{entry.source}</code>
              </dd>
            </div>
            <div>
              <dt>Runs on</dt>
              <dd>
                {entry.runtime === "server"
                  ? "Server or client"
                  : "Client only"}
              </dd>
            </div>
          </dl>
        </header>

        {hero && <Example example={hero} hero />}

        <Section id="examples" title="Examples">
          {more.length ? (
            more.map((ex) => <Example key={ex.file} example={ex} />)
          ) : (
            <p className="docs-muted">The example above is the only one.</p>
          )}
        </Section>

        {entry.adjustments?.length > 0 && (
          <Section id="adjustments" title="Prism adjustments">
            <p className="docs-muted">
              What Prism changes from antd’s default, and why. Everything else
              is antd’s own.
            </p>
            <dl className="docs-defs">
              {entry.adjustments.map((a) => (
                <div key={a.what}>
                  <dt>
                    <Text>{a.what}</Text>
                  </dt>
                  <dd>
                    <Text>{a.change}</Text> <Text>{a.why}</Text>{" "}
                    <span className="docs-muted">
                      (<Text>{`\`${a.source}\``}</Text>)
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </Section>
        )}

        <Section id="variants" title="Variants">
          {notApplicable(entry.variants) ? (
            <NotApplicable reason={entry.variants.notApplicable} />
          ) : (
            entry.variants.map((axis) => (
              <Sub
                key={axis.axis}
                title={<code className="docs-code-inline">{axis.axis}</code>}
              >
                <dl className="docs-defs">
                  {axis.values.map((v) => (
                    <div key={v.value}>
                      <dt>
                        <code className="docs-code-inline">{v.value}</code>
                      </dt>
                      <dd>
                        <Text>{v.job}</Text>
                      </dd>
                    </div>
                  ))}
                </dl>
              </Sub>
            ))
          )}
        </Section>

        <Section id="states" title="States">
          {notApplicable(entry.states) ? (
            <NotApplicable reason={entry.states.notApplicable} />
          ) : (
            <dl className="docs-defs">
              {entry.states.map((s) => (
                <div key={s.name}>
                  <dt>{s.name}</dt>
                  <dd>
                    <Text>{s.does}</Text>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </Section>

        <Section id="props" title="Props">
          {notApplicable(entry.props) ? (
            <NotApplicable reason={entry.props.notApplicable} />
          ) : (
            <div
              className="docs-table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Props table"
            >
              <table className="docs-table">
                <thead>
                  <tr>
                    <th scope="col">Prop</th>
                    <th scope="col">Type</th>
                    <th scope="col">Default</th>
                    <th scope="col">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {entry.props.map((p) => (
                    <tr key={p.name}>
                      <th scope="row">
                        <code className="docs-code-inline">{p.name}</code>
                        {p.required && (
                          <span className="docs-required">Required</span>
                        )}
                      </th>
                      <td>
                        <code className="docs-code-inline docs-type">
                          {p.type}
                        </code>
                      </td>
                      <td>
                        {p.default && p.default !== "—" ? (
                          <code className="docs-code-inline">{p.default}</code>
                        ) : (
                          <span className="docs-token-none">—</span>
                        )}
                      </td>
                      <td>
                        <Text>{p.description}</Text>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {entry.parts?.length > 0 && (
            <Sub title="Parts">
              <dl className="docs-defs">
                {entry.parts.map((p) => (
                  <div key={p.name}>
                    <dt>
                      <code className="docs-code-inline">{p.name}</code>
                    </dt>
                    <dd>
                      <Text>{p.job}</Text>
                    </dd>
                  </div>
                ))}
              </dl>
            </Sub>
          )}
        </Section>

        {showUsage && (
          <Section id="usage" title="Usage">
            <div className="docs-usage-grid">
              <Sub id="when-to-use" title="When to use">
                <ul className="docs-list docs-list-do">
                  {(usage.whenToUse ?? []).map((t, i) => (
                    <li key={i}>
                      <Text>{t}</Text>
                    </li>
                  ))}
                </ul>
              </Sub>
              <Sub id="when-not-to-use" title="When not to use">
                <ul className="docs-list docs-list-dont">
                  {(usage.whenNotToUse ?? []).map((w, i) => (
                    <li key={i}>
                      <Text>{w.text}</Text>
                      {w.instead && (
                        <span className="docs-instead">
                          {" "}
                          Use <Ref to={w.instead} /> instead.
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </Sub>
            </div>

            <Sub id="rules" title="Rules">
              {usage.rules?.length ? (
                <ol className="docs-rules">
                  {usage.rules.map((r) => (
                    <li key={r.id} className="docs-rule">
                      <p className="docs-rule-text">
                        <Text>{r.rule}</Text>
                      </p>
                      {(r.dont || r.do) && (
                        <div className="docs-dodont">
                          {r.dont && (
                            <div className="docs-dont">
                              <p className="docs-dodont-label">
                                <DontIcon /> Don’t
                              </p>
                              <code>{r.dont}</code>
                            </div>
                          )}
                          {r.do && (
                            <div className="docs-do">
                              <p className="docs-dodont-label">
                                <DoIcon /> Do
                              </p>
                              <code>{r.do}</code>
                            </div>
                          )}
                        </div>
                      )}
                      <p className="docs-rule-meta">
                        <code>{r.id}</code> · <Text>{r.evidence}</Text>
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="docs-muted">No rules yet.</p>
              )}
            </Sub>

            {usage.content?.length > 0 && (
              <Sub title="Content">
                <List items={usage.content} />
              </Sub>
            )}
            {usage.limits?.length > 0 && (
              <Sub title="Limits">
                <List items={usage.limits} />
              </Sub>
            )}
          </Section>
        )}

        <Section id="accessibility" title="Accessibility">
          {notApplicable(entry.accessibility) ? (
            <NotApplicable reason={entry.accessibility.notApplicable} />
          ) : (
            <List items={entry.accessibility} />
          )}
        </Section>

        <Section id="tokens" title="Tokens">
          {notApplicable(entry.tokens) ? (
            <NotApplicable reason={entry.tokens.notApplicable} />
          ) : (
            tokenItems.map((g) => (
              <Sub key={g.group} title={g.group}>
                <TokenTable items={g.items} label={`${g.group} tokens`} />
              </Sub>
            ))
          )}
        </Section>

        <Section id="related" title="Related">
          {notApplicable(entry.related) ? (
            <NotApplicable reason={entry.related.notApplicable} />
          ) : (
            <dl className="docs-defs">
              {entry.related.map((r) => (
                <div key={r.slug ?? r.name}>
                  <dt>{r.slug ? <Ref to={r.slug} /> : r.name}</dt>
                  <dd>
                    <Text>{r.when}</Text>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </Section>

        <details className="docs-about">
          <summary>About this entry</summary>
          <p className="docs-muted">
            Written from the component’s code, stories and the pages that use
            it. What it was written from, and what’s still open:
          </p>
          {entry.defects?.length > 0 && (
            <Sub title="Defects">
              <List items={entry.defects} />
            </Sub>
          )}
          {entry.conflicts?.length > 0 && (
            <Sub title="Conflicts">
              <List items={entry.conflicts} />
            </Sub>
          )}
          {entry.guessed?.length > 0 && (
            <Sub title="Judgement calls">
              <List items={entry.guessed} />
            </Sub>
          )}
          <Sub title="Sources">
            <List items={(entry.sources ?? []).map((s) => `\`${s}\``)} />
          </Sub>
        </details>
      </article>

      <aside className="docs-aside">
        <Toc items={sectionsFor(entry)} />
      </aside>
    </div>
  );
}

function Example({ example, hero = false }) {
  return (
    <figure className="docs-example" data-hero={hero || undefined}>
      {!hero && (
        <figcaption className="docs-example-caption">
          <h3 className="docs-h3">{example.title}</h3>
          {example.caption && (
            <p>
              <Text>{example.caption}</Text>
            </p>
          )}
        </figcaption>
      )}
      <Preview
        label={example.title}
        file={example.file}
        code={example.code}
        codeView={<CodeView code={example.code} />}
        frame={example.frame}
      >
        {example.element}
      </Preview>
      {hero && example.caption && (
        <figcaption className="docs-example-caption docs-example-caption-hero">
          <Text>{example.caption}</Text>
        </figcaption>
      )}
    </figure>
  );
}

function DoIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

function DontIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
