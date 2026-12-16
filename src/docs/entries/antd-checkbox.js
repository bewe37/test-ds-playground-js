import Default from "../examples/antd-checkbox/Default";
import WithoutLabel from "../examples/antd-checkbox/WithoutLabel";
import Group from "../examples/antd-checkbox/Group";
import PartTicked from "../examples/antd-checkbox/PartTicked";
import Disabled from "../examples/antd-checkbox/Disabled";

const entry = {
  slug: "antd-checkbox",
  name: "Checkbox",
  description:
    "Turns an option on or off, or picks any number from a set, kept with the rest of the form.",
  import: "import { Checkbox } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-checkbox--playground",
  antd: { url: "https://ant.design/components/checkbox" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-checkbox/Default.jsx",
      title: "Default",
      caption:
        "One option, on or off. In dark mode the tick is dark on the light box.",
    },
    {
      component: WithoutLabel,
      file: "antd-checkbox/WithoutLabel.jsx",
      title: "Without label",
      caption:
        "No words, as on a selectable row or card: `aria-label` names it.",
      shows: { axis: "children", value: "none" },
    },
    {
      component: Group,
      file: "antd-checkbox/Group.jsx",
      title: "Group",
      caption: "`Checkbox.Group` with `options`: any number of a set.",
      shows: { axis: "Checkbox.Group", value: "options" },
    },
    {
      component: PartTicked,
      file: "antd-checkbox/PartTicked.jsx",
      title: "Part-ticked",
      caption: "`indeterminate`: some of a set are ticked.",
      shows: { state: "Part-ticked" },
    },
    {
      component: Disabled,
      file: "antd-checkbox/Disabled.jsx",
      title: "Disabled",
      caption: "`disabled`: can’t be ticked or focused.",
      shows: { state: "Disabled" },
    },
  ],

  adjustments: [
    {
      what: "Tick colour",
      change:
        "`colorWhite`, which draws the tick, is `colorTextLightSolid`: `#ffffff` in light, `#101012` in dark. Figma sets it to `#eeeeee` in dark.",
      why: "The tick sits on the primary colour, which is `#eeeeee` in dark, so Figma’s tick drew a blank square. The on-primary colour reads on it, as buttons’ text does.",
      source: "theme.js:75–79",
    },
    {
      what: "Box ground (dark)",
      change:
        "An unticked box’s `colorBgContainer` is `#161617`, down from Figma’s `#181819`.",
      why: "Cards, tables and fields sit a step closer to the page (`#101012`), so they sit in it rather than on it.",
      source: "theme.js:249–259",
    },
  ],

  variants: [
    {
      axis: "children",
      values: [
        {
          value: "words",
          job: "The words after the box name it, and a click on them ticks it. 3 call sites.",
        },
        {
          value: "none",
          job: "The box alone, named by `aria-label`: a code’s row (CodeSetEditor.jsx:560) and a selectable card (MediaCard.jsx:91). 2 call sites.",
        },
      ],
    },
    {
      axis: "Checkbox.Group",
      values: [
        {
          value: "options",
          job: "A set from `options`, any number ticked: which outcomes count as a success (BlockSettings.jsx:145). 1 call site; tables’ column filters draw it too.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Unticked and ticked",
      does: "Space toggles it; a click on the box or its words does too.",
    },
    {
      name: "Part-ticked",
      does: "`indeterminate`: some of a set are ticked. The select-all box at the top of a many-picker’s list; pressing it ticks them all. 1 call site (MatchPagePreview.jsx:242).",
    },
    {
      name: "Display only",
      does: "Shows a row’s state inside an option the row itself toggles: `tabIndex={-1}` and no pointer events (CodingPage.jsx:1538). 1 call site.",
    },
    {
      name: "Disabled",
      does: "Can’t be ticked or focused; greyed. Not used in the app.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Checkbox.",
  },

  accessibility: [
    'A native `input type="checkbox"`, visually hidden under the drawn box, so Space toggles it and it’s in the tab order. A Checkbox.Group is a `group`.',
    "Its name is its words. Without words it needs an `aria-label`: both of the app’s (CodeSetEditor.jsx:560, MediaCard.jsx:90) pass one.",
    "The tick is `#101012` on `#eeeeee` in dark (16.4:1), so a ticked box reads (see Prism adjustments).",
    "Keyboard focus is a 4px `colorPrimaryBorder` outline: `#27272a` in dark (1.2:1 against `#161617`) and `#d9d9d9` in light (1.4:1 against white), measured. It’s hard to see (see Defects). axe finds no violations on this page in either mode.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorWhite",
          kind: "component",
          component: "Checkbox",
          controls: "The tick.",
          from: "colorTextLightSolid",
        },
        {
          name: "colorPrimary",
          kind: "component",
          component: "Checkbox",
          controls: "A ticked box’s fill and border.",
        },
        {
          name: "colorBgContainer",
          kind: "component",
          component: "Checkbox",
          controls: "An unticked box’s ground.",
          from: "Figma’s `#181819`, a step darker in dark mode",
        },
        {
          name: "colorBorder",
          kind: "component",
          component: "Checkbox",
          controls: "An unticked box’s border.",
        },
        {
          name: "colorPrimaryBorder",
          kind: "component",
          component: "Checkbox",
          controls: "The keyboard focus outline.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-switch",
      when: "A setting that’s on or off by itself, rather than one of a set.",
    },
    {
      slug: "antd-radio",
      when: "Exactly one of the set.",
    },
    {
      slug: "media-card",
      when: "Picking cards in a grid: its corner checkbox selects the card.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyAdjustments)",
    "tokens/light.json, tokens/dark.json (Figma’s Checkbox values)",
    "src/stories/Checkbox.stories.jsx",
    "node_modules/antd/es/checkbox/style/index.js and es/style/index.js (genFocusOutline)",
    "Call sites counted across src/app, src/components and src/data: 5 Checkbox, 1 Checkbox.Group",
    "antd’s Checkbox API (https://ant.design/components/checkbox): `children`, `Checkbox.Group` `options`, `indeterminate`, `disabled`",
    "Computed styles on this page in both modes, focus reached with the keyboard; axe-core on this page in both modes",
  ],
  conflicts: [],
  guessed: [],
  defects: [
    "Keyboard focus is hard to see: the outline is Figma’s `colorPrimaryBorder`, `#27272a` on dark (1.2:1) and `#d9d9d9` on light (1.4:1), under the 3:1 a focus indicator needs (WCAG 1.4.11). Smallest fix: give Checkbox its own `colorPrimaryBorder` of `colorTextTertiary` (`#595959` light, 7:1; `#848484` dark, 4.8:1); Checkbox reads that token only for the outline.",
  ],
};

export default entry;
