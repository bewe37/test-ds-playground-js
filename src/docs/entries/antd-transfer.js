import Default from "../examples/antd-transfer/Default";
import WithSearch from "../examples/antd-transfer/WithSearch";
import OneWay from "../examples/antd-transfer/OneWay";
import Invalid from "../examples/antd-transfer/Invalid";
import Disabled from "../examples/antd-transfer/Disabled";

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
      component: Default,
      file: "antd-transfer/Default.jsx",
      title: "Default",
      caption:
        "Tick fields on one side, then the arrow moves them across. Ticked rows take the selected fill and keep it under the pointer rather than turning antd blue.",
    },
    {
      component: WithSearch,
      file: "antd-transfer/WithSearch.jsx",
      title: "With search",
      caption: "`showSearch`: a box above each list filters it.",
      shows: { axis: "showSearch", value: "true" },
    },
    {
      component: OneWay,
      file: "antd-transfer/OneWay.jsx",
      title: "One way",
      caption:
        "`oneWay`: items only move right; each one there has its own remove button.",
      shows: { axis: "oneWay", value: "true" },
    },
    {
      component: Invalid,
      file: "antd-transfer/Invalid.jsx",
      title: "Invalid",
      caption: '`status="error"`: still usable; the lists’ borders turn red.',
      shows: { state: "Error" },
    },
    {
      component: Disabled,
      file: "antd-transfer/Disabled.jsx",
      title: "Disabled",
      caption:
        "`disabled`: the lists show, greyed, but nothing can be ticked or moved.",
      shows: { state: "Disabled" },
    },
  ],

  adjustments: [
    {
      what: "Ticked row under the pointer",
      change:
        "`controlItemBgActiveHover` is `controlItemBgActive` (`#f4f4f4` light, `#29292e` dark), replacing Figma’s leftover antd blues (`#bae0ff` light, `#112545` dark).",
      why: "The blues were antd defaults left in Figma for hover states; a ticked row now stays the neutral selected grey.",
      source: "theme.js:125–130",
    },
    {
      what: "Ticked row (dark)",
      change: "`controlItemBgActive` is `#29292e`, not Figma’s `#303036`.",
      why: "`#303036` read too light, near a hover.",
      source: "theme.js:329–337",
    },
    {
      what: "Lists’ ground (dark)",
      change:
        "Transfer’s own copy of `colorBgContainer` goes from `#181819` to `#161617`.",
      why: "Cards, tables and inputs took the darker ground to sit in the page rather than on it; the export gave Transfer its own copy, which follows.",
      source: "theme.js:249–259",
    },
    {
      what: "Shared with Checkbox and Input",
      change:
        "Its checkboxes are antd Checkboxes, so their tick is the on-primary colour (theme.js:75–79). Its search box is an antd Input: its side padding loses the 1px border (theme.js:104–108), and it’s 16px on iPhones and iPads (globals.css:44–59).",
      why: "Transfer builds on those components and takes their adjustments; nothing else is changed for it.",
      source: "theme.js:75–79, 104–108; globals.css:44–59",
    },
  ],

  variants: [
    {
      axis: "showSearch",
      values: [
        {
          value: "true",
          job: "A search box above each list, for lists too long to scan.",
        },
      ],
    },
    {
      axis: "oneWay",
      values: [
        {
          value: "true",
          job: "Items only move right, one move button; each item on the right has its own remove button.",
        },
      ],
    },
  ],
  states: [
    {
      name: "Ticked",
      does: "A ticked row takes the selected fill, and the arrow towards the other list is enabled.",
    },
    {
      name: "Error",
      does: '`status="error"`: still usable; the lists’ borders turn red.',
    },
    {
      name: "Disabled",
      does: "`disabled`: the lists show, greyed, but nothing can be ticked or moved.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Transfer; its words (“Search here”, “items”) are antd’s English, unchanged.",
  },

  accessibility: [
    "Each row is a list item with a checkbox; a click anywhere on the row ticks it. The search boxes are named by their placeholder.",
    "Left alone, the move buttons are named by their icons (“right”, “left”). Give them words with `actions` (“Add”, “Remove”).",
    "axe finds every checkbox with no name, the rows’ and the select-all at the head of each list (axe: label; antd’s): 33 on this page. The Disabled example’s greyed rows are under AA (3.3:1), as disabled text may be. Nothing else fails contrast.",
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
    "src/stories/Transfer.stories.jsx (AllVariants: showSearch, oneWay, error, disabled)",
    "node_modules/antd/es/transfer/index.d.ts (antd 6.6.8’s props). Variants and states are antd’s own: the app has no Transfer",
    "Call sites: none in src/app, src/components or src/data",
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
