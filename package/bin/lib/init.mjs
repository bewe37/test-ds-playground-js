// `prism init`: sets Prism up in a Next.js App Router or Vite + React app, step by step, and says what it
// did. Every step can be run again: one that's done says so and changes nothing.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addCommand, detectFramework, detectPackageManager, findRoot, installedVersion, majorMinor, packageDir } from './detect.mjs';
import { exists, read, readJson, Report, Writer } from './files.mjs';
import { addPageCss, cssImportOf, patchAgents, patchEslint, patchIndexHtml, patchNextLayout, patchViteMain, styleOf } from './patch.mjs';
import { eslintBlock, fontLinksHtml, fontLinksJsx, nextProviders, PAGE_CSS, viteProviders } from './templates.mjs';

const PACKAGE_DIR = fileURLToPath(new URL('../../', import.meta.url));
const own = readJson(path.join(PACKAGE_DIR, 'package.json')) ?? {};
const NAME = own.name ?? '@mobii/prism';
const VERSION = own.version ?? '0.0.0';
const DOCS = (own.homepage ?? '').replace(/\/$/, '');
const PROVIDERS = 'prism-providers';

const FRAMEWORK_NAMES = { next: 'Next.js (App Router)', vite: 'Vite + React' };

export async function init({ cwd, cwdGiven, dryRun, skipInstall }) {
  console.log(`${NAME} ${VERSION}: init${dryRun ? ' (dry run: nothing is written or installed)' : ''}\n`);

  // A folder given with --cwd is the app's: a mistyped one shouldn't set up whatever app is above it.
  if (cwdGiven) {
    const dir = path.resolve(cwd);
    if (!isDirectory(dir)) {
      console.error(`--cwd ${cwd}: there's no folder ${dir}.`);
      return 1;
    }
    if (!exists(path.join(dir, 'package.json'))) {
      console.error(`--cwd ${cwd}: no package.json in ${dir}. Pass the app's folder, the one with its package.json.`);
      return 1;
    }
  }
  const root = findRoot(cwd);
  if (!root) {
    console.error(`No package.json in ${cwd} or above it. Run this in your app's folder, or pass --cwd <dir>.`);
    return 1;
  }
  const pkg = readJson(path.join(root, 'package.json'));
  if (!pkg) {
    console.error(`${path.join(root, 'package.json')} isn't valid JSON.`);
    return 1;
  }
  const app = detectFramework(root, pkg);
  if (!app.framework) {
    console.error(`${app.reason}\n\nSet Prism up by hand: ${DOCS}/installation`);
    return 1;
  }
  const pm = detectPackageManager(root);
  console.log(`App:     ${root}`);
  console.log(`Found:   ${FRAMEWORK_NAMES[app.framework]}, ${app.ts ? 'TypeScript' : 'JavaScript'}, ${pm}\n`);

  const report = new Report(root);
  const writer = new Writer(root, report, { dryRun });
  const step = (label, fn) => {
    try {
      fn();
    } catch (error) {
      report.failed.push(`${label}: ${error.message}`);
    }
  };

  step('peers', () => peers({ root, pkg, app, pm, report, dryRun, skipInstall }));
  if (report.failed.length) {
    // Files patched for packages that aren't there would break the app: stop here.
    summary({ report, writer, dryRun, app, stopped: true });
    return 1;
  }
  if (app.framework === 'next') step('one @ant-design/cssinjs', () => oneCssinjs({ root, pm, report, dryRun, skipInstall }));
  if (app.framework === 'next') step('wrap the app', () => setUpNext({ root, app, report, writer }));
  else step('wrap the app', () => setUpVite({ root, app, report, writer }));
  step('Empty State drawings', () => drawings({ root, report, writer }));
  step('AGENTS.md', () => agents({ root, report, writer }));
  step('ESLint', () => eslint({ root, app, report, writer }));

  summary({ report, writer, dryRun, app });
  if (report.failed.length) return 1;
  return app.wrapped === false ? 2 : 0;
}

