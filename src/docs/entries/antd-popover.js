import Default from "../examples/antd-popover/Default";
import Click from "../examples/antd-popover/Click";
import WithTitle from "../examples/antd-popover/WithTitle";
import OwnLayout from "../examples/antd-popover/OwnLayout";

const entry = {
  slug: "antd-popover",
  name: "Popover",
  description:
    "Shows more about an element, or a few controls for it, in a panel beside it that stays until the person moves on.",
  import: "import { Popover } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-display-popover--playground",
  antd: { url: "https://ant.design/components/popover" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-popover/Default.jsx",
      title: "Default",
      caption:
        "Rest the pointer on Open. The body is padded 12px top and bottom and 16px at the sides, as in Figma, on the elevated surface, outlined, with no arrow.",
    },
    {
      component: Click,
      file: "antd-popover/Click.jsx",
      title: "Click",
      caption:
        '`trigger="click"`: opens on a click and stays until a click outside, as every popover in the app does.',
      shows: { axis: "trigger", value: '"click"' },
    },
    {
      component: WithTitle,
      file: "antd-popover/WithTitle.jsx",
      title: "With title",
      caption: "`title` over the content.",
      shows: { axis: "title", value: "set" },
    },
    {
      component: OwnLayout,
      file: "antd-popover/OwnLayout.jsx",
      title: "Own layout",
      caption:
        "`styles.container.padding` 0, so the content sets its own, as the app’s popovers do. Opened by a click, since it holds controls; focus moves to the first switch on open.",
      shows: { axis: "styles.container.padding", value: "0" },
    },
  ],

  adjustments: [
    {
      what: "Body padding",
      change:
        "`innerPadding` is `12px 16px`: `paddingSM` top and bottom, `padding` at the sides. antd pads it 12px on every side.",
      why: "Figma pads the popover body that way; antd’s `innerPadding` is fixed at 12.",
      source: "theme.js:116–119",
    },
    {
      what: "Surface (light)",
      change:
        "`colorBgElevated` is `#ffffff`, not Figma’s `#fafafa`. Dark keeps `#151516`.",
      why: "In light mode floating surfaces sit on white, outlined, rather than on Figma’s grey.",
      source: "theme.js:189–207",
    },
    {
      what: "Outline and shadow",
      change:
        "No drop-shadow filter (`dropShadowPopover` is `none`). The body takes a box-shadow from ConfigProvider’s `popover.styles.container`: a 1px outline (12% black light, 10% white dark), a tight contact shadow and a soft 12px one.",
      why: "antd shadows the whole popover with `filter: drop-shadow`, which only approximates a box-shadow. Every floating surface shares one outline and shadow; the outline is translucent, so it reads as an edge on whatever is behind.",
      source: "theme.js:155–179, 379–381, 398",
    },
    {
      what: "No arrow",
      change:
        "`arrow` is `false` by default, from ConfigProvider’s `popover`. antd’s default is `true`.",
      why: "Tooltips and popovers drop the arrow. Only Popconfirm keeps one, since it points at the action being confirmed.",
      source: "theme.js:376–378, 398",
    },
  ],

  variants: [
    {
      axis: "trigger",
      values: [
        {
          value: '"hover" (default)',
          job: "antd’s default: opens while the pointer is on the trigger or it has focus. No call site.",
        },
        {
          value: '"click"',
          job: "Every call site (4): the sidebar’s notifications (Sidebar.jsx:507), the coding page’s states and settings (CodingPage.jsx:954, 1119) and Color Picker’s swatches (ColorPicker.jsx:130). antd’s default is hover.",
        },
      ],
    },
    {
      axis: "title",
      values: [
        {
          value: "set",
          job: "A heading over the content, inside the body’s padding. antd’s prop; no call site.",
        },
      ],
    },
    {
      axis: "styles.container.padding",
      values: [
        {
          value: "0",
          job: "The content lays itself out: a list, a form. 3 of the 4 call sites; Color Picker keeps the padding.",
        },
      ],
    },
    {
      axis: "arrow",
      values: [
        {
          value: "false",
          job: "All 4 call sites pass it, though Prism’s default already gives it.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Closed",
      does: "Only its trigger shows. A click opens it.",
    },
    {
      name: "Open",
      does: "Its content can be read and used. A click outside closes it. Every call site controls it (`open`, `onOpenChange`).",
    },
  ],

  props: [
    {
      name: "arrow",
      type: "boolean | { pointAtCenter: boolean }",
      default: "false",
      description:
        "Prism’s default, from ConfigProvider’s `popover` (antd’s is `true`). Pass `arrow` to bring it back.",
    },
    {
      name: "styles.container",
      type: "CSSProperties",
      default: "{ boxShadow }",
      description:
        "Prism sets the body’s `boxShadow` here: the floating surfaces’ outline and shadow. Your own `styles.container` (the app’s `padding: 0`) merges with it.",
    },
  ],

  accessibility: [
    'antd gives the body `role="tooltip"` and points the trigger at it with `aria-describedby`, whatever the content is.',
    "Enter or a click on the trigger opens it; Escape closes it, and focus stays on the trigger. Measured: focus stays on the trigger when it opens, and the content sits at the end of the page, so Tab goes on past it. Move focus in on open (`afterOpenChange`), as Color Picker (ColorPicker.jsx:141) and the sidebar’s bell (Sidebar.jsx:520) do, and as the Own layout example does.",
    'A trigger that opens controls says so: `aria-haspopup="dialog"` and `aria-expanded`, as the coding page’s settings button does.',
    "Text passes AA in both modes: `#151515` on `#ffffff` (18.3:1), `#eeeeee` on `#151516` (15.7:1).",
    "axe, open, light and dark: no failures beyond the best-practice `region` rule, which flags the popover’s content, rendered at the end of the page outside its landmarks.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorBgElevated",
          kind: "component",
          component: "Popover",
          controls: "The popover’s background.",
          from: "colorBgContainer in light",
        },
        {
          name: "boxShadowSecondary",
          kind: "global",
          controls:
            "The outline and shadow, set on the body by ConfigProvider’s `popover`.",
        },
        {
          name: "dropShadowPopover",
          kind: "global",
          controls: "antd’s drop-shadow filter, turned off.",
        },
      ],
    },
    {
      group: "Size",
      items: [
        {
          name: "innerPadding",
          kind: "component",
          component: "Popover",
          controls: "The body’s padding.",
          from: "paddingSM, then padding",
        },
      ],
    },
  ],

  related: [
    {
      slug: "tooltip",
      when: "A label only, on hover or focus.",
    },
    {
      slug: "antd-popconfirm",
      when: "A yes-or-no question by a button. It keeps the arrow.",
    },
    {
      slug: "dropdown",
      when: "A list of actions or choices.",
    },
    {
      slug: "color-picker",
      when: "Prism’s colour swatches, in a Popover.",
    },
    {
      slug: "sidebar",
      when: "Its notifications open in a Popover from the bell.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, floatingConfigs)",
    "src/components/PrismProvider/PrismProvider.jsx:111–114 (ConfigProvider gets floatingConfigs)",
    "tokens/light.json, tokens/dark.json (Figma’s Popover values)",
    "src/stories/Popover.stories.jsx",
    "Call sites: Sidebar.jsx:507, CodingPage.jsx:954 and 1119, ColorPicker.jsx:130",
    "antd’s Popover API (https://ant.design/components/popover): `trigger`, `title`, `arrow`, `styles`",
  ],
  conflicts: [],
  guessed: [
    "“From colorBgContainer in light”: theme.js sets the light surface to `colorBgContainer` (`#ffffff`); dark keeps Figma’s exported `#151516`.",
  ],
  defects: [],
};

export default entry;
