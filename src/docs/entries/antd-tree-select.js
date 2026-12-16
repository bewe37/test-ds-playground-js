import Default from "../examples/antd-tree-select/Default";
import Multiple from "../examples/antd-tree-select/Multiple";
import Checkable from "../examples/antd-tree-select/Checkable";
import WithSearch from "../examples/antd-tree-select/WithSearch";
import Invalid from "../examples/antd-tree-select/Invalid";
import Disabled from "../examples/antd-tree-select/Disabled";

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
      component: Default,
      file: "antd-tree-select/Default.jsx",
      title: "Default",
      caption:
        "One item from nested folders. Open it: the list floats on the outlined surface, and the picked row takes the toned-down selected fill.",
    },
    {
      component: Multiple,
      file: "antd-tree-select/Multiple.jsx",
      title: "Multiple",
      caption: "`multiple`: several rows, branch or leaf, kept as chips.",
      shows: { axis: "multiple", value: "true" },
    },
    {
      component: Checkable,
      file: "antd-tree-select/Checkable.jsx",
      title: "Checkable",
      caption:
        "`treeCheckable`: a checkbox on each row, and ticking a branch ticks everything in it. The tick is the on-primary colour, so it shows in dark mode.",
      shows: { axis: "treeCheckable", value: "true" },
    },
    {
      component: WithSearch,
      file: "antd-tree-select/WithSearch.jsx",
      title: "With search",
      caption:
        "`showSearch`: typing filters the tree by its rows’ titles, keeping their branches.",
      shows: { axis: "showSearch", value: "{ treeNodeFilterProp: 'title' }" },
    },
    {
      component: Invalid,
      file: "antd-tree-select/Invalid.jsx",
      title: "Invalid",
      caption: '`status="error"`: still usable; the border turns red.',
      shows: { state: "Error" },
    },
    {
      component: Disabled,
      file: "antd-tree-select/Disabled.jsx",
      title: "Disabled",
      caption: "`disabled`: can’t be opened or focused; greyed.",
      shows: { state: "Disabled" },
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
      source: "theme.js:155–176",
    },
    {
      what: "List colour (light)",
      change:
        "TreeSelect’s `colorBgElevated` is white (`#ffffff`), outlined, not Figma’s `#fafafa`.",
      why: "Floating surfaces sit on white in light mode.",
      source: "theme.js:189–208",
    },
    {
      what: "Selected fill (dark)",
      change:
        "`nodeSelectedBg` and `controlItemBgActive` are `#29292e`, not Figma’s `#303036`.",
      why: "`#303036` read too light, near a hover.",
      source: "theme.js:329–337",
    },
    {
      what: "Field text on iPhone and iPad",
      change: "16px there: the field is a Select’s, so the Select rules apply.",
      why: "iOS zooms into a field under 16px and doesn’t zoom back out.",
      source: "globals.css:44–59",
    },
  ],

  variants: [
    {
      axis: "multiple",
      values: [
        {
          value: "true",
          job: "Several rows, branch or leaf, kept as chips in the field.",
        },
      ],
    },
    {
      axis: "treeCheckable",
      values: [
        {
          value: "true",
          job: "A checkbox on each row; ticking a branch ticks everything in it. `showCheckedStrategy` says whether the field shows the branch or its rows.",
        },
      ],
    },
    {
      axis: "showSearch",
      values: [
        {
          value: "{ treeNodeFilterProp: 'title' }",
          job: "Typing filters the tree, keeping the branches of what matches. Without `treeNodeFilterProp` it matches the rows’ `value`, not their words.",
        },
      ],
    },
  ],
  states: [
    {
      name: "Open",
      does: "The tree opens under the field: arrow keys move and open branches, Enter picks.",
    },
    {
      name: "Error",
      does: '`status="error"`: still usable; the border turns red.',
    },
    {
      name: "Disabled",
      does: "`disabled`: can’t be opened or focused; greyed.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for TreeSelect.",
  },

  accessibility: [
    "The field is a combobox, named by its label (`htmlFor` and `id`). The list is a `tree` of `treeitem`s: arrow keys move and open branches, Enter picks.",
    "A branch’s name includes its caret icon’s (“caret-down Documents”): antd’s.",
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
    "src/stories/TreeSelect.stories.jsx (AllVariants: multiple, checkable, searchable, error, disabled; also filled and sizes, not shown here)",
    "node_modules/@rc-component/tree-select/es/TreeSelect.d.ts, TreeSelect.js:104 (showSearch’s `treeNodeFilterProp`, `value` by default). Variants and states are antd’s own: the app has no TreeSelect",
    "Call sites: none in src/app, src/components or src/data",
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [
    "theme.js:249–259 moves TreeSelect’s own `colorBgContainer` copy to `#161617` in dark, but antd draws the list’s tree with `colorBgElevated` in its place (tree-select/style/index.js:23), so the move shows nowhere.",
    "floating.css:44–50 pads `.ant-select-dropdown`, a class TreeSelect’s list also has, but antd’s own padding wins: measured 8px 4px. Not counted as an adjustment.",
  ],
  guessed: [],
  defects: [
    "Dark: the field’s ground is `#181819` (Select’s `selectorBg`, as Figma exports it), not the `#161617` of inputs and date pickers beside it, because theme.js:255–257 moves only `colorBgContainer`. Smallest fix: move `selectorBg` there too when it equals the old container colour.",
  ],
};

export default entry;
