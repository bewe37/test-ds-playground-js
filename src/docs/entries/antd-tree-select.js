import Folder from "../examples/antd-tree-select/Folder";
import SharedWith from "../examples/antd-tree-select/SharedWith";

const entry = {
  slug: "antd-tree-select",
  name: "Tree Select",
  description:
    "Picks one item, or several, from a nested list that opens under a field.",
  import: "import { TreeSelect } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-treeselect--playground",
  antd: { url: "https://ant.design/components/tree-select" },
  hide: ["usage"],

  examples: [
    {
      component: Folder,
      file: "antd-tree-select/Folder.jsx",
      title: "Folder",
      caption:
        "Where a playlist is saved. The picked folder takes the toned-down selected fill; the list floats on the outlined surface.",
    },
    {
      component: SharedWith,
      file: "antd-tree-select/SharedWith.jsx",
      title: "Several, with checkboxes",
      caption:
        "`treeCheckable` gives each row a checkbox; the tick is drawn in the on-primary colour, so it shows in dark mode.",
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
      what: "List surface",
      change:
        "A 1px translucent outline and a faint two-part shadow (`boxShadowSecondary`), not antd’s heavy three-layer shadow.",
      why: "One edge for every floating surface, on white and on dark pages alike.",
      source: "theme.js:131–152",
    },
    {
      what: "List colour (light)",
      change:
        "TreeSelect’s `colorBgElevated` is white (`#ffffff`), outlined, not Figma’s `#fafafa`.",
      why: "Floating surfaces sit on white in light mode.",
      source: "theme.js:163–182",
    },
    {
      what: "Selected fill (dark)",
      change:
        "`nodeSelectedBg` and `controlItemBgActive` are `#29292e`, not Figma’s `#303036`.",
      why: "`#303036` read too light, near a hover.",
      source: "theme.js:303–311",
    },
    {
      what: "Field text on iPhone and iPad",
      change: "16px there: the field is a Select’s, so the Select rules apply.",
      why: "iOS zooms into a field under 16px and doesn’t zoom back out.",
      source: "globals.css:44–59",
    },
  ],

  variants: {
    notApplicable:
      "The app has no TreeSelect yet (no call site in src/app, src/components or src/data). For its variants, see the antd docs (linked above).",
  },
  states: {
    notApplicable:
      "No call site. For its states, see the antd docs (linked above).",
  },

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for TreeSelect.",
  },

  accessibility: [
    "The field is a combobox, named by its label (`htmlFor` and `id`). The list is a `tree` of `treeitem`s: arrow keys move and open branches, Enter picks.",
    "A branch’s name includes its caret icon’s (“caret-down First team”): antd’s.",
    "axe flags the open field’s `aria-owns`, which points at a listbox id that isn’t rendered (antd’s). No contrast failures on this page in either mode.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "nodeSelectedBg",
          kind: "component",
          component: "TreeSelect",
          controls: "The picked row.",
          from: "Figma’s `#303036`, toned down in dark",
        },
        {
          name: "colorWhite",
          kind: "component",
          component: "TreeSelect",
          controls: "The checkbox’s tick.",
          from: "colorTextLightSolid",
        },
        {
          name: "colorBgElevated",
          kind: "component",
          component: "TreeSelect",
          controls: "The list.",
          from: "colorBgContainer (light)",
        },
        {
          name: "colorPrimary",
          kind: "global",
          controls: "A checked box’s fill.",
        },
      ],
    },
    {
      group: "Surface",
      items: [
        {
          name: "boxShadowSecondary",
          kind: "global",
          controls: "The list’s outline and shadow.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-tree",
      when: "The same tree shown in the page, not under a field.",
    },
    {
      slug: "antd-cascader",
      when: "The levels as columns, one at a time, for a deep path.",
    },
    {
      slug: "antd-select",
      when: "One flat list of options; its field is the same.",
    },
    {
      slug: "input-field",
      when: "The label, help and error around it.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, applyAdjustments, toneDownSelected)",
    "src/app/globals.css, src/floating.css",
    "tokens/light.json, tokens/dark.json (Figma’s TreeSelect values)",
    "node_modules/antd/es/tree-select/style",
    "src/stories/TreeSelect.stories.jsx",
    "Call sites: none in src/app, src/components or src/data",
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [
    "theme.js:223–233 moves TreeSelect’s own `colorBgContainer` copy to `#161617` in dark, but antd draws the list’s tree with `colorBgElevated` in its place (tree-select/style/index.js:23), so the move shows nowhere.",
    "floating.css:44–50 pads `.ant-select-dropdown`, a class TreeSelect’s list also has, but antd’s own padding wins: measured 8px 4px. Not counted as an adjustment.",
  ],
  guessed: [],
  defects: [
    "Dark: the field’s ground is `#181819` (Select’s `selectorBg`, as Figma exports it), not the `#161617` of inputs and date pickers beside it, because theme.js:229–231 moves only `colorBgContainer`. Smallest fix: move `selectorBg` there too when it equals the old container colour.",
  ],
};

export default entry;
