import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadEntry } from "../../../docs/entries";
import { entryToMarkdown } from "../../../docs/markdown";
import { components, findComponent } from "../../../docs/registry";
import { ComponentDoc } from "../_components/ComponentDoc";

// A component's page, built at build time for every component in the registry.

export const dynamicParams = false;

export function generateStaticParams() {
  return components.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const entry = await loadEntry(slug);
  if (!entry) return {};
  return { title: entry.name, description: entry.description };
}

const EXAMPLES = path.join(process.cwd(), "src/docs/examples");

export default async function ComponentPage({ params }) {
  const { slug } = await params;
  const entry = await loadEntry(slug);
  if (!entry) notFound();
  if (entry.stub) return <Stub name={entry.name} slug={slug} />;

  // Each example's own source, for its Code tab and Copy page: read together, not one after another.
  const examples = await Promise.all(
    entry.examples.map(
      async ({ component: Example, frame, ...example }, index) => ({
        ...example,
        code: await readFile(path.join(EXAMPLES, example.file), "utf8"),
        // A page-level example runs in its own document (app/docs-frame), not on this page.
        ...(frame
          ? {
              frame: {
                src: `/docs-frame/${slug}/${index}`,
                width: frame.width,
                height: frame.height,
                title: `${entry.name} example: ${example.title}`,
              },
            }
          : { element: <Example /> }),
      }),
    ),
  );

  return (
    <ComponentDoc
      entry={entry}
      examples={examples}
      markdown={entryToMarkdown(entry, examples)}
    />
  );
}

function Stub({ name, slug }) {
  const meta = findComponent(slug);
  return (
    <div className="docs-page">
      <article className="docs-article">
        <header className="docs-header">
          <p className="docs-breadcrumb-text">{meta?.group}</p>
          <h1 className="docs-h1">{name}</h1>
          <p className="docs-lede">
            This entry is being written from the component’s code, its stories
            and the pages that use it.
          </p>
          <p>
            <Link href="/docs" className="docs-link">
              Back to all components
            </Link>
          </p>
        </header>
      </article>
    </div>
  );
}
