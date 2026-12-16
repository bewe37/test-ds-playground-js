// {{name}}: the lint rule that keeps antd's Modal, Dropdown, Table, Tooltip and Tag out of the app, where
// Prism has its own. Copy the `prismInstead` list and the rule into your eslint.config.mjs. It's shown here
// as a whole config for a Next.js app; outside Next.js, drop the `eslint-config-next` import and
// `...nextVitals`, keep your own config, and add the last block.
// It starts at "warn": its warnings are the list of what's left to move. Make it "error" when that's empty,
// or from the start in a new app.

import { defineConfig } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

// antd components Prism replaces: importing them from antd is flagged.
const prismInstead = [
  { name: 'Modal', use: 'useDialog from {{name}}', page: 'dialog' },
  { name: 'Dropdown', use: 'Dropdown from {{name}}', page: 'dropdown' },
  { name: 'Table', use: 'DataTable from {{name}}', page: 'data-table' },
  { name: 'Tooltip', use: 'Tooltip from {{name}}', page: 'tooltip' },
  { name: 'Tag', use: 'Tag from {{name}}', page: 'tag' },
];

export default defineConfig([
  ...nextVitals,
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'warn',
        {
          paths: prismInstead.map(({ name, use, page }) => ({
            name: 'antd',
            importNames: [name],
            message: `Prism replaces antd's ${name}: use ${use}. See node_modules/{{name}}/docs/${page}.md or {{docsUrl}}/${page}.`,
          })),
        },
      ],
    },
  },
]);
