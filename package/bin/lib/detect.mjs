// What kind of app init is in: its root, its framework (Next.js App Router or Vite + React), whether it's
// TypeScript, and its package manager.

import { realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { exists, read, readJson } from './files.mjs';

/** The nearest folder at or above `start` with a package.json, or null. */
export function findRoot(start) {
  let dir = path.resolve(start);
  for (;;) {
    if (exists(path.join(dir, 'package.json'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

const first = (dir, names) => names.map((n) => path.join(dir, n)).find(exists) ?? null;

/**
 * @returns {{ framework: 'next', appDir: string, layout: string, ts: boolean, cacheComponents: boolean }
 *   | { framework: 'vite', entry: string, html: string | null, ts: boolean }
 *   | { framework: null, reason: string }}
 */
export function detectFramework(root, pkg) {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const tsconfig = exists(path.join(root, 'tsconfig.json'));

  const nextConfig = first(root, ['next.config.js', 'next.config.mjs', 'next.config.ts', 'next.config.cjs', 'next.config.mts']);
  if (deps.next || nextConfig) {
    for (const dir of ['app', 'src/app']) {
      const layout = first(path.join(root, dir), ['layout.tsx', 'layout.jsx', 'layout.js', 'layout.ts']);
      if (layout) {
        // Cache Components (create-next-app 16 turns it on) changes what the layout needs: see patchNextLayout.
        const cacheComponents = Boolean(nextConfig && /cacheComponents\s*:\s*true/.test(read(nextConfig) ?? ''));
        return { framework: 'next', appDir: path.join(root, dir), layout, ts: tsconfig || /\.tsx?$/.test(layout), cacheComponents };
      }
    }
    return {
      framework: null,
      reason: 'This is Next.js, but with no App Router root layout (app/layout or src/app/layout). The Pages Router isn\'t supported.',
    };
  }

  const viteConfig = first(root, ['vite.config.js', 'vite.config.mjs', 'vite.config.ts', 'vite.config.mts', 'vite.config.cjs']);
  if (deps.vite || viteConfig) {
    if (!deps.react) return { framework: null, reason: 'This is Vite, but without React.' };
    const entry = first(path.join(root, 'src'), ['main.jsx', 'main.tsx', 'main.js', 'main.ts']);
    if (!entry) return { framework: null, reason: 'This is Vite + React, but there\'s no src/main.jsx or src/main.tsx.' };
    return { framework: 'vite', entry, html: first(root, ['index.html']), ts: tsconfig || /\.tsx?$/.test(entry) };
  }

  return { framework: null, reason: 'This is neither a Next.js App Router app nor a Vite + React app.' };
}

const LOCKFILES = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['package-lock.json', 'npm'],
];

/** The package manager: from a lockfile at or above the root, else the one running us, else npm. */
export function detectPackageManager(root) {
  let dir = root;
  for (;;) {
    for (const [file, pm] of LOCKFILES) if (exists(path.join(dir, file))) return pm;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  const agent = process.env.npm_config_user_agent ?? '';
  for (const pm of ['pnpm', 'yarn', 'bun']) if (agent.startsWith(`${pm}/`)) return pm;
  return 'npm';
}

export function addCommand(pm, packages) {
  return pm === 'npm' ? ['npm', ['install', ...packages]] : [pm, ['add', ...packages]];
}

/** The version of `name` installed in the app, or null. */
export function installedVersion(root, name) {
  try {
    const require = createRequire(path.join(root, 'package.json'));
    return readJson(require.resolve(`${name}/package.json`))?.version ?? null;
  } catch {
    return null;
  }
}

/** The major and minor of a version or range ("^19.0.0", "19.3.0", "~6.6"), or null. */
export function majorMinor(version) {
  const match = String(version ?? '').match(/(\d+)(?:\.(\d+))?/);
  return match ? [Number(match[1]), Number(match[2] ?? 0)] : null;
}

/**
 * The folder `name` resolves to from inside `dir` (Node's lookup: node_modules here, then above), real
 * path, or null. Works with npm's and pnpm's layouts; not with Yarn Plug'n'Play, which has no node_modules.
 */
export function packageDir(dir, name) {
  for (let at = dir; ; at = path.dirname(at)) {
    const candidate = path.join(at, 'node_modules', name);
    if (exists(path.join(candidate, 'package.json'))) return realpathSync(candidate);
    if (path.dirname(at) === at) return null;
  }
}
