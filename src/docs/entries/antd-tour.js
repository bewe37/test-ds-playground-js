import Default from "../examples/antd-tour/Default";
import Primary from "../examples/antd-tour/Primary";
import WithoutMask from "../examples/antd-tour/WithoutMask";

const entry = {
  slug: "antd-tour",
  name: "Tour",
  description:
    "Walks the person through a screen’s parts one at a time, pointing at each and saying what it’s for.",
  import: "import { Tour } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-display-tour--playground",
  antd: { url: "https://ant.design/components/tour" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-tour/Default.jsx",
      title: "Default",
      caption:
        "Start tour points at Edit, then Share. Each step’s card is the elevated surface, outlined like every floating surface, and its arrow is traced by the same 1px outline.",
    },
    {
      component: Primary,
      file: "antd-tour/Primary.jsx",
      title: "Primary",
      caption:
        '`type="primary"`: each step’s card is the primary colour, its Next button in the on-primary colour (see Prism adjustments).',
      shows: { axis: "type", value: "primary" },
    },
    {
      component: WithoutMask,
      file: "antd-tour/WithoutMask.jsx",
      title: "Without mask",
      caption:
        "`mask={false}`: no dimming round the target; the page stays as it is.",
      shows: { axis: "mask", value: "false" },
    },
  ],

  adjustments: [
    {
      what: "Outline and shadow",
      change:
        "`boxShadowTertiary` is a 1px outline (12% black light, 10% white dark), a tight contact shadow and a soft 12px one.",
      why: "Every floating surface shares one outline and shadow, lighter than antd’s three layers. Tour reads a shadow token that non-floating components share, so it’s set on Tour itself.",
      source: "theme.js:155–171, 185",
    },
    {
      what: "Outlined arrow",
      change:
        "`boxShadowPopoverArrow` is a 1px ring in the outline colour, so it traces the arrow’s two edges.",
      why: "antd draws the arrow on a rotated square with the inner half clipped; a ring on the square outlines the arrow to match the card.",
      source: "theme.js:180–182",
    },
    {
      what: "Surface (light)",
      change:
        "`colorBgElevated` is `#ffffff`, not Figma’s `#fafafa`. Dark keeps `#151516`.",
      why: "In light mode floating surfaces sit on white, outlined, rather than on Figma’s grey.",
      source: "theme.js:189–207",
    },
    {
      what: "Primary’s Next button (dark)",
      change:
        "Filled with the on-primary colour, `colorTextLightSolid` (`#101012`), under its `colorPrimary` words (`#eeeeee`): 16.4:1, measured. Its hover, `primaryNextBtnHoverBg`, is derived from that fill as antd does (`colorBgTextHover` laid over it): `#2d2d2e`, 11.9:1. Light is unchanged: `#151515` on `#ffffff` (18.3:1), hover `#f0f0f0` (16.0:1).",
      why: "antd paints the Next button `colorWhite` with `colorPrimary` words on a `colorPrimary` card, and in dark mode Figma sets all three to `#eeeeee` (1:1: the button couldn’t be seen). The checkbox tick, radio dot and switch handle get the same on-primary fix. The button is an antd Button, which declares the global colours again on itself, so `colorWhite` is set on Button, whose own styles never read it; set on Tour it stops short of the button.",
      source: "theme.js:83–94",
    },
  ],

  variants: [
    {
      axis: "type",
      values: [
        {
          value: "default",
          job: "The card on the elevated surface, outlined (see Prism adjustments).",
        },
        {
          value: "primary",
          job: "The card in the primary colour, its words and Next button in the on-primary colour: stands out from a busy page.",
        },
      ],
    },
    {
      axis: "mask",
      values: [
        {
          value: "true (default)",
          job: "The page dims, with a hole round the step’s target.",
        },
        {
          value: "false",
          job: "No dimming: the page stays as it is, and only the card points at the target.",
        },
      ],
    },
  ],
  states: [
    {
      name: "Closed",
      does: "Nothing shows until `open` is true, usually from a button.",
    },
    {
      name: "Open at a step",
      does: "The card points at the step’s target, with Previous and Next (Finish on the last) and a close button. Escape or the close button ends it.",
    },
  ],
  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no defaults for Tour.",
  },

  accessibility: [
    "Measured: the step’s card has no dialog role, and focus stays on the button that started the tour; Tab goes on past the card’s Next and Close, which sit at the end of the page. Escape closes it.",
    "Its close button is named “Close”; Previous and Next are buttons with words.",
    "Text passes AA in both modes: `#151515` on `#ffffff` (18.3:1), `#eeeeee` on `#151516` (15.7:1). Primary’s Next button, measured: `#151515` on `#ffffff` light (18.3:1), `#eeeeee` on `#101012` dark (16.4:1).",
    "axe, open, light and dark: no failures beyond the best-practice `region` rule (the card renders at the end of the page, outside its landmarks).",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorBgElevated",
          kind: "component",
          component: "Tour",
          controls: "The step’s card.",
          from: "colorBgContainer in light",
        },
        {
          name: "boxShadowTertiary",
          kind: "component",
          component: "Tour",
          controls: "The card’s outline and shadow.",
          from: "the floating surfaces’ shadow",
        },
        {
          name: "boxShadowPopoverArrow",
          kind: "global",
          controls: "The arrow’s outline.",
        },
        {
          name: "colorWhite",
          kind: "component",
          component: "Button",
          controls: "Primary’s Next button fill.",
          from: "colorTextLightSolid",
        },
        {
          name: "primaryNextBtnHoverBg",
          kind: "component",
          component: "Tour",
          controls: "Primary’s Next button fill on hover.",
          from: "colorBgTextHover over colorTextLightSolid",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-popover",
      when: "One panel of details by an element, on a click.",
    },
    {
      slug: "antd-popconfirm",
      when: "A question by a button, with an outlined arrow too.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces)",
    "node_modules/antd/es/tour/style/index.js (the primary Next button: `colorWhite` fill, `colorPrimary` words, `primaryNextBtnHoverBg` on hover)",
    "tokens/light.json, tokens/dark.json (Figma’s Tour values)",
    "src/stories/Tour.stories.jsx (AllVariants: default, primary)",
    "node_modules/antd/es/tour/interface.d.ts and @rc-component/tour/es/interface.d.ts (antd 6.6.8’s props: type, mask). Variants and states are antd’s own: the app has no Tour",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
