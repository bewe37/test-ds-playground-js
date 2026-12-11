// Writes src/docs/summaries.js: each entry's description, for the docs' front page, so that page needn't
// load every entry (and every example with it). Run after changing an entry's description:
//   node scripts/docs-summaries.mjs

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const dir = path.join(process.cwd(), 'src/docs/entries');
// The entry's own description: the first `description:` in the file, which comes before its props'.
const DESCRIPTION = /^\s{2}description:\s*(?:\n\s*)?(['"`])((?:\\.|(?!\1)[\s\S])*)\1,/m;

const summaries = {};
for (const file of (await readdir(dir)).sort()) {
  if (file === 'index.js' || !file.endsWith('.js')) continue;
  const source = await readFile(path.join(dir, file), 'utf8');
  const match = source.match(DESCRIPTION);
  if (match) summaries[file.replace(/\.js$/, '')] = match[2].replace(/\\(['"`])/g, '$1');
}

const body = Object.entries(summaries)
  .map(([slug, text]) => `  ${JSON.stringify(slug)}: ${JSON.stringify(text)},`)
  .join('\n');

await writeFile(
  path.join(process.cwd(), 'src/docs/summaries.js'),
  `// Each component's one sentence for the docs' front page: its entry's description, kept here so the
// front page needn't load every entry (and every example with it). Generated: run
// \`node scripts/docs-summaries.mjs\` after changing an entry's description.

export const summaries = {
${body}
};
`,
);
console.log(`${Object.keys(summaries).length} summaries`);
