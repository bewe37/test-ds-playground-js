// The changes init plans, then makes: every write goes through here, so --dry-run writes nothing and a
// real run backs up each file it changes before changing it.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export function read(file) {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return null;
  }
}

export function readJson(file) {
  const text = read(file);
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const exists = (file) => existsSync(file);

/**
 * What a run did, step by step, for the summary: created and changed files, steps that were already
 * done, steps skipped (with why, and what to do by hand), and steps that failed.
 */
export class Report {
  constructor(root) {
    this.root = root;
    this.created = [];
    this.changed = [];
    this.already = [];
    this.skipped = [];
    this.failed = [];
    this.warnings = [];
    this.manual = [];
  }

  rel(file) {
    return path.relative(this.root, file) || '.';
  }
}

/**
 * Writes files, or in a dry run shows what it would write. Changed files are backed up first, under
 * node_modules/.cache/prism-init/<time>/, which git ignores and the next install may clear.
 */
export class Writer {
  constructor(root, report, { dryRun }) {
    this.root = root;
    this.report = report;
    this.dryRun = dryRun;
    this.backupDir = path.join(root, 'node_modules/.cache/prism-init', new Date().toISOString().replace(/[:.]/g, '-'));
    this.backedUp = false;
  }

  /** Writes `contents` to `file` if it differs. Returns 'created', 'changed' or 'same'. */
  write(file, contents, what) {
    const before = read(file);
    if (before === contents) return 'same';
    const rel = this.report.rel(file);
    if (this.dryRun) {
      console.log(`\n${before === null ? 'Would create' : 'Would change'} ${rel}${what ? ` (${what})` : ''}:`);
      console.log(diff(before ?? '', contents));
    } else {
      if (before !== null) {
        const backup = path.join(this.backupDir, rel);
        mkdirSync(path.dirname(backup), { recursive: true });
        copyFileSync(file, backup);
        this.backedUp = true;
      }
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, contents);
    }
    (before === null ? this.report.created : this.report.changed).push(`${rel}${what ? `: ${what}` : ''}`);
    return before === null ? 'created' : 'changed';
  }

  /** Copies a file (binary-safe) if the target is missing or different, backing up the one it replaces. */
  copy(from, to) {
    const source = readFileSync(from);
    let target = null;
    try {
      target = readFileSync(to);
    } catch {
      // Not there yet.
    }
    if (target && Buffer.compare(source, target) === 0) return 'same';
    if (!this.dryRun) {
      if (target) {
        const backup = path.join(this.backupDir, this.report.rel(to));
        mkdirSync(path.dirname(backup), { recursive: true });
        writeFileSync(backup, target);
        this.backedUp = true;
      }
      mkdirSync(path.dirname(to), { recursive: true });
      writeFileSync(to, source);
    }
    return target ? 'changed' : 'created';
  }
}

/** A short line diff for --dry-run: added lines with +, removed with -, two lines of context. */
export function diff(before, after) {
  const a = before === '' ? [] : before.split('\n');
  const b = after.split('\n');
  // Longest common subsequence, by table: the files init touches are small.
  const n = a.length;
  const m = b.length;
  const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const lines = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) {
      lines.push({ op: ' ', text: a[i] });
      i++;
      j++;
    } else if (j < m && (i === n || lcs[i][j + 1] >= lcs[i + 1][j])) {
      lines.push({ op: '+', text: b[j++] });
    } else {
      lines.push({ op: '-', text: a[i++] });
    }
  }
  const near = (k) => lines.slice(Math.max(0, k - 2), k + 3).some((l) => l.op !== ' ');
  const out = [];
  let gap = false;
  lines.forEach((l, k) => {
    if (l.op !== ' ' || near(k)) {
      if (gap) out.push('    ...');
      gap = false;
      out.push(`  ${l.op} ${l.text}`);
    } else {
      gap = true;
    }
  });
  return out.join('\n');
}
