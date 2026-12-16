// Builds Prism as an npm package in dist/prism/, from src/ as it is: nothing in src/ moves or changes.
//   npm run build:package
// then, to see what would ship:  cd dist/prism && npm pack --dry-run
//
// What goes in: every component on the docs' Prism list (src/docs/registry.js), PrismProvider, the theme
// (src/theme.js) and its tokens (tokens/*.json), and everything those import, followed through. Anything
// that reaches into the app (src/app, src/data, src/docs, the docs' sample images in src/assets/clips, an
// `@/` import) or a package that isn't a peer stops the build with the file that does it: fix the import,
// don't ship around it.
//
// The code ships readable: .jsx is compiled to .js by Babel's JSX transform alone, which keeps every
// comment, JSDoc and 'use client'; .js files without JSX are copied as written. Relative imports are
// rewritten with their extensions, so the package works as plain ES modules in any bundler.
//
// The hand-written files (package.json template, README, CHANGELOG, the AGENTS.md block, the ESLint rule)
// are in package/. Their {{name}}, {{version}} and {{docsUrl}} come from package/package.json, so the
// package's name is one line there.

import { registerHooks } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { chmod, cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import babel from '@babel/core';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');
const TEMPLATES = path.join(ROOT, 'package');
const OUT = path.join(ROOT, 'dist/prism');

const template = JSON.parse(await readFile(path.join(TEMPLATES, 'package.json'), 'utf8'));
const NAME = template.name;
const VERSION = template.version;
const DOCS_URL = template.homepage;

// Packages the shipped code may import: the package's peers (and their subpaths).
const PEERS = ['react', 'react-dom', 'antd', '@ant-design/icons'];
const isPeer = (spec) => PEERS.some((p) => spec === p || spec.startsWith(`${p}/`));

// Folders that are the app's, not Prism's: nothing shipped may come from or import them.
const PRODUCT = ['app', 'data', 'docs', 'assets/clips'].map((dir) => path.join(SRC, dir) + path.sep);

const problems = [];
const rel = (file) => path.relative(ROOT, file);

// ---------------------------------------------------------------------------------------------------
// The docs' data. The registry, the entries and the Copy page generator are ES modules that import their
// examples (.jsx, for the docs page to render): read here, the examples load as nothing; their source is
// read from disk, as the docs page does it.

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.includes('/examples/')) {
      return { url: 'data:text/javascript,export default null', shortCircuit: true };
    }
    // The theme, read for the page colours init paints (below): its stylesheets load as nothing, and
    // antd's locale by its file name, as a bundler finds it.
    if (specifier.endsWith('.css')) return { url: 'data:text/javascript,', shortCircuit: true };
    if (specifier === 'antd/locale/en_US') return nextResolve('antd/locale/en_US.js', context);
    if (specifier.startsWith('.') && !path.extname(specifier) && context.parentURL?.startsWith(pathToFileURL(SRC).href)) {
      return nextResolve(`${specifier}.js`, context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    // The tokens, imported as a bundler imports JSON: its default export.
    if (url.startsWith(pathToFileURL(path.join(ROOT, 'tokens')).href) && url.endsWith('.json')) {
      const json = readFileSync(fileURLToPath(url), 'utf8');
      return { format: 'module', source: `export default ${json};`, shortCircuit: true };
    }
    // src/ has no package.json of its own, so say what these are rather than have Node guess.
    if (url.startsWith(pathToFileURL(path.join(SRC, 'docs')).href) || url === pathToFileURL(path.join(SRC, 'theme.js')).href) {
      return nextLoad(url, { ...context, format: 'module' });
    }
    return nextLoad(url, context);
  },
});

const docsImport = (file) => import(pathToFileURL(path.join(SRC, 'docs', file)).href);
const { components: registry } = await docsImport('registry.js');
const { loadEntry } = await docsImport('entries/index.js');
const { entryToMarkdown } = await docsImport('markdown.js');

const prismList = registry.filter((c) => !c.antd);
const entries = [];
for (const item of prismList) {
  const entry = await loadEntry(item.slug);
  if (!entry) {
    problems.push(`${item.slug}: on the Prism list but has no entry`);
    continue;
  }
  const dir = entry.import.match(/from '@\/components\/([^']+)'/)?.[1];
  if (!dir) problems.push(`${item.slug}: can't tell its folder from "${entry.import}"`);
  entries.push({ ...item, entry, dir });
}