function isDirectory(dir) {
  try {
    return statSync(dir).isDirectory();
  } catch {
    return false;
  }
}

/** A command as one line to show, quoted where a shell would split or change it. */
export function shown(cmd, args) {
  const quote = process.platform === 'win32' ? (a) => `"${a.replace(/"/g, '""')}"` : (a) => `'${a.replace(/'/g, "'\\''")}'`;
  return [cmd, ...args].map((a) => (/^[\w@/.:=+~^-]+$/.test(a) && !(process.platform === 'win32' && a.includes('^')) ? a : quote(a))).join(' ');
}

/** Runs the package manager in the app's folder, its output shown. */
function run(cmd, args, cwd) {
  if (process.platform !== 'win32') return spawnSync(cmd, args, { cwd, stdio: 'inherit' });
  // npm, pnpm and yarn are .cmd scripts on Windows, which Node runs only through cmd.exe: one line, each
  // argument quoted, so cmd.exe keeps the ^ in a range and a path's spaces and & as they are.
  return spawnSync(shown(cmd, args), { cwd, stdio: 'inherit', shell: true });
}

// ---------------------------------------------------------------------------------------------------

function peers({ root, pkg, app, pm, report, dryRun, skipInstall }) {
  const declared = { ...pkg.dependencies, ...pkg.devDependencies };
  // Run as `npx --package=<path>.tgz prism init` before it's published: Prism itself comes from that file.
  // The path is as typed, from the shell's folder; the install runs in the app's (--cwd), so made absolute.
  const from = process.env.npm_config_package && path.resolve(process.env.npm_config_package);
  const ownSpec = from && /\.tgz$/.test(from) && exists(from) ? from : `${NAME}@^${VERSION}`;
  const wanted = [
    [NAME, ownSpec],
    ['antd', 'antd@^6.6.0'],
    ['@ant-design/icons', '@ant-design/icons@^6.0.0'],
    ...(app.framework === 'next' ? [['@ant-design/nextjs-registry', '@ant-design/nextjs-registry@^1.0.0']] : []),
  ];
  const missing = wanted.filter(([name]) => !declared[name]).map(([, spec]) => spec);

  const antd = majorMinor(installedVersion(root, 'antd') ?? declared.antd);
  if (declared.antd && antd && (antd[0] < 6 || (antd[0] === 6 && antd[1] < 6))) {
    report.warnings.push(`antd ${antd.join('.')} is older than Prism needs (^6.6). Update it: ${addCommand(pm, ['antd@^6.6.0']).flat().join(' ')}`);
  }
  const react = majorMinor(installedVersion(root, 'react') ?? declared.react);
  if (react && react[0] < 19) report.warnings.push(`React ${react.join('.')} found: Prism is built and tested on React 19.`);

  if (!missing.length) {
    report.already.push('peers: antd, @ant-design/icons' + (app.framework === 'next' ? ', @ant-design/nextjs-registry' : '') + ` and ${NAME} are in package.json`);
    return;
  }
  const [cmd, args] = addCommand(pm, missing);
  const line = shown(cmd, args);
  if (dryRun || skipInstall) {
    report.skipped.push(`installing ${missing.join(', ')}: ${dryRun ? 'dry run' : '--skip-install'}. Run: ${line}`);
    return;
  }
  console.log(`Installing: ${line}\n`);
  const result = run(cmd, args, root);
  if (result.status !== 0) {
    report.failed.push(`installing ${missing.join(', ')} failed (${pm} exited ${result.status ?? result.error?.code ?? 'early'}). Fix what ${pm} printed above and run init again, or install them yourself first: ${line}`);
    return;
  }
  report.changed.push(`package.json: added ${missing.join(', ')}`);
}

