import TagTypes from "../examples/antd-tree/TagTypes";
import ExportTags from "../examples/antd-tree/ExportTags";

const entry = {
  slug: "antd-tree",
  name: "Tree",
  description:
    "Shows items nested in branches that people open, close and move through with the keyboard, to pick or check some of them.",
  import: "import { Tree } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-display-tree--playground",
  antd: { url: "https://ant.design/components/tree" },
  hide: ["usage"],

  examples: [
    {
      component: TagTypes,
      file: "antd-tree/TagTypes.jsx",
      title: "Tag types",
      caption:
        "A dataset’s tag types and their tags. Open and close a branch with its caret or the arrow keys; the picked row takes the toned-down selected fill.",
    },
    {
      component: ExportTags,
      file: "antd-tree/ExportTags.jsx",
      title: "Checkable",
      caption:
        "Which tags go into an export. The tick is drawn in the on-primary colour, so it shows in dark mode; a part-checked branch shows a square.",
    },
  ],

  adjustments: [
    {
      what: "Checkmark (dark)",
      change:
        "`colorWhite` is `colorTextLightSolid` (`#101012` dark, `#ffffff` light), so the tick is dark on the light primary fill. Figma sets `#eeeeee`.",
      why: "With `#eeeeee` on `#eeeeee`, a checked box was a blank square. The on-primary colour is what buttons use.",
      source: "theme.js:75–79",
    },
    {
      what: "Selected fill (dark)",
      change:
        "`nodeSelectedBg` and `controlItemBgActive` are `#29292e`, not Figma’s `#303036`.",
      why: "`#303036` read too light, near a hover. A step darker sits close to the sidebar’s own selected `#262626`.",
      source: "theme.js:303–311",
    },
    {
      what: "Ground (dark)",
      change:
        "Tree’s own copy of `colorBgContainer`, its background and its checkboxes’ ground, goes from `#181819` to `#161617`.",
      why: "Cards, tables and inputs took the darker ground to sit in the page rather than on it; the export gave Tree its own copy, which follows.",
      source: "theme.js:223–233",
    },
  ],

  variants: {
    notApplicable:
      "The app has no antd Tree (no call site in src/app, src/components or src/data); its one tree is Prism’s own [Tree](/docs/tree). For antd’s variants, see the antd docs (linked above).",
  },
  states: {
    notApplicable:
      "No call site. For its states, see the antd docs (linked above).",
  },

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Tree.",
  },

  accessibility: [
    "A `tree` of `treeitem`s, named here with `aria-label`. Up and down move between rows, right and left open and close a branch, Enter picks; one tab stop for the whole tree.",
    "A branch’s name includes its caret icon’s (“caret-down Team”): antd’s.",
    "Prism’s [Tree](/docs/tree) is different underneath: a region of nested lists with a button per row, each row its own tab stop, always open, no arrow keys.",
    "No axe failures on this page in either mode.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "nodeSelectedBg",
          kind: "component",
          component: "Tree",
          controls: "The picked row.",
          from: "Figma’s `#303036`, toned down in dark",
        },
        {
          name: "nodeHoverBg",
          kind: "component",
          component: "Tree",
          controls: "A row under the pointer.",
        },
        {
          name: "colorWhite",
          kind: "component",
          component: "Tree",
          controls: "The checkbox’s tick.",
          from: "colorTextLightSolid",
        },
        {
          name: "colorBgContainer",
          kind: "component",
          component: "Tree",
          controls: "The tree’s ground and an empty checkbox.",
        },
        {
          name: "colorPrimary",
          kind: "global",
          controls: "A checked box’s fill.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "tree",
      when: "A match’s tags on a dataset’s Settings: every level always open, the picked item outlined, a More menu on each row. Prism’s own, built from buttons and lists, not on antd Tree. Pick antd Tree when people need to open and close branches, check items, or move with arrow keys.",
    },
    {
      slug: "antd-tree-select",
      when: "The same tree under a field, to pick a value for a form.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyAdjustments, toneDownSelected)",
    "tokens/light.json, tokens/dark.json (Figma’s Tree values)",
    "node_modules/antd/es/tree/style",
    "src/components/Tree/Tree.jsx, src/docs/entries/tree.js (Prism’s Tree, for how they differ)",
    "src/stories/Tree.stories.jsx",
    "Call sites: none in src/app, src/components or src/data",
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