// ---------------------------------------------------------------------------------------------------
// The modules that ship: the roots below, and everything they import.

// The package's public modules: each component folder on the Prism list, then PrismProvider, then two
// helpers that Prism components use and their docs' examples import (KeyboardShortcut, formatTime).
const componentDirs = [...new Set(entries.map((e) => e.dir).filter(Boolean)), 'PrismProvider', 'KeyboardShortcut'];
const publicModules = componentDirs.map((dir) => ({ name: dir, file: path.join(SRC, 'components', dir, 'index.js') }));
publicModules.push({ name: 'time', file: path.join(SRC, 'components/time.js') });
const THEME = path.join(SRC, 'theme.js');

for (const { name, file } of publicModules) {
  if (!existsSync(file)) problems.push(`${name}: ${rel(file)} doesn't exist`);
}

/** Where a source file goes in the package. */
function outPath(file) {
  if (file.startsWith(path.join(ROOT, 'tokens') + path.sep)) return path.join(OUT, 'tokens', `${path.basename(file, '.json')}.js`);
  const inSrc = path.relative(SRC, file);
  if (file.endsWith('.jsx')) return path.join(OUT, inSrc.replace(/\.jsx$/, '.js'));
  if (file.endsWith('.svg')) return path.join(OUT, `${inSrc}.js`);
  return path.join(OUT, inSrc);
}

/** A relative import from `from` to `to`, both output paths, as an ES module specifier. */
function specifier(from, to) {
  const spec = path.relative(path.dirname(from), to).split(path.sep).join('/');
  return spec.startsWith('.') ? spec : `./${spec}`;
}

function resolveImport(spec, importer) {
  const base = path.resolve(path.dirname(importer), spec);
  const candidates = path.extname(base)
    ? [base]
    : [`${base}.js`, `${base}.jsx`, path.join(base, 'index.js'), path.join(base, 'index.jsx')];
  return candidates.find((c) => existsSync(c));
}

const parse = (code, filename) =>
  babel.parseSync(code, {
    filename,
    babelrc: false,
    configFile: false,
    sourceType: 'module',
    parserOpts: { plugins: ['jsx'] },
  });

/** Every module specifier in a file: static imports, re-exports and dynamic import(). */
function specifiersOf(ast) {
  const found = [];
  babel.traverse(ast, {
    'ImportDeclaration|ExportNamedDeclaration|ExportAllDeclaration'(p) {
      if (p.node.source) found.push(p.node.source);
    },
    CallExpression(p) {
      if (p.node.callee.type === 'Import' && p.node.arguments[0]?.type === 'StringLiteral') found.push(p.node.arguments[0]);
    },
  });
  return found;
}

const hasJsx = (ast) => {
  let jsx = false;
  babel.traverse(ast, {
    'JSXElement|JSXFragment'(p) {
      jsx = true;
      p.stop();
    },
  });
  return jsx;
};

/** @type {Map<string, { file: string, rewrites: Map<string, string> }>} */
const shipped = new Map();
const queue = [THEME, ...publicModules.map((m) => m.file)];

while (queue.length) {
  const file = queue.shift();
  if (shipped.has(file)) continue;
  const rewrites = new Map();
  shipped.set(file, { file, rewrites });
  if (PRODUCT.some((dir) => file.startsWith(dir))) problems.push(`${rel(file)} is the app's own code`);
  if (!/\.(jsx?)$/.test(file)) continue;

  const ast = parse(await readFile(file, 'utf8'), file);
  for (const node of specifiersOf(ast)) {
    const spec = node.value;
    if (isPeer(spec)) continue;
    if (!spec.startsWith('.')) {
      problems.push(`${rel(file)} imports '${spec}', which isn't a peer dependency (${PEERS.join(', ')})`);
      continue;
    }
    const target = resolveImport(spec, file);
    if (!target) {
      problems.push(`${rel(file)} imports '${spec}', which doesn't exist`);
      continue;
    }
    const inside = target.startsWith(SRC + path.sep) || target.startsWith(path.join(ROOT, 'tokens') + path.sep);
    if (!inside || PRODUCT.some((dir) => target.startsWith(dir))) {
      problems.push(`${rel(file)} imports ${rel(target)}, which is outside Prism`);
      continue;
    }
    rewrites.set(spec, specifier(outPath(file), outPath(target)));
    queue.push(target);
  }
}

