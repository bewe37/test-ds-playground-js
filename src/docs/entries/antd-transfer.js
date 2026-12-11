import PlaylistMatches from "../examples/antd-transfer/PlaylistMatches";

const entry = {
  slug: "antd-transfer",
  name: "Transfer",
  description:
    "Moves items between two lists, such as what’s available and what’s included, by ticking them and moving them across.",
  import: "import { Transfer } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-transfer--playground",
  antd: { url: "https://ant.design/components/transfer" },
  hide: ["usage"],

  examples: [
    {
      component: PlaylistMatches,
      file: "antd-transfer/PlaylistMatches.jsx",
      title: "Matches in a playlist",
      caption:
        "Tick matches on one side, then Add or Remove. Ticked rows take the selected fill and keep it under the pointer rather than turning antd blue.",
    },
  ],

  adjustments: [
    {
      what: "Ticked row under the pointer",
      change:
        "`controlItemBgActiveHover` is `controlItemBgActive` (`#f4f4f4` light, `#29292e` dark), replacing Figma’s leftover antd blues (`#bae0ff` light, `#112545` dark).",
      why: "The blues were antd defaults left in Figma for hover states; a ticked row now stays the neutral selected grey.",
      source: "theme.js:109–114",
    },
    {
      what: "Ticked row (dark)",
      change: "`controlItemBgActive` is `#29292e`, not Figma’s `#303036`.",
      why: "`#303036` read too light, near a hover.",
      source: "theme.js:303–311",
    },
    {
      what: "Lists’ ground (dark)",
      change:
        "Transfer’s own copy of `colorBgContainer` goes from `#181819` to `#161617`.",
      why: "Cards, tables and inputs took the darker ground to sit in the page rather than on it; the export gave Transfer its own copy, which follows.",
      source: "theme.js:223–233",
    },
    {
      what: "Shared with Checkbox and Input",
      change:
        "Its checkboxes are antd Checkboxes, so their tick is the on-primary colour (theme.js:75–79). Its search box is an antd Input: its side padding loses the 1px border (theme.js:92–96), and it’s 16px on iPhones and iPads (globals.css:44–59).",
      why: "Transfer builds on those components and takes their adjustments; nothing else is changed for it.",
      source: "theme.js:75–79, 92–96; globals.css:44–59",
    },
  ],

  variants: {
    notApplicable:
      "The app has no Transfer yet (no call site in src/app, src/components or src/data). For its variants, see the antd docs (linked above).",
  },
  states: {
    notApplicable:
      "No call site. For its states, see the antd docs (linked above).",
  },

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Transfer; its words (“Search here”, “items”) are antd’s English, unchanged.",
  },

  accessibility: [
    "Each row is a list item with a checkbox; a click anywhere on the row ticks it. The search boxes are named by their placeholder.",
    "Left alone, the move buttons are named by their icons (“right”, “left”). Give them words with `actions`, as the example does (“Add”, “Remove”).",
    "axe finds three of its checkboxes with no name, among them the select-all one at the head of each list (axe: label; antd’s). No contrast failures on this page in either mode.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "controlItemBgActive",
          kind: "component",
          component: "Transfer",
          controls: "A ticked row.",
          from: "Figma’s `#303036`, toned down in dark",
        },
        {
          name: "controlItemBgActiveHover",
          kind: "component",
          component: "Transfer",
          controls: "A ticked row under the pointer.",
          from: "controlItemBgActive",
        },
        {
          name: "controlItemBgHover",
          kind: "global",
          controls: "An unticked row under the pointer.",
        },
        {
          name: "colorBgContainer",
          kind: "component",
          component: "Transfer",
          controls: "The lists’ ground.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-checkbox",
      when: "One list of options to tick, without moving them anywhere.",
    },
    {
      slug: "antd-select",
      when: 'A few picks from a long list, in a field (`mode="multiple"`).',
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyAdjustments, toneDownSelected)",
    "src/app/globals.css",
    "tokens/light.json, tokens/dark.json (Figma’s Transfer values)",
    "node_modules/antd/es/transfer/style",
    "src/stories/Transfer.stories.jsx",
    "Call sites: none in src/app, src/components or src/data",
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
