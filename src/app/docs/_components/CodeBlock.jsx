import { CodeView } from "./CodeView";
import { CopyButton } from "./CopyButton";

// A guide's code: the file it goes in, a copy button, and the code, highlighted on the server. Framed like
// an example's Code tab; long lines scroll inside the frame, which takes focus so the keyboard can too.
export function CodeBlock({ file, code }) {
  return (
    <div className="docs-preview docs-codeblock">
      <div className="docs-preview-bar">
        <span className="docs-file">{file}</span>
        <CopyButton text={code.trimEnd()} label={`Copy ${file}`} />
      </div>
      <div
        className="docs-preview-code"
        tabIndex={0}
        role="region"
        aria-label={file}
      >
        <CodeView code={code} />
      </div>
    </div>
  );
}
