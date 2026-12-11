import { highlight } from "../../../docs/highlight";

// Source, highlighted on the server: spans with a class per kind, coloured by the docs' code tokens.
export function CodeView({ code }) {
  return (
    <pre className="docs-pre">
      <code>
        {highlight(code.trimEnd()).map((part, i) =>
          part.kind ? (
            <span key={i} className={`tok-${part.kind}`}>
              {part.text}
            </span>
          ) : (
            part.text
          ),
        )}
      </code>
    </pre>
  );
}
