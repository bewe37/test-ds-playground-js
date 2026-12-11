import Link from "next/link";

// An entry's text: plain words with `code` and [links](/docs/slug), the two inline forms entries use
// (src/docs/README.md). No hooks, so it renders on the server and in client components alike.

const INLINE = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function Text({ children }) {
  if (typeof children !== "string") return children ?? null;
  const out = [];
  let last = 0;
  for (const m of children.matchAll(INLINE)) {
    if (m.index > last) out.push(children.slice(last, m.index));
    if (m[1] !== undefined) {
      out.push(
        <code key={m.index} className="docs-code-inline">
          {m[1]}
        </code>,
      );
    } else {
      const href = m[3];
      out.push(
        href.startsWith("/") ? (
          <Link key={m.index} href={href} className="docs-link">
            {m[2]}
          </Link>
        ) : (
          <a key={m.index} href={href} className="docs-link">
            {m[2]}
          </a>
        ),
      );
    }
    last = m.index + m[0].length;
  }
  if (last < children.length) out.push(children.slice(last));
  return out;
}