/**
 * antd 6.7 pins @ant-design/cssinjs to ~2.1, and @ant-design/nextjs-registry takes ^2.1: since cssinjs 2.2
 * a fresh install has two copies. antd writes the theme's CSS variables through its copy, the registry
 * collects styles from its own, so the server's HTML has every component without its colours until React
 * loads. One copy, at antd's range, as the app's own dependency, puts them back in the HTML.
 */
function oneCssinjs({ root, pm, report, dryRun, skipInstall }) {
  const antdDir = packageDir(root, 'antd');
  const registryDir = packageDir(root, '@ant-design/nextjs-registry');
  if (!antdDir || !registryDir) return; // Not installed yet (dry run, --skip-install) or no node_modules.
  const copies = () => [packageDir(antdDir, '@ant-design/cssinjs'), packageDir(registryDir, '@ant-design/cssinjs')];
  const [antds, registrys] = copies();
  if (!antds || !registrys || antds === registrys) return;
  const range = readJson(path.join(antdDir, 'package.json'))?.dependencies?.['@ant-design/cssinjs'];
  if (!range) return;
  const spec = `@ant-design/cssinjs@${range}`;
  const versions = `${readJson(path.join(antds, 'package.json'))?.version} for antd, ${readJson(path.join(registrys, 'package.json'))?.version} for AntdRegistry`;
  const why = `two copies of @ant-design/cssinjs (${versions}): the server's HTML would have antd's components without the theme's colours`;
  const [cmd, args] = addCommand(pm, [spec]);
  const line = shown(cmd, args);
  if (dryRun || skipInstall) {
    report.skipped.push(`${why}. ${dryRun ? 'Dry run' : '--skip-install'}: run ${line}`);
    return;
  }
  console.log(`\nInstalling: ${line} (${why})\n`);
  const result = run(cmd, args, root);
  const [after, afterRegistry] = copies();
  if (result.status !== 0 || after !== afterRegistry) {
    report.warnings.push(`${why}. Make it one: ${line}${result.status === 0 ? `, then ${pm} dedupe, or an override for @ant-design/cssinjs` : ''}.`);
    return;
  }
  report.changed.push(`package.json: added ${spec}, antd's own range, so antd and AntdRegistry share one copy (${versions} before)`);
}

// ---------------------------------------------------------------------------------------------------

function setUpNext({ root, app, report, writer }) {
  const rel = report.rel(app.layout);
  const layout = read(app.layout);
  const { q, s } = styleOf(layout);

  // The providers file: new, so always safe to write. Left alone if it's there.
  const providersFile = path.join(app.appDir, `${PROVIDERS}.${app.ts ? 'tsx' : 'jsx'}`);
  if (exists(providersFile)) report.already.push(`${report.rel(providersFile)} exists (left as it is)`);
  else writer.write(providersFile, nextProviders({ name: NAME, ts: app.ts, q, s }), 'PrismProvider, with the mode in state and a cookie');

  const result = patchNextLayout(layout, { name: NAME, providers: PROVIDERS, cacheComponents: app.cacheComponents });
  app.wrapped = result.status !== 'refused';
  if (result.status === 'patched' && result.instantOnly) {
    writer.write(app.layout, result.code, 'instant = false (Cache Components is on now)');
  } else if (result.status === 'patched') {
    const what = 'wrapped in AntdRegistry and PrismProviders; Prism styles, fonts, mode cookie';
    writer.write(app.layout, result.code, app.cacheComponents ? `${what}; instant = false (Cache Components)` : what);
  } else if (result.status === 'already') {
    report.already.push(`${rel} is wrapped in PrismProviders`);
  } else {
    report.skipped.push(`${rel}: NOT SET UP, ${result.reason}. Add Prism by hand (below).`);
    report.manual.push(nextManual(rel, q, s, app.cacheComponents, layout));
  }

  pageCss({ root, report, writer, dir: app.appDir, entry: layout, entryRel: rel });
}

