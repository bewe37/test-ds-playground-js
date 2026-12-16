// Patches for the app's own files. Each takes a file's text and returns { status: 'patched', code },
// { status: 'already' } or { status: 'refused', reason }. A patch only ever adds: it refuses any file
// that isn't close enough to create-next-app's or create-vite's to be sure where things go, and init
// prints what to add by hand instead.

import { fontLinksHtml, fontLinksJsx } from './templates.mjs';

/** The file's quote style and whether its statements end in semicolons, from its imports. */
export function styleOf(code) {
  const imports = code.split('\n').filter((l) => /^import\s/.test(l));
  const double = imports.filter((l) => /["]\s*;?\s*$/.test(l)).length;
  const single = imports.filter((l) => /[']\s*;?\s*$/.test(l)).length;
  const semi = imports.length ? imports.filter((l) => /;\s*$/.test(l)).length * 2 >= imports.length : true;
  return { q: double > single ? '"' : "'", s: semi ? ';' : '' };
}

/** Every top-level import line, as { line, index, source }. Null if an import spans lines. */
function importLines(code) {
  const lines = code.split('\n');
  const found = [];
  for (const [index, line] of lines.entries()) {
    if (!/^import[\s{'"]/.test(line)) continue;
    const match = line.match(/^import\s+(?:type\s+)?(?:[\w*{}\s,]+\s+from\s+)?['"]([^'"]+)['"];?\s*$/);
    if (!match) return null;
    found.push({ line, index, source: match[1] });
  }
  return found;
}

const count = (text, pattern) => (text.match(pattern) ?? []).length;
const indentOf = (line) => line.match(/^\s*/)[0];

/** Index of the last character of code in `text` that isn't whitespace or a comment, or -1. */
export function lastToken(text) {
  let last = -1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '/' && text[i + 1] === '/') {
      const end = text.indexOf('\n', i);
      i = end < 0 ? text.length : end;
    } else if (c === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? text.length : end + 1;
    } else if (c === '"' || c === "'" || c === '`') {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === '\\') i++;
      last = i;
    } else if (!/\s/.test(c)) {
      last = i;
    }
  }
  return last;
}

/** Index of the bracket that closes the one at `open`, skipping strings, templates and comments. */
export function matchBracket(code, open) {
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const stack = [];
  for (let i = open; i < code.length; i++) {
    const c = code[i];
    if (c === '/' && code[i + 1] === '/') {
      i = code.indexOf('\n', i);
      if (i < 0) return -1;
    } else if (c === '/' && code[i + 1] === '*') {
      i = code.indexOf('*/', i + 2) + 1;
      if (i <= 0) return -1;
    } else if (c === '"' || c === "'" || c === '`') {
      for (i++; i < code.length && code[i] !== c; i++) if (code[i] === '\\') i++;
    } else if (pairs[c]) {
      stack.push(pairs[c]);
    } else if (c === ')' || c === ']' || c === '}') {
      if (stack.pop() !== c) return -1;
      if (!stack.length) return i;
    }
  }
  return -1;
}

// ---------------------------------------------------------------------------------------------------
// Next.js: the root layout.

const NEXT_IMPORTS = /^(next|next\/font\/google|next\/font\/local|\.\/.*\.css)$/;

/**
 * The root layout wrapped in AntdRegistry and PrismProviders, with Prism's styles before the app's
 * global CSS, the fonts in <head>, and the mode read from the cookie PrismProviders sets.
 */
export function patchNextLayout(code, { name, providers, cacheComponents = false }) {
  if (code.includes(`from './${providers}'`) || code.includes(`from "./${providers}"`)) {
    // Set up by an earlier run. Cache Components may have been turned on since: then it needs `instant`.
    if (!cacheComponents || /export const instant\b/.test(code)) return { status: 'already' };
    const out = addInstant(code, styleOf(code).s);
    return out === code ? { status: 'already' } : { status: 'patched', code: out, instantOnly: true };
  }
  if (code.includes(name) || /\bPrismProvider\b|\bAntdRegistry\b/.test(code)) {
    return { status: 'refused', reason: 'it already uses Prism or AntdRegistry, set up by hand' };
  }
  const imports = importLines(code);
  if (!imports) return { status: 'refused', reason: 'it has an import over several lines' };
  const other = imports.find((i) => !NEXT_IMPORTS.test(i.source));
  if (other) return { status: 'refused', reason: `it imports ${other.source}, which create-next-app's layout doesn't` };
  const css = imports.find((i) => /\.css$/.test(i.source));
  if (!css) return { status: 'refused', reason: 'it imports no global CSS file' };
  if (count(code, /export default (async\s+)?function\b/g) !== 1) return { status: 'refused', reason: 'its default export isn\'t one function' };
  if (count(code, /<html\b/g) !== 1 || count(code, /<\/html>/g) !== 1) return { status: 'refused', reason: 'it doesn\'t have one <html>' };
  if (/<head\b/.test(code)) return { status: 'refused', reason: 'it already has a <head>' };
  const body = [...code.matchAll(/<body\b([^>{}]*|[^>]*\{[^}]*\}[^>]*)>\s*\{children\}\s*<\/body>/g)];
  if (body.length !== 1) return { status: 'refused', reason: 'its <body> holds more than {children}' };
  if (/\sstyle=/.test(body[0][1])) return { status: 'refused', reason: 'its <body> already has a style' };
  if (count(code, /\{children\}/g) !== 1) return { status: 'refused', reason: 'it renders {children} more than once' };

  const { q, s } = styleOf(code);
  let out = code;

  // The body: {children} inside AntdRegistry and PrismProviders.
  const bodyMatch = body[0];
  const bodyLineStart = out.lastIndexOf('\n', bodyMatch.index) + 1;
  const bodyIndent = indentOf(out.slice(bodyLineStart, bodyMatch.index + 1));
  // Painted on the server, inline: create-next-app's globals.css gives <body> a background of its own
  // (white, or near-black with a dark OS), which beats one on <html> until PrismProvider has loaded.
  const bodyStyle = 'style={{ backgroundColor: colorBgContainer, color: colorText }}';
  const bodyAttrs = bodyMatch[1].replace(/\s*$/, '');
  const wrapped = [
    `<body${bodyAttrs} ${bodyStyle}${bodyMatch[1].slice(bodyAttrs.length).includes('\n') ? `\n${bodyIndent}` : ''}>`,
    `${bodyIndent}  <AntdRegistry>`,
    `${bodyIndent}    <PrismProviders initialMode={mode}>{children}</PrismProviders>`,
    `${bodyIndent}  </AntdRegistry>`,
    `${bodyIndent}</body>`,
  ].join('\n');
  out = out.slice(0, bodyMatch.index) + wrapped + out.slice(bodyMatch.index + bodyMatch[0].length);

  // <html>: painted in the mode's colours on the server, then <head> with the fonts after its opening tag.
  const htmlAt = out.indexOf('<html');
  let tagEnd = -1;
  for (let i = htmlAt, depth = 0; i < out.length; i++) {
    if (out[i] === '{') depth++;
    else if (out[i] === '}') depth--;
    else if (out[i] === '>' && depth === 0) {
      tagEnd = i;
      break;
    }
  }
  if (tagEnd < 0 || /\sstyle=/.test(out.slice(htmlAt, tagEnd))) {
    return { status: 'refused', reason: 'its <html> tag is unusual or already has a style' };
  }
  const htmlLineStart = out.lastIndexOf('\n', htmlAt) + 1;
  const htmlIndent = indentOf(out.slice(htmlLineStart, htmlAt + 1));
  const style = 'style={{ colorScheme: mode, backgroundColor: colorBgContainer, color: colorText }}';
  const head = `\n${htmlIndent}  <head>\n${fontLinksJsx(`${htmlIndent}    `, q)}\n${htmlIndent}  </head>`;
  const tag = out.slice(htmlAt, tagEnd);
  const multiline = tag.includes('\n');
  const newTag = multiline
    ? tag.replace(/\n(\s*)/, (m, ind) => `\n${ind}${style}\n${ind}`)
    : `${tag} ${style}`;
  out = out.slice(0, htmlAt) + newTag + out.slice(tagEnd, tagEnd + 1) + head + out.slice(tagEnd + 1);

  // The function: async, reading the mode the reader picked last from the cookie.
  const fnMatch = out.match(/export default (async\s+)?function\b[^(]*\(/);
  const paramsOpen = fnMatch.index + fnMatch[0].length - 1;
  const paramsClose = matchBracket(out, paramsOpen);
  const bodyOpen = paramsClose < 0 ? -1 : out.indexOf('{', paramsClose);
  if (bodyOpen < 0 || !/^\s*(:[^{]*)?$/.test(out.slice(paramsClose + 1, bodyOpen).replace(/<[^>]*>/g, ''))) {
    return { status: 'refused', reason: 'its function signature is unusual' };
  }
  const fnLineStart = out.lastIndexOf('\n', fnMatch.index) + 1;
  const inner = `${indentOf(out.slice(fnLineStart))}  `;
  const modeLines = [
    `\n${inner}// The mode the reader picked last (prism-providers keeps it in a cookie), so the server renders it.`,
    `${inner}const mode = (await cookies()).get(${q}mode${q})?.value === ${q}dark${q} ? ${q}dark${q} : ${q}light${q}${s}`,
    `${inner}const { colorBgContainer, colorText } = themes[mode].token${s}`,
  ].join('\n');
  out = out.slice(0, bodyOpen + 1) + modeLines + out.slice(bodyOpen + 1);
  if (!fnMatch[1]) out = out.replace(/export default function\b/, 'export default async function');

  if (cacheComponents && !/export const instant\b/.test(out)) out = addInstant(out, s);

  // Imports: Prism's styles before the app's CSS, so the app's own rules win.
  const lines = out.split('\n');
  const cssIndex = lines.findIndex((l) => l === css.line);
  lines.splice(
    cssIndex,
    1,
    `import { cookies } from ${q}next/headers${q}${s}`,
    `import { AntdRegistry } from ${q}@ant-design/nextjs-registry${q}${s}`,
    `import { themes } from ${q}${name}/theme${q}${s}`,
    `import ${q}${name}/styles.css${q}${s}`,
    css.line,
    `import { PrismProviders } from ${q}./${providers}${q}${s}`,
  );
  return { status: 'patched', code: lines.join('\n'), css: css.source };
}

/**
 * Cache Components (create-next-app 16's default) builds a static shell for every page. This layout reads
 * the mode cookie and AntdRegistry calls Math.random(), so there's none: without `instant = false` the
 * build stops at the cookie read. Next rejects `instant` with Cache Components off, so it's only added on.
 */
function addInstant(code, s) {
  return code.replace(
    /\n(export default (?:async\s+)?function)/,
    `\n// Cache Components: the root layout reads the mode cookie and AntdRegistry renders per request, so\n// there's no static shell. \`instant = false\` lets it block, which turns off Next's static-shell\n// validation for the app. Delete it if you turn Cache Components off: Next rejects it then.\nexport const instant = false${s}\n\n$1`,
  );
}

/** The global CSS file a layout or entry imports (its first ./*.css), or null. */
export function cssImportOf(code) {
  return code.match(/^import\s+['"](\.\/[^'"]+\.css)['"]/m)?.[1] ?? null;
}

// ---------------------------------------------------------------------------------------------------
// Vite: src/main.jsx and index.html.

const VITE_IMPORTS = /^(react|react-dom\/client|\.\/.*\.css|\.\/App(\.[jt]sx?)?)$/;

export function patchViteMain(code, { name, providers }) {
  if (new RegExp(`from ['"]\\./${providers}(\\.[jt]sx)?['"]`).test(code)) return { status: 'already' };
  if (code.includes(name) || /\bPrismProvider\b/.test(code)) {
    return { status: 'refused', reason: 'it already uses Prism, set up by hand' };
  }
  const imports = importLines(code);
  if (!imports) return { status: 'refused', reason: 'it has an import over several lines' };
  const other = imports.find((i) => !VITE_IMPORTS.test(i.source));
  if (other) return { status: 'refused', reason: `it imports ${other.source}, which create-vite's main doesn't` };
  const css = imports.find((i) => /\.css$/.test(i.source));
  if (!css) return { status: 'refused', reason: 'it imports no global CSS file' };
  const app = imports.find((i) => /^\.\/App/.test(i.source));
  if (!app) return { status: 'refused', reason: 'it doesn\'t import ./App' };
  if (count(code, /createRoot\(/g) !== 1) return { status: 'refused', reason: 'it doesn\'t call createRoot once' };
  const appLines = code.split('\n').filter((l) => /^\s*<App\s*\/>\s*$/.test(l));
  if (appLines.length !== 1 || count(code, /<App\b/g) !== 1) return { status: 'refused', reason: 'it doesn\'t render <App /> once, on its own line' };

  const { q, s } = styleOf(code);
  const ext = /\.[jt]sx$/.test(app.source) ? app.source.match(/\.[jt]sx$/)[0] : '';
  const lines = code.split('\n');
  const appIndex = lines.indexOf(appLines[0]);
  const indent = indentOf(appLines[0]);
  lines.splice(appIndex, 1, `${indent}<PrismProviders>`, `${indent}  <App />`, `${indent}</PrismProviders>`);
  const cssIndex = lines.indexOf(css.line);
  lines.splice(
    cssIndex,
    1,
    `import ${q}${name}/styles.css${q}${s}`,
    css.line,
    `import { PrismProviders } from ${q}./${providers}${ext}${q}${s}`,
  );
  return { status: 'patched', code: lines.join('\n'), css: css.source };
}

/** index.html: the fonts, and a script that paints the page in the stored mode before the app loads. */
export function patchIndexHtml(code, colors) {
  if (code.includes('prism:start') || /fonts\.googleapis\.com\/css2\?family=Inter/.test(code)) return { status: 'already' };
  if (count(code, /<\/head>/g) !== 1) return { status: 'refused', reason: 'it doesn\'t have one </head>' };
  const at = code.indexOf('</head>');
  const lineStart = code.lastIndexOf('\n', at) + 1;
  const indent = indentOf(code.slice(lineStart, at + 1));
  return { status: 'patched', code: `${code.slice(0, lineStart)}${fontLinksHtml(`${indent}  `, colors)}\n${code.slice(lineStart)}` };
}

// ---------------------------------------------------------------------------------------------------
// Page CSS, the AGENTS.md block and the ESLint rule: added between markers, found again by them.

export function addPageCss(code, css) {
  if (code.includes('prism:start')) return { status: 'already' };
  return { status: 'patched', code: `${code.replace(/\s*$/, '')}\n\n${css}` };
}

const AGENTS_START = /<!-- (?:prism:start|BEGIN:prism) -->/g;
const AGENTS_END = /<!-- (?:prism:end|END:prism) -->/g;
const AGENTS_BLOCK = /<!-- (?:prism:start|BEGIN:prism) -->[\s\S]*?<!-- (?:prism:end|END:prism) -->/;

/** Adds the AGENTS.md block, or brings an older one up to date (the block is the package's). */
export function patchAgents(code, block) {
  // Replaced only between a matched pair: with a marker missing or doubled, the text between whatever
  // markers are left may be the reader's own.
  const starts = count(code, AGENTS_START);
  const ends = count(code, AGENTS_END);
  if (starts > 1 || ends > 1 || starts !== ends || (starts && code.search(AGENTS_START) > code.search(AGENTS_END))) {
    return { status: 'refused', reason: 'its <!-- prism:start --> and <!-- prism:end --> markers don\'t make one pair' };
  }
  const existing = code.match(AGENTS_BLOCK);
  if (existing) {
    if (existing[0] === block.trim()) return { status: 'already' };
    return { status: 'patched', code: code.replace(AGENTS_BLOCK, block.trim()), updated: true };
  }
  return { status: 'patched', code: code.trim() ? `${code.replace(/\s*$/, '')}\n\n${block}` : block };
}

/**
 * Adds the rule to a flat config of the usual shape: `defineConfig([...])` or `export default [...]`,
 * with the block after the imports and the rule as the array's last entry.
 */
export function patchEslint(code, makeBlock) {
  if (code.includes('prism:start')) return { status: 'already' };
  const imports = importLines(code);
  if (!imports) return { status: 'refused', reason: 'it has an import over several lines' };
  const arrays = [...code.matchAll(/defineConfig\(\s*\[|export default \[/g)];
  if (arrays.length !== 1) return { status: 'refused', reason: 'it isn\'t one defineConfig([...]) or export default [...]' };
  const open = arrays[0].index + arrays[0][0].length - 1;
  const close = matchBracket(code, open);
  if (close < 0) return { status: 'refused', reason: 'its config array couldn\'t be read' };

  const { q, s } = styleOf(code);
  const inside = code.slice(open + 1, close);
  const firstEntry = inside.match(/\n(\s+)\S/);
  const indent = firstEntry ? firstEntry[1] : '  ';
  // The comma goes after the array's last token, not after a comment that follows it.
  const end = lastToken(inside);
  const withComma = end < 0 || inside[end] === ',' ? inside : `${inside.slice(0, end + 1)},${inside.slice(end + 1)}`;
  const entry = `${withComma.replace(/\s*$/, '')}\n${indent}...prismConfig,\n`;
  let out = code.slice(0, open + 1) + entry + code.slice(close);

  const lines = out.split('\n');
  const last = imports.length ? imports[imports.length - 1].index : -1;
  lines.splice(last + 1, 0, '', makeBlock({ q, s }));
  out = lines.join('\n');
  return { status: 'patched', code: out };
}
