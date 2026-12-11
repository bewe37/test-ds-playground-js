// A small JSX/JS highlighter for the docs' code blocks, run on the server so no highlighter ships to the
// browser. It marks comments, strings, keywords, JSX tag names, attribute names, numbers and component
// names; everything else is plain. Enough for example files, which are short and prettier-formatted.

const KEYWORDS = new Set([
  "import",
  "from",
  "export",
  "default",
  "function",
  "return",
  "const",
  "let",
  "var",
  "if",
  "else",
  "new",
  "async",
  "await",
  "true",
  "false",
  "null",
  "undefined",
  "typeof",
]);

// In order of precedence: a comment or string swallows whatever looks like code inside it.
const PATTERN = new RegExp(
  [
    String.raw`(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/)`,
    String.raw`(?<string>'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|\`(?:[^\`\\]|\\.)*\`)`,
    String.raw`(?<tag>(?<=<\/?)[A-Za-z][\w.]*)`,
    String.raw`(?<attr>\b[a-zA-Z][\w-]*(?==[{"']))`,
    String.raw`(?<number>\b\d+(?:\.\d+)?\b)`,
    String.raw`(?<word>\b[A-Za-z_$][\w$]*\b)`,
  ].join("|"),
  "g",
);

/**
 * @param {string} code
 * @returns {{ text: string, kind?: 'comment' | 'string' | 'keyword' | 'tag' | 'component' | 'attr' | 'number' }[]}
 */
export function highlight(code) {
  const parts = [];
  let last = 0;
  for (const match of code.matchAll(PATTERN)) {
    const { index } = match;
    const text = match[0];
    const groups = match.groups;
    let kind;
    if (groups.comment) kind = "comment";
    else if (groups.string) kind = "string";
    else if (groups.tag) kind = /^[A-Z]/.test(text) ? "component" : "tag";
    else if (groups.attr) kind = "attr";
    else if (groups.number) kind = "number";
    else if (KEYWORDS.has(text)) kind = "keyword";
    else if (/^[A-Z]/.test(text)) kind = "component";
    if (!kind) continue;
    if (index > last) parts.push({ text: code.slice(last, index) });
    parts.push({ text, kind });
    last = index + text.length;
  }
  if (last < code.length) parts.push({ text: code.slice(last) });
  return parts;
}