/** What init would have added to the layout, for the reader to add by hand: the same lines. */
function nextManual(rel, q, s, cacheComponents, layout) {
  const hasHead = /<head\b/.test(layout);
  const htmlStyled = /<html\b[^>]*\sstyle=/.test(layout);
  const bodyStyled = /<body\b[^>]*\sstyle=/.test(layout);
  const steps = [
    `With your imports, Prism's styles before your global CSS:
       import { cookies } from ${q}next/headers${q}${s}
       import { AntdRegistry } from ${q}@ant-design/nextjs-registry${q}${s}
       import { themes } from ${q}${NAME}/theme${q}${s}
       import ${q}${NAME}/styles.css${q}${s}
       import ${q}./globals.css${q}${s}   // yours, after Prism's
       import { PrismProviders } from ${q}./${PROVIDERS}${q}${s}`,
    `Make the layout async, and at the top of it read the mode the reader picked (${PROVIDERS} keeps it
     in a cookie), so the server renders it:
       const mode = (await cookies()).get(${q}mode${q})?.value === ${q}dark${q} ? ${q}dark${q} : ${q}light${q}${s}
       const { colorBgContainer, colorText } = themes[mode].token${s}`,
    `Paint the page in the mode's colours on the server (create-next-app's globals.css gives <body> a
     background of its own, which a style on <html> alone doesn't beat). ${htmlStyled ? 'Into <html>\'s style' : 'On <html>'}:
       style={{ colorScheme: mode, backgroundColor: colorBgContainer, color: colorText }}
     ${bodyStyled ? 'and into <body>\'s style' : 'and on <body>'}:
       style={{ backgroundColor: colorBgContainer, color: colorText }}`,
    hasHead
      ? `In your <head>, the fonts:
${fontLinksJsx('       ', q)}`
      : `In <html>, before <body>, the fonts:
       <head>
${fontLinksJsx('         ', q)}
       </head>`,
    `In <body>, round {children} (keep what else is there):
       <AntdRegistry>
         <PrismProviders initialMode={mode}>{children}</PrismProviders>
       </AntdRegistry>`,
  ];
  if (cacheComponents) {
    steps.push(`This app has Cache Components on (next.config). The layout reads a cookie and AntdRegistry
     renders per request, so there's no static shell: let the root layout block, which turns off Next's
     static-shell validation for the app (and delete it if you turn Cache Components off):
       export const instant = false${s}`);
  }
  return `In ${rel}:\n\n${steps.map((text, i) => `  ${i + 1}. ${text}`).join('\n\n')}\n\n  More: ${DOCS}/installation`;
}

function setUpVite({ root, app, report, writer }) {
  const rel = report.rel(app.entry);
  const main = read(app.entry);
  const { q, s } = styleOf(main);

  const providersFile = path.join(path.dirname(app.entry), `${PROVIDERS}.${app.ts ? 'tsx' : 'jsx'}`);
  if (exists(providersFile)) report.already.push(`${report.rel(providersFile)} exists (left as it is)`);
  else writer.write(providersFile, viteProviders({ name: NAME, ts: app.ts, q, s }), 'PrismProvider, with the mode in state and localStorage');

  const result = patchViteMain(main, { name: NAME, providers: PROVIDERS });
  app.wrapped = result.status !== 'refused';
  if (result.status === 'patched') writer.write(app.entry, result.code, 'App wrapped in PrismProviders; Prism styles');
  else if (result.status === 'already') report.already.push(`${rel} wraps App in PrismProviders`);
  else {
    report.skipped.push(`${rel}: NOT SET UP, ${result.reason}. Add Prism by hand (below).`);
    report.manual.push(`In ${rel}:

  1. With your imports, Prism's styles before your global CSS:
       import ${q}${NAME}/styles.css${q}${s}
       import ${q}./index.css${q}${s}   // yours, after Prism's
       import { PrismProviders } from ${q}./${PROVIDERS}${q}${s}

  2. Round <App />:
       <PrismProviders>
         <App />
       </PrismProviders>`);
  }

  if (app.html) {
    const htmlRel = report.rel(app.html);
    const colors = modeColors();
    const html = patchIndexHtml(read(app.html), colors);
    if (html.status === 'patched') writer.write(app.html, html.code, `Inter and Courier Prime${colors ? '; the stored mode painted before the app loads' : ''}`);
    else if (html.status === 'already') report.already.push(`${htmlRel} loads the fonts`);
    else {
      report.skipped.push(`${htmlRel}: not patched, ${html.reason}. Add the fonts by hand (below).`);
      report.manual.push(`In ${htmlRel}, in <head>:\n${fontLinksHtml('  ', modeColors())}`);
    }
  }

  pageCss({ root, report, writer, dir: path.dirname(app.entry), entry: main, entryRel: rel });
}

