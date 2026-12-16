import Default from "../examples/antd-cascader/Default";
import Multiple from "../examples/antd-cascader/Multiple";
import Panel from "../examples/antd-cascader/Panel";
import Disabled from "../examples/antd-cascader/Disabled";

const entry = {
  slug: "antd-cascader",
  name: "Cascader",
  description:
    "Picks one value, or several, at the end of a path through levels, one column per level.",
  import: "import { Cascader } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-cascader--playground",
  antd: { url: "https://ant.design/components/cascader" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-cascader/Default.jsx",
      title: "Default",
      caption:
        "A country, then a city in it. Open it: the menu floats on the outlined surface, and the path picked takes the toned-down selected fill.",
    },
    {
      component: Multiple,
      file: "antd-cascader/Multiple.jsx",
      title: "Multiple",
      caption:
        "`multiple`: a checkbox on each option. A whole country ticked shows the tick, drawn in the on-primary colour; part of one, a square.",
      shows: { axis: "multiple", value: "true" },
    },
    {
      component: Panel,
      file: "antd-cascader/Panel.jsx",
      title: "Panel",
      caption: "`Cascader.Panel`: the columns in the page, with no field.",
      shows: { axis: "Cascader.Panel", value: "Cascader.Panel" },
    },
    {
      component: Disabled,
      file: "antd-cascader/Disabled.jsx",
      title: "Disabled",
      caption: "`disabled`: can’t be opened or focused.",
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
      what: "Menu surface",
      change:
        "A 1px translucent outline and a faint two-part shadow (`boxShadowSecondary`), not antd’s heavy three-layer shadow.",
      why: "One edge for every floating surface, on white and on dark pages alike.",
      source: "theme.js:155–176",
    },
    {
      what: "Menu colour (light)",
      change:
        "Cascader’s `colorBgElevated` is white (`#ffffff`), outlined, not `#fafafa`.",
      why: "Floating surfaces sit on white in light mode.",
      source: "theme.js:189–208",
    },
    {
      what: "Selected fill (dark)",
      change:
        "`optionSelectedBg` and `controlItemBgActive` are `#29292e`, not Figma’s `#303036`.",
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
          job: "Several values, as chips in the field; each option has a checkbox. antd’s prop; no call site.",
        },
      ],
    },
    {
      axis: "Cascader.Panel",
      values: [
        {
          value: "Cascader.Panel",
          job: "The columns laid out in the page, with no field or popup. antd’s; no call site.",
        },
      ],
    },
  ],
  states: [
    {
      name: "Open",
      does: "The columns show; arrow keys move within and across them, Enter picks.",
    },
    {
      name: "Disabled",
      does: "`disabled`: can’t be opened or focused; greyed.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Cascader.",
  },

  accessibility: [
    "The field is a combobox, named by its label (`htmlFor` and `id`). Each column is a menu of `menuitemcheckbox` items: arrow keys move within and across columns, Enter picks.",
    "Each option’s name includes its arrow icon’s (“France right”): antd’s.",
    "axe flags the open field’s `aria-owns`, which points at a listbox id that isn’t rendered (antd’s). axe fails the placeholder (“Select a city”), Select’s `colorTextPlaceholder`: 3.0:1 dark, 2.4:1 light, as on [Auto Complete](/docs/antd-auto-complete).",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "optionSelectedBg",
          kind: "component",
          component: "Cascader",
          controls: "The picked option in each column.",
          from: "Figma’s `#303036`, toned down in dark",
        },
        {
          name: "optionSelectedFontWeight",
          kind: "component",
          component: "Cascader",
          controls: "The picked option’s weight (Figma’s 600).",
        },
        {
          name: "colorWhite",
          kind: "component",
          component: "Cascader",
          controls: "The checkbox’s tick.",
          from: "colorTextLightSolid",
        },
        {
          name: "colorBgElevated",
          kind: "global",
          controls: "The menu (light: Cascader’s own copy, also white).",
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
          controls: "The menu’s outline and shadow.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-select",
      when: "One flat list of options; its field is the same.",
    },
    {
      slug: "antd-tree-select",
      when: "The levels shown as one indented tree, not columns.",
    },
    {
      slug: "input-field",
      when: "The label, help and error around it.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, toneDownSelected)",
    "src/app/globals.css, src/floating.css",
    "tokens/light.json, tokens/dark.json (Figma’s Cascader values)",
    "node_modules/antd/es/cascader/style",
    "src/stories/Cascader.stories.jsx",
    "Call sites: none in src/app, src/components or src/data",
    "antd’s Cascader API (https://ant.design/components/cascader): `multiple`, `Cascader.Panel`, `disabled`",
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [
    "theme.js:121–123 keeps a Select’s picked option at the normal weight, since the tick and fill already mark it; Cascader’s picked options stay bold (Figma’s `optionSelectedFontWeight` 600, measured 600 here).",
    "floating.css:44–50 pads `.ant-select-dropdown`, a class Cascader’s menu also has, but antd’s own padding wins: measured 0px. Not counted as an adjustment.",
  ],
  guessed: [],
  defects: [
    "Dark: the field’s ground is `#181819` (Select’s `selectorBg`, as Figma exports it), not the `#161617` of inputs and date pickers beside it, because theme.js:255–257 moves only `colorBgContainer`. Smallest fix: move `selectorBg` there too when it equals the old container colour.",
  ],
};

export default entry;
