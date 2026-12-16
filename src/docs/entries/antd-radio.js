import Default from "../examples/antd-radio/Default";
import Vertical from "../examples/antd-radio/Vertical";
import Buttons from "../examples/antd-radio/Buttons";
import Disabled from "../examples/antd-radio/Disabled";

const entry = {
  slug: "antd-radio",
  name: "Radio",
  description: "Picks exactly one of a few options, all in view at once.",
  import: "import { Radio } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-radio--playground",
  antd: { url: "https://ant.design/components/radio" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-radio/Default.jsx",
      title: "Default",
      caption:
        "A `Radio.Group` from `options`: exactly one picked, all in view. In dark mode the dot is dark on the light circle, so the pick shows.",
    },
    {
      component: Vertical,
      file: "antd-radio/Vertical.jsx",
      title: "Vertical",
      caption: "`vertical`: the options in a column.",
      shows: { axis: "vertical", value: "true" },
    },
    {
      component: Buttons,
      file: "antd-radio/Buttons.jsx",
      title: "Buttons",
      caption: '`optionType="button"`: a row of joined buttons, on `buttonBg`.',
      shows: { axis: "optionType", value: "button" },
    },
    {
      component: Disabled,
      file: "antd-radio/Disabled.jsx",
      title: "Disabled",
      caption: "`disabled`: can’t be picked or focused.",
      shows: { state: "Disabled" },
    },
  ],

  adjustments: [
    {
      what: "Dot colour",
      change:
        "`radioColor`, the dot, is `colorTextLightSolid`: `#ffffff` in light, `#101012` in dark. Figma sets it to `#eeeeee` in dark.",
      why: "The dot sits on the primary colour, which is `#eeeeee` in dark, so Figma’s dot vanished into the circle. The on-primary colour reads on it, as buttons’ text does.",
      source: "theme.js:75–76, 80",
    },
    {
      what: "Circle ground (dark)",
      change:
        "An unpicked circle’s `colorBgContainer` is `#161617`, down from Figma’s `#181819`. The button style’s `buttonBg` and `buttonCheckedBg` keep `#181819`: the loop only rewrites `colorBgContainer` keys.",
      why: "Cards, tables and fields sit a step closer to the page (`#101012`), so they sit in it rather than on it.",
      source: "theme.js:249–259",
    },
  ],

  variants: [
    {
      axis: "optionType",
      values: [
        {
          value: "default",
          job: "A circle before each option’s words.",
        },
        {
          value: "button",
          job: "A row of joined buttons, the picked one outlined. antd’s prop; no call site.",
        },
      ],
    },
    {
      axis: "vertical",
      values: [
        {
          value: "true",
          job: "The options in a column rather than a row. antd’s prop; no call site.",
        },
      ],
    },
  ],
  states: [
    {
      name: "Picked",
      does: "One option is on; arrow keys move the pick, Tab leaves the group.",
    },
    {
      name: "Disabled",
      does: "`disabled`: can’t be picked or focused; greyed.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Radio.",
  },

  accessibility: [
    'Native `input type="radio"`s, visually hidden under the drawn circles, in a `radiogroup`. Tab reaches the picked one; arrow keys move the pick.',
    "Each option’s name is its words. The group’s name comes from `aria-labelledby` on Radio.Group, as in the examples.",
    "The dot is `#101012` on `#eeeeee` in dark (16.4:1), so the picked option reads (see Prism adjustments).",
    "Keyboard focus is a 4px `colorPrimaryBorder` outline: `#27272a` in dark (1.2:1 against `#161617`) and `#d9d9d9` in light (1.4:1 against white), measured. It’s hard to see (see Defects). axe finds no violations on this page in either mode.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "radioColor",
          kind: "component",
          component: "Radio",
          controls: "The dot.",
          from: "colorTextLightSolid",
        },
        {
          name: "radioBgColor",
          kind: "component",
          component: "Radio",
          controls: "A picked circle’s fill.",
        },
        {
          name: "colorBgContainer",
          kind: "component",
          component: "Radio",
          controls: "An unpicked circle’s ground.",
          from: "Figma’s `#181819`, a step darker in dark mode",
        },
        {
          name: "buttonBg",
          kind: "component",
          component: "Radio",
          controls: "The button style’s ground.",
        },
        {
          name: "colorPrimaryBorder",
          kind: "component",
          component: "Radio",
          controls: "The keyboard focus outline.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-segmented",
      when: "Switching between views or modes, where the app uses it.",
    },
    {
      slug: "antd-select",
      when: "More options than fit in view, or a form where space is short.",
    },
    {
      slug: "antd-checkbox",
      when: "Any number of the options, not exactly one.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyAdjustments)",
    "tokens/light.json, tokens/dark.json (Figma’s Radio values)",
    "src/stories/Radio.stories.jsx",
    "node_modules/antd/es/radio/style/index.js (`radioColor` paints the dot; genFocusOutline)",
    "Call sites counted across src/app, src/components and src/data: 0",
    "antd’s Radio API (https://ant.design/components/radio): `Radio.Group` `options`, `optionType`, `vertical`, `disabled`",
    "Computed styles on this page in both modes, focus reached with the keyboard; axe-core on this page in both modes",
  ],
  conflicts: [],
  guessed: [],
  defects: [
    "Keyboard focus is hard to see: the outline is Figma’s `colorPrimaryBorder`, `#27272a` on dark (1.2:1) and `#d9d9d9` on light (1.4:1), under the 3:1 a focus indicator needs (WCAG 1.4.11). Smallest fix: give Radio its own `colorPrimaryBorder` of `colorTextTertiary` (`#595959` light, 7:1; `#848484` dark, 4.8:1).",
  ],
};

export default entry;