/** The page's background and text colour in each mode, as the theme sets them (the build writes them), or null. */
function modeColors() {
  const colors = readJson(path.join(PACKAGE_DIR, 'bin/lib/colors.json'));
  return colors?.light?.background && colors?.dark?.background ? colors : null;
}

/** The page CSS, added to the global CSS file the layout or entry imports. */
function pageCss({ report, writer, dir, entry, entryRel }) {
  const spec = cssImportOf(entry);
  const file = spec && path.join(dir, spec);
  if (!file || !exists(file)) {
    report.skipped.push(`page CSS: ${entryRel} imports no global CSS file to add it to. Add it to yours (below).`);
    report.manual.push(`In your global CSS:\n${PAGE_CSS.replace(/^/gm, '  ')}`);
    return;
  }
  const result = addPageCss(read(file), PAGE_CSS);
  if (result.status === 'patched') writer.write(file, result.code, 'page CSS: margin, height, font');
  else report.already.push(`${report.rel(file)} has Prism's page CSS`);
}

// ---------------------------------------------------------------------------------------------------

function drawings({ root, report, writer }) {
  const from = path.join(PACKAGE_DIR, 'assets/hairline');
  const to = path.join(root, 'public/hairline');
  if (!exists(from)) {
    report.failed.push(`Empty State drawings: ${from} is missing from the package`);
    return;
  }
  const results = readdirSync(from).map((file) => writer.copy(path.join(from, file), path.join(to, file)));
  const rel = `${report.rel(to)}/`;
  if (results.every((r) => r === 'same')) report.already.push(`${rel} has Empty State's drawings`);
  else if (results.some((r) => r === 'changed')) report.changed.push(`${rel}: Empty State's drawings updated`);
  else report.created.push(`${rel}: Empty State's drawings`);
}

function agents({ root, report, writer }) {
  const block = read(path.join(PACKAGE_DIR, 'AGENTS.snippet.md'));
  if (!block) {
    report.failed.push('AGENTS.md: AGENTS.snippet.md is missing from the package');
    return;
  }
  const agentsFile = path.join(root, 'AGENTS.md');
  const claudeFile = path.join(root, 'CLAUDE.md');
  const file = exists(agentsFile) || !exists(claudeFile) ? agentsFile : claudeFile;
  const result = patchAgents(read(file) ?? '', block);
  if (result.status === 'already') report.already.push(`${report.rel(file)} has the Prism block`);
  else if (result.status === 'refused') {
    report.skipped.push(`${report.rel(file)}: not changed, ${result.reason}. Fix them (below).`);
    report.manual.push(`In ${report.rel(file)}: leave one <!-- prism:start --> ... <!-- prism:end --> pair round Prism's block,
  or delete the block and its markers, then run init again. init replaces only what's between a pair.`);
  } else writer.write(file, result.code, result.updated ? 'Prism block updated' : 'Prism block for Claude and other agents');
}

const ESLINT_CONFIGS = ['eslint.config.mjs', 'eslint.config.js', 'eslint.config.cjs', 'eslint.config.ts', 'eslint.config.mts'];

