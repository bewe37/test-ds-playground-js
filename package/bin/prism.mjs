#!/usr/bin/env node
// The `prism` command of @mobii/prism. Plain Node, no dependencies.
//   npx @mobii/prism init [--dry-run] [--yes] [--cwd <dir>] [--skip-install]

import { init } from './lib/init.mjs';

const HELP = `Usage: prism <command> [options]

Commands
  init              Set Prism up in this app (Next.js App Router, or Vite + React):
                    install its peers, wrap the app in PrismProvider, add its styles,
                    fonts and page CSS, copy Empty State's drawings, add the AGENTS.md
                    block and the ESLint rule. Safe to run again.

Options
  --dry-run         Show what init would change, and change nothing.
  --yes, -y         Don't ask anything. (init never asks: accepted for scripts.)
  --cwd <dir>       The app's folder, with its package.json (default: the current
                    folder, or the nearest one above it with a package.json).
  --skip-install    Don't install missing packages; print the command instead.
  --help, -h        Show this.

Exit codes
  0                 Prism is set up.
  1                 Something failed (an install, a file): see "Failed".
  2                 Not wrapped: the layout (or Vite's main) isn't close enough to the
                    starter's to patch safely. See "To do by hand".

Run it with your package manager:
  npx @mobii/prism init
  pnpm dlx @mobii/prism init
  yarn dlx @mobii/prism init
  bunx @mobii/prism init`;

function parse(argv) {
  const options = { command: null, cwd: process.cwd(), cwdGiven: false, dryRun: false, skipInstall: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--yes' || arg === '-y') continue;
    else if (arg === '--skip-install') options.skipInstall = true;
    else if (arg === '--cwd') {
      if (!argv[i + 1] || argv[i + 1].startsWith('-')) throw new Error('--cwd needs a folder: --cwd <dir>');
      options.cwd = argv[++i];
      options.cwdGiven = true;
    } else if (arg.startsWith('--cwd=')) {
      options.cwd = arg.slice('--cwd='.length);
      options.cwdGiven = true;
    }
    else if (arg.startsWith('-')) throw new Error(`Unknown option ${arg}`);
    else if (!options.command) options.command = arg;
    else throw new Error(`Unexpected argument ${arg}`);
  }
  return options;
}

let options;
try {
  options = parse(process.argv.slice(2));
} catch (error) {
  console.error(`${error.message}\n\n${HELP}`);
  process.exit(1);
}

if (options.help || !options.command) {
  console.log(HELP);
  process.exit(options.help ? 0 : 1);
}
if (options.command !== 'init') {
  console.error(`Unknown command ${options.command}\n\n${HELP}`);
  process.exit(1);
}

try {
  process.exitCode = await init(options);
} catch (error) {
  console.error(`init stopped: ${error.stack ?? error.message}`);
  process.exitCode = 1;
}