if (problems.length) {
  console.error(`Can't build the package:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}

// ---------------------------------------------------------------------------------------------------
// Writing it out.

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

async function write(file, contents) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, contents);
}

/** A Babel plugin that points each relative import at the file it became. */
const rewriteImports = (rewrites) => () => ({
  visitor: {
    'ImportDeclaration|ExportNamedDeclaration|ExportAllDeclaration'(p) {
      const source = p.node.source;
      if (!source || !rewrites.has(source.value)) return;
      const value = rewrites.get(source.value);
      const quote = source.extra?.raw?.[0] === '"' ? '"' : "'";
      source.value = value;
      source.extra = { raw: `${quote}${value}${quote}`, rawValue: value };
    },
  },
});

/** The source with each import's specifier replaced in place: the rest of the text stays as written. */
function spliceImports(code, ast, rewrites) {
  const edits = specifiersOf(ast)
    .filter((node) => rewrites.has(node.value))
    .sort((a, b) => b.start - a.start);
  for (const node of edits) {
    const quote = code[node.start];
    code = code.slice(0, node.start) + quote + rewrites.get(node.value) + quote + code.slice(node.end);
  }
  return code;
}

// The theme's global stylesheets ship as one entry, styles.css, imported once by the app: the theme
// module itself is then plain data, safe to import anywhere (a server component, a test, a script).
// Each import is swapped for a comment on the same line, so the docs' theme.js:<line> references still
// point at the right lines.
const globalCss = [];

for (const { file, rewrites } of shipped.values()) {
  const out = outPath(file);
  const code = await readFile(file, 'utf8');

  if (file.endsWith('.css')) {
    await write(out, code);
  } else if (file.endsWith('.json')) {
    // Tokens: the Figma export as it is, and an ES module of it for the theme to import in any bundler.
    await write(path.join(OUT, 'tokens', path.basename(file)), code);
    await write(
      out,
      `// ${path.basename(file)}, the Figma variable export the theme is built from, as an ES module.\nexport default ${code.trim()};\n`,
    );
  } else if (file.endsWith('.svg')) {
    await write(out, svgModule(path.basename(file), code));
  } else if (file === THEME) {
    const lines = code.split('\n').map((line) => {
      const css = line.match(/^import '\.\/([\w-]+\.css)';$/);
      if (css) {
        globalCss.push(css[1]);
        return `// ${css[1]}: in styles.css, imported once by the app (import '${NAME}/styles.css').`;
      }
      return line.replace(/from '(\.\.\/tokens\/[\w-]+\.json)'/, (m, spec) => `from '${rewrites.get(spec)}'`);
    });
    await write(out, lines.join('\n'));
  } else {
    const ast = parse(code, file);
    if (hasJsx(ast)) {
      shipped.get(file).compiled = true;
      const result = babel.transformFromAstSync(ast, code, {
        filename: file,
        babelrc: false,
        configFile: false,
        comments: true,
        compact: false,
        plugins: [rewriteImports(rewrites), ['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }]],
      });
      await write(out, `${result.code}\n`);
    } else {
      await write(out, spliceImports(code, ast, rewrites));
    }
  }
}

/** An SVG as a module shaped like Next.js's image import ({ src, width, height }), as the components read it. */
function svgModule(name, svg) {
  const size = (attr) => Number(svg.match(new RegExp(`<svg[^>]*\\s${attr}="([\\d.]+)`))?.[1]);
  const box = svg.match(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/);
  const width = size('width') || Number(box?.[1]) || undefined;
  const height = size('height') || Number(box?.[2]) || undefined;
  const text = svg.trim().replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
  return `// ${name}, as a module shaped like a Next.js image import ({ src, width, height }), so the component
// that imports it reads \`.src\` the same way in any bundler, with nothing to configure.
const svg = \`${text}\`;

export default { src: \`data:image/svg+xml,\${encodeURIComponent(svg)}\`, width: ${width}, height: ${height} };
`;
}

await write(
  path.join(OUT, 'styles.css'),
  `/* ${NAME}: Prism's global styles, for antd's own components under the theme (floating surfaces, segmented,
   tables, selected text, actions on narrow screens). Import once, in the app's root layout or entry:
     import '${NAME}/styles.css';
   Each Prism component brings its own CSS when it's imported. */
${globalCss.map((file) => `@import './${file}';`).join('\n')}
`,
);

// EmptyState's drawings load at run time from the app's /hairline/ (public/hairline in this repo); they
// ship as files for the app to serve. See the README.
const HAIRLINE = path.join(ROOT, 'public/hairline');
for (const file of (await readdir(HAIRLINE)).filter((f) => f.endsWith('.js'))) {
  await cp(path.join(HAIRLINE, file), path.join(OUT, 'assets/hairline', file));
}

// ---------------------------------------------------------------------------------------------------
// The entry: every public module's exports by name, so it reads as the package's index.

async function exportsOf(file) {
  const ast = parse(await readFile(file, 'utf8'), file);
  const names = [];
  for (const node of ast.program.body) {
    if (node.type === 'ExportNamedDeclaration') {
      for (const s of node.specifiers) names.push(s.exported.name);
      const d = node.declaration;
      if (d?.id) names.push(d.id.name);
      if (d?.declarations) for (const v of d.declarations) names.push(v.id.name);
    }
    if (node.type === 'ExportAllDeclaration') problems.push(`${rel(file)}: \`export *\` can't be listed in the entry`);
  }
  return names;
}

const exported = new Map();
const entryLines = [];
for (const { name, file } of [...publicModules, { name: 'theme', file: THEME }]) {
  const names = await exportsOf(file);
  for (const n of names) {
    if (exported.has(n)) problems.push(`${n} is exported by both ${exported.get(n)} and ${name}`);
    exported.set(n, name);
  }
  entryLines.push(`export { ${names.join(', ')} } from '${specifier(path.join(OUT, 'index.js'), outPath(file))}';`);
  await write(outPath(file).replace(/\.js$/, '.d.ts'), declarations(names));
}

// Types: loose for now, every export `any`, so a strict TypeScript app can import the package
// (no TS7016) without false errors. The JSDoc in the code and docs/ say what each takes. Generating real
// declarations from the JSDoc works, but some of it (useDialog's tuple, Tag's pass-through props) needs
// tightening in the components first.
function declarations(names) {
  return `// Loose types for ${NAME} ${VERSION}: every export is \`any\` for now. Props and usage: the JSDoc in the
// .js beside this file, and docs/ in this package.

${names.map((n) => `export declare const ${n}: any;`).join('\n')}
`;
}

await write(
  path.join(OUT, 'index.js'),
  `// ${NAME}: Prism, a design system on antd. Every component, PrismProvider and the theme, by name.
// Each is also its own subpath (${NAME}/Dialog, ${NAME}/theme...). Global styles: ${NAME}/styles.css.
// Docs for each component, as Markdown: docs/ in this package.

${entryLines.join('\n')}
`,
);
await write(
  path.join(OUT, 'index.d.ts'),
  `// Loose types for ${NAME} ${VERSION}: every export is \`any\` for now. See each module's JSDoc and docs/.

${entryLines.join('\n')}
`,
);

// ---------------------------------------------------------------------------------------------------
// The docs: each Prism component's page as Markdown, exactly as its Copy page button gives it, with the
// docs repo's imports (@/components/<Name>) pointed at the package.

const EXAMPLES = path.join(SRC, 'docs/examples');

// Imports in the docs' examples that are the docs site's own, not Prism's: what each is, for the reader.
const DOCS_ONLY = [
  [/^@\/app\/providers$/, "the docs site's own app state: `useMode()` returns its current colour mode ('light' or 'dark'). In your app, use the mode you pass to `PrismProvider`."],
  [/^@\/data\//, "sample data from the docs site's repo, not in the package: use your own."],
  [/^@\/assets\/clips\//, "a sample image from the docs site's repo, not in the package: use your own."],
];

// The docs cite their evidence by file and line (`Dropdown.jsx:175`, `theme.js:134–135`, `HomePage.jsx:316`).
// Each page says which of those files are in the package, and as what.
const shippedNames = new Map();
for (const { file, compiled } of shipped.values()) {
  shippedNames.set(path.basename(file), { out: path.relative(OUT, outPath(file)).split(path.sep).join('/'), asWritten: !compiled });
}
for (const file of (await readdir(HAIRLINE)).filter((f) => f.endsWith('.js'))) {
  shippedNames.set(file, { out: `assets/hairline/${file}`, asWritten: true });
}

function fileNotes(md) {
  const prose = md.replace(/```[\s\S]*?```/g, '');
  const cited = new Set();
  for (const [, name] of prose.matchAll(/(?:^|[\s(`/;,])((?:[\w-]+)\.(?:jsx|js|css))(?=[:\s),;`.]|$)/gm)) {
    if (!/^(Next|Node)\.js$/.test(name)) cited.add(name);
  }
  const compiled = [];
  const asWritten = [];
  const elsewhere = [];
  for (const name of [...cited].sort()) {
    const shippedAs = shippedNames.get(name);
    if (!shippedAs) elsewhere.push(name);
    else if (shippedAs.asWritten) asWritten.push(`\`${name}\` (\`${shippedAs.out}\`)`);
    else compiled.push(`\`${name}\` (\`${shippedAs.out}\`)`);
  }
  const out = [];
  if (asWritten.length) out.push(`- In the package as written, so its line numbers match: ${asWritten.join(', ')}.`);
  if (compiled.length) {
    out.push(
      `- In the package compiled from JSX to plain JS, comments kept, so its line numbers differ from the ones cited: ${compiled.join(', ')}.`,
    );
  }
  if (elsewhere.length) {
    out.push(
      `- Not in the package: ${elsewhere.map((n) => `\`${n}\``).join(', ')}. These are the app and docs site Prism's docs were written from, cited as evidence of how it's used.`,
    );
  }
  if (/\bpublic\/hairline\b/.test(prose)) {
    out.push(
      "- `public/hairline` is the docs site's public folder. The package has those files in `assets/hairline/`: copy them to your app's `public/hairline/` (the README says how).",
    );
  }
  if (/\bsrc\//.test(prose)) out.push('- Paths starting `src/` are in the repo Prism is built from: `src/components/<Name>/` is `components/<Name>/` here.');
  return out.length ? [`The files this page cites, by name:\n\n${out.join('\n')}`] : [];
}

const docLines = [];
for (const { slug, name, entry } of entries) {
  const examples = await Promise.all(
    entry.examples.map(async ({ component, frame, ...example }) => ({
      ...example,
      code: await readFile(path.join(EXAMPLES, example.file), 'utf8'),
    })),
  );
  let md = entryToMarkdown(entry, examples);

  const notes = new Map();
  md = md.replace(/(['"])@\/([\w/.-]+)\1/g, (match, quote, spec) => {
    const full = `@/${spec}`;
    const dir = spec.match(/^components\/([\w]+)$/)?.[1];
    if (dir && publicModules.some((m) => m.name === dir)) return `${quote}${NAME}${quote}`;
    const known = DOCS_ONLY.find(([pattern]) => pattern.test(full));
    if (known) notes.set(full, known[1]);
    else problems.push(`docs/${slug}.md: '${full}' is neither in the package nor explained`);
    return match;
  });

  // Names imported from the package must be ones it exports.
  for (const [, list] of md.matchAll(new RegExp(`import \\{([^}]+)\\} from ['"]${NAME}['"]`, 'g'))) {
    for (const n of list.split(',').map((s) => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)) {
      if (!exported.has(n)) problems.push(`docs/${slug}.md imports ${n} from ${NAME}, which doesn't export it`);
    }
  }
  if (/@\/(?!app\/providers|data\/|assets\/clips\/)/.test(md)) problems.push(`docs/${slug}.md still has an @/ import`);

  const said = [];
  if (notes.size) {
    said.push(
      `Some of the examples' imports are the docs site's own:\n\n${[...notes].map(([spec, what]) => `- \`${spec}\`: ${what}`).join('\n')}`,
    );
  }
  said.push(...fileNotes(md));
  if (said.length) md += `\n## In this package\n\n${said.join('\n\n')}\n`;
  await write(path.join(OUT, 'docs', `${slug}.md`), md);
  docLines.push(`- [${name}](./${slug}.md): ${entry.description}`);
}

const fill = (text) =>
  text.replaceAll('{{name}}', NAME).replaceAll('{{version}}', VERSION).replaceAll('{{docsUrl}}', DOCS_URL);

await write(
  path.join(OUT, 'docs/index.md'),
  fill(`# Prism ({{name}} {{version}})

Prism is a design system on antd 6: its theme (light and dark), a set of components of its own, and
PrismProvider to put them in an app. These pages are the docs site's ({{docsUrl}}), one per component, as
its Copy page button gives them.

## Setting up

- Wrap the app once in \`PrismProvider\` (\`import { PrismProvider } from '{{name}}'\`), with \`mode="light"\` or
  \`mode="dark"\`. In Next.js, put \`AntdRegistry\` (\`@ant-design/nextjs-registry\`) round it in the root layout.
- Import the global styles once: \`import '{{name}}/styles.css'\`. Load the fonts (Inter, Courier Prime): see
  the package's README.md.

## Use Prism's, not antd's

| Instead of antd's | Use | Docs |
| --- | --- | --- |
| \`Modal\` (and \`Modal.confirm\`) | \`useDialog\` | [Dialog](./dialog.md) |
| \`Dropdown\` | \`Dropdown\` | [Dropdown](./dropdown.md) |
| \`Table\` | \`DataTable\` | [Data Table](./data-table.md) |
| \`Tooltip\` | \`Tooltip\` | [Tooltip](./tooltip.md) |
| \`Tag\` | \`Tag\` | [Tag](./tag.md) |

Everything else comes from antd as usual (\`Button\`, \`Select\`, \`Form\`...): the theme styles it.

## Components

Import every one from \`'{{name}}'\`.

${docLines.join('\n')}

## Reading these pages

- File references such as \`theme.js:134–135\` or \`table.css:41–63\` are files in this package, at its root
  (\`node_modules/{{name}}/theme.js\`); a component's own files are under \`components/<Name>/\`.
- Examples marked as using the docs site's own imports say so at the end of their page.
- antd's components that the theme restyles have pages on the docs site only: {{docsUrl}}.
`),
);

// ---------------------------------------------------------------------------------------------------
// package.json and the hand-written files.

const subpaths = Object.fromEntries(
  publicModules.map(({ name, file }) => [`./${name}`, `./${path.relative(OUT, outPath(file)).split(path.sep).join('/')}`]),
);
const pkg = {
  ...template,
  type: 'module',
  main: './index.js',
  module: './index.js',
  exports: {
    '.': './index.js',
    './styles.css': './styles.css',
    './theme': './theme.js',
    './tokens/*.json': './tokens/*.json',
    ...subpaths,
    './assets/*': './assets/*',
    './docs/*': './docs/*',
    './package.json': './package.json',
  },
  // Every CSS file has an effect just by being imported: a bundler mustn't drop it as unused.
  sideEffects: ['**/*.css'],
  types: './index.d.ts',
  // `npx ${NAME} init` (and pnpm dlx, yarn dlx, bunx): the one command, so each runs it by the package's name.
  bin: { prism: './bin/prism.mjs' },
  files: ['index.js', 'index.d.ts', 'theme.js', 'theme.d.ts', '*.css', 'components', 'tokens', 'assets', 'docs', 'bin', '*.md', 'eslint.snippet.mjs'],
};
await write(path.join(OUT, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`);

for (const file of ['README.md', 'CHANGELOG.md', 'AGENTS.snippet.md', 'eslint.snippet.mjs']) {
  await write(path.join(OUT, file), fill(await readFile(path.join(TEMPLATES, file), 'utf8')));
}

// The init command, as written: plain Node ESM with no dependencies. It reads the package's name,
// version and docs URL from package.json, and the AGENTS.md block and ESLint rule from the files above.
await cp(path.join(TEMPLATES, 'bin'), path.join(OUT, 'bin'), { recursive: true });
await chmod(path.join(OUT, 'bin/prism.mjs'), 0o755);

// The page's background and text in each mode, as the theme sets them (not the raw tokens: dark's
// container is a step darker than the export's), for the script init adds to a Vite app's index.html.
const { themes } = await import(pathToFileURL(THEME).href);
const colors = Object.fromEntries(
  ['light', 'dark'].map((mode) => [mode, { background: themes[mode].token.colorBgContainer, text: themes[mode].token.colorText }]),
);
await write(path.join(OUT, 'bin/lib/colors.json'), `${JSON.stringify(colors, null, 2)}\n`);

if (problems.length) {
  console.error(`Built with problems:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}

console.log(
  `${NAME}@${VERSION} in ${rel(OUT)}: ${shipped.size} source files, ${entries.length} component docs, ${exported.size} exports.`,
);