function eslint({ root, app, report, writer }) {
  const snippet = read(path.join(PACKAGE_DIR, 'eslint.snippet.mjs')) ?? '';
  const list = [...snippet.matchAll(/\{ name: '(\w+)', use: '([^']+)', page: '([\w-]+)' \}/g)].map(([, name, use, page]) => ({
    name,
    use,
    page,
  }));
  if (!list.length) {
    report.failed.push('ESLint: eslint.snippet.mjs is missing from the package or unreadable');
    return;
  }
  // "error" in an app with none of those antd imports yet; "warn" in one that's moving to Prism.
  const level = importsReplacedAntd(root, list) ? 'warn' : 'error';
  const makeBlock = ({ q, s }) => eslintBlock({ name: NAME, docsUrl: DOCS, list, level, q, s });

  const configFile = ESLINT_CONFIGS.map((f) => path.join(root, f)).find(exists);
  const nextNote =
    app.framework === 'next'
      ? ''
      : '\n  (Outside Next.js there\'s no eslint-config-next: keep your own config and add the block and the entry.)';
  if (!configFile) {
    const oxlint = exists(path.join(root, '.oxlintrc.json')) || /\boxlint\b/.test(read(path.join(root, 'package.json')) ?? '');
    report.skipped.push(`ESLint: no eslint.config.* file${oxlint ? ' (this app lints with oxlint)' : ''}. The rule is below.`);
    report.manual.push(`In eslint.config.mjs, after the imports:\n\n${indent(makeBlock({ q: "'", s: ';' }))}\n\n  and \`...prismConfig,\` as the last entry of the config array.${nextNote}${
      oxlint
        ? `\n  oxlint has the same rule: add "no-restricted-imports" with these paths to .oxlintrc.json, and
  "ignorePatterns": ["public/hairline/**"] (Empty State's drawings: Prism's files, not the app's).`
        : ''
    }`);
    return;
  }
  const rel = report.rel(configFile);
  const code = read(configFile);
  const result = patchEslint(code, makeBlock);
  // Flat config doesn't merge a rule's options: the last entry that sets it wins, and Prism's is last.
  const own = code.replace(/\/\/ prism:start[\s\S]*?\/\/ prism:end/, '');
  if (result.status !== 'refused' && /no-restricted-imports/.test(own)) {
    report.warnings.push(`${rel} sets no-restricted-imports already. Flat config doesn't merge a rule's options: Prism's entry, last, replaces yours for the files both match. Move your paths into prismConfig's list.`);
  }
  if (result.status === 'patched') {
    // Checked before it's written: a config that no longer parses stops every lint run.
    const check = parsesAsBefore(configFile, code, result.code);
    if (check) {
      report.skipped.push(`${rel}: not patched, ${check}. The rule is below.`);
      report.manual.push(`In ${rel}, after the imports:\n\n${indent(makeBlock({ q: "'", s: ';' }))}\n\n  and \`...prismConfig,\` as the last entry of the config array.${nextNote}`);
      return;
    }
    writer.write(configFile, result.code, `antd's Modal, Dropdown, Table, Tooltip, Tag flagged ("${level}")`);
  } else if (result.status === 'already') report.already.push(`${rel} has Prism's rule`);
  else {
    report.skipped.push(`${rel}: not patched, ${result.reason}. The rule is below.`);
    report.manual.push(`In ${rel}, after the imports:\n\n${indent(makeBlock({ q: "'", s: ';' }))}\n\n  and \`...prismConfig,\` as the last entry of the config array.${nextNote}`);
  }
}

