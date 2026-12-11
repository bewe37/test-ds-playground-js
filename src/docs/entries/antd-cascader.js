import Round from "../examples/antd-cascader/Round";
import EventTags from "../examples/antd-cascader/EventTags";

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
      component: Round,
      file: "antd-cascader/Round.jsx",
      title: "Round",
      caption:
        "A match’s round, through its competition and season. The path picked takes the toned-down selected fill in each column; the menu floats on the outlined surface.",
    },
    {
      component: EventTags,
      file: "antd-cascader/EventTags.jsx",
      title: "Several tags, in the page",
      caption:
        "`Cascader.Panel` with `multiple`: the columns without a field, each option with a checkbox. A whole tag type checked (Phase) shows the tick, drawn in the on-primary colour; a part-checked one (Event) a square.",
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
      source: "theme.js:131–152",
    },
    {
      what: "Menu colour (light)",
      change:
        "Cascader’s `colorBgElevated` is white (`#ffffff`), outlined, not `#fafafa`.",
      why: "Floating surfaces sit on white in light mode.",
      source: "theme.js:163–182",
    },
    {
      what: "Selected fill (dark)",
      change:
        "`optionSelectedBg` and `controlItemBgActive` are `#29292e`, not Figma’s `#303036`.",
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
      "The app has no Cascader yet (no call site in src/app, src/components or src/data). For its variants, see the antd docs (linked above).",
  },
  states: {
    notApplicable:
      "No call site. For its states, see the antd docs (linked above).",
  },

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Cascader.",
  },

  accessibility: [
    "The field is a combobox, named by its label (`htmlFor` and `id`). Each column is a menu of `menuitemcheckbox` items: arrow keys move within and across columns, Enter picks.",
    "Each option’s name includes its arrow icon’s (“Premier League right”): antd’s.",
    "axe flags the open field’s `aria-owns`, which points at a listbox id that isn’t rendered (antd’s). No contrast failures on this page in either mode.",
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
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [
    "theme.js:105–107 keeps a Select’s picked option at the normal weight, since the tick and fill already mark it; Cascader’s picked options stay bold (Figma’s `optionSelectedFontWeight` 600, measured 600 here).",
    "floating.css:44–50 pads `.ant-select-dropdown`, a class Cascader’s menu also has, but antd’s own padding wins: measured 0px. Not counted as an adjustment.",
  ],
  guessed: [],
  defects: [
    "Dark: the field’s ground is `#181819` (Select’s `selectorBg`, as Figma exports it), not the `#161617` of inputs and date pickers beside it, because theme.js:229–231 moves only `colorBgContainer`. Smallest fix: move `selectorBg` there too when it equals the old container colour.",
  ],
};

export default entry;