/** Whether any source file already imports one of the antd components Prism replaces. */
function importsReplacedAntd(root, list) {
  const names = new RegExp(`import\\s*\\{[^}]*\\b(${list.map((l) => l.name).join('|')})\\b[^}]*\\}\\s*from\\s*['"]antd['"]`);
  let seen = 0;
  const walk = (dir) => {
    let entries = [];
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return false;
    }
    for (const entry of entries) {
      if (seen > 5000) return false;
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'public') continue;
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (walk(file)) return true;
      } else if (/\.[jt]sx?$/.test(entry.name)) {
        seen++;
        if (names.test(read(file) ?? '')) return true;
      }
    }
    return false;
  };
  return ['app', 'src', 'pages', 'components'].some((dir) => walk(path.join(root, dir)));
}

const indent = (text) => text.replace(/^/gm, '  ');

/**
 * Null if the patched config parses as JavaScript (Node's --check, syntax only), else why not. A config
 * Node can't check as it was (TypeScript on an older Node) isn't held against the patch.
 */
function parsesAsBefore(file, before, after) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'prism-init-'));
  const check = (code) => {
    const tmp = path.join(dir, path.basename(file));
    writeFileSync(tmp, code);
    return spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
  };
  try {
    if (check(before).status !== 0) return null;
    const result = check(after);
    if (result.status === 0) return null;
    const message = (result.stderr ?? '').split('\n').find((l) => /Error/.test(l)) ?? 'a syntax error';
    return `the patched file wouldn't parse (${message.trim()}), so it's left as it was`;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------------------------------

function summary({ report, writer, dryRun, app, stopped = false }) {
  const list = (title, items) => {
    if (!items.length) return;
    console.log(`\n${title}`);
    for (const item of items) console.log(`  - ${item}`);
  };
  const did = report.created.length + report.changed.length;
  if (stopped) {
    list('Failed', report.failed);
    list('Warnings', report.warnings);
    console.log('\nStopped: the install failed, so init changed none of your files. Run it again once the install works.');
    return;
  }
  console.log(`\n${dryRun ? 'Planned' : 'Done'}.`);
  list(dryRun ? 'Would create' : 'Created', report.created);
  list(dryRun ? 'Would change' : 'Changed', report.changed);
  list('Already set up', report.already);
  list('Skipped', report.skipped);
  list('Warnings', report.warnings);
  list('Failed', report.failed);

  if (report.manual.length) {
    console.log('\nTo do by hand');
    for (const text of report.manual) console.log(`\n${indent(text)}`);
  }

  if (app.wrapped === false) {
    console.log(`\nNot finished: ${app.framework === 'next' ? 'the root layout' : 'the app\'s entry'} isn't set up (see Skipped). Prism's components need the steps under "To do by hand".`);
  }
  if (!dryRun && writer.backedUp) console.log(`\nBackups of the files changed: ${report.rel(writer.backupDir)}/`);
  if (!did && !report.failed.length && app.wrapped !== false) {
    const left = report.manual.length ? ' Still to do by hand: the steps above, which init can\'t make safely here.' : '';
    console.log(`\nPrism is already set up here. Nothing changed.${left}`);
    return;
  }
  if (dryRun) {
    console.log('\nRun it without --dry-run to make these changes.');
    return;
  }
  console.log(`
Next
  - Start the app and look at it in light and dark: useMode() from ./${PROVIDERS} switches the mode.${
    app.framework === 'next'
      ? !app.wrapped
        ? ''
        : app.cacheComponents
        ? '\n  - The layout reads the mode cookie, so pages render per request. With Cache Components on, the\n    layout\'s `instant = false` lets it: turn Cache Components off and delete that line, as Next rejects it.'
        : '\n  - The layout reads the mode cookie, so pages render per request. One mode only? Pass\n    initialMode="light" and drop the cookie lines.'
      : '\n  - create-vite\'s starter CSS (src/index.css, src/App.css) styles #root, headings and buttons: remove\n    what you don\'t want.'
  }
  - Components and their docs: node_modules/${NAME}/docs/index.md, ${DOCS}
  - An app with antd screens already: ${DOCS}/migrating
  - After updating ${NAME}, run init again to refresh the drawings and the AGENTS.md block.`);
}
