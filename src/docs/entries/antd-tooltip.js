import Toolbar from "../examples/antd-tooltip/Toolbar";
import LongLabel from "../examples/antd-tooltip/LongLabel";

const entry = {
  slug: "antd-tooltip",
  name: "Tooltip",
  description:
    "Names what an element does, in a short label that shows while the pointer rests on it.",
  import: "import { Tooltip } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-display-tooltip--playground",
  antd: { url: "https://ant.design/components/tooltip" },
  hide: ["usage"],

  examples: [
    {
      component: Toolbar,
      file: "antd-tooltip/Toolbar.jsx",
      title: "On a toolbar",
      caption:
        "Hover a button. The tooltip is the elevated surface with body text, outlined like every floating surface, with no arrow. The app uses Prism’s [Tooltip](/docs/tooltip) here, which looks the same.",
    },
    {
      component: LongLabel,
      file: "antd-tooltip/LongLabel.jsx",
      title: "A long label",
      caption:
        "Past 250px the label wraps. The tooltip takes no pointer events, so it never sits between the pointer and what’s under it.",
    },
  ],

  adjustments: [
    {
      what: "Text colour",
      change:
        "`colorTextLightSolid` is `colorText`: `#151515` light, `#eeeeee` dark. Figma’s export gives white (light) and `#101012` (dark).",
      why: "Figma pairs white text with light’s pale background and near-black text with dark’s dark one, so neither reads. Body text reads on both.",
      source: "theme.js:71–73",
    },
    {
      what: "Background and corners",
      change:
        "`colorBgSpotlight` is `colorBgElevated`: `#ffffff` light, `#151516` dark, not Figma’s `#f4f4f4` and `#27272a`. `borderRadius` is `borderRadiusLG`, 8, not Figma’s 6.",
      why: "Tooltips match the other floating surfaces: Figma gave them a background and a smaller radius of their own.",
      source: "theme.js:163–167, 186–188",
    },
    {
      what: "Outline and shadow",
      change:
        "No drop-shadow filter (`dropShadowPopover` is `none`). The body takes a box-shadow from ConfigProvider’s `tooltip.styles.container`: a 1px outline (12% black light, 10% white dark), a tight contact shadow and a soft 12px one.",
      why: "antd shadows the whole tooltip with `filter: drop-shadow`, which only approximates a box-shadow. Every floating surface shares one outline and shadow, lighter than antd’s three layers. The outline is translucent, so it reads as an edge on whatever is behind.",
      source: "theme.js:131–155, 353–355, 371",
    },
    {
      what: "No arrow",
      change:
        "`arrow` is `false` by default, from ConfigProvider’s `tooltip`. antd’s default is `true`.",
      why: "Tooltips and popovers drop the arrow. Only Popconfirm keeps one, since it points at the action being confirmed.",
      source: "theme.js:350–352, 371",
    },
    {
      what: "Never in the pointer’s way",
      change:
        "`.ant-tooltip` has `pointer-events: none` and `user-select: none`, app-wide.",
      why: "A tooltip is a label, not content: a drag across a toolbar shouldn’t pick up its text, and it shouldn’t catch the pointer.",
      source: "floating.css:58–64",
    },
  ],

  variants: {
    notApplicable:
      "The app uses none of antd’s: all 74 `<Tooltip` call sites in src/app, src/components and src/data import Prism’s [Tooltip](/docs/tooltip). See antd’s docs (linked above) for `placement`, `color` and the rest.",
  },
  states: {
    notApplicable:
      "No call site in the app. antd’s Tooltip is hidden or showing; see its docs.",
  },

  props: [
    {
      name: "arrow",
      type: "boolean | { pointAtCenter: boolean }",
      default: "false",
      description:
        "Prism’s default, from ConfigProvider’s `tooltip` (antd’s is `true`). Pass `arrow` to bring it back.",
    },
    {
      name: "styles.container",
      type: "CSSProperties",
      default: "{ boxShadow }",
      description:
        "Prism sets the body’s `boxShadow` here: the floating surfaces’ outline and shadow. Your own `styles.container` merges with it.",
    },
  ],

  accessibility: [
    'The label is a `role="tooltip"` element; while it shows, the element it’s on points at it with `aria-describedby`, so the label is read as its description. Its name still needs its own `aria-label` or words.',
    "Shows on hover only: measured on this page, keyboard focus doesn’t show it (antd’s `trigger` is `hover`). Escape hides it. Prism’s [Tooltip](/docs/tooltip) shows on keyboard focus too.",
    "Text against the tooltip passes AA in both modes: `#151515` on `#ffffff` (18.3:1) and `#eeeeee` on `#151516` (15.7:1). Figma’s own pair, `#101012` on `#27272a`, was 1.3:1 (see Prism adjustments).",
    "axe, with the tooltip open, light and dark: no failures; only the best-practice `region` rule on the docs page.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorBgSpotlight",
          kind: "component",
          component: "Tooltip",
          controls: "The tooltip’s background.",
          from: "colorBgElevated",
        },
        {
          name: "colorTextLightSolid",
          kind: "component",
          component: "Tooltip",
          controls: "The label.",
          from: "colorText",
        },
        {
          name: "boxShadowSecondary",
          kind: "global",
          controls:
            "The outline and shadow, set on the body by ConfigProvider’s `tooltip`.",
        },
        {
          name: "dropShadowPopover",
          kind: "global",
          controls: "antd’s drop-shadow filter, turned off.",
        },
      ],
    },
    {
      group: "Shape",
      items: [
        {
          name: "borderRadius",
          kind: "component",
          component: "Tooltip",
          controls: "The corners.",
          from: "borderRadiusLG",
        },
      ],
    },
  ],

  related: [
    {
      slug: "tooltip",
      when: "Every tooltip in the app. One tooltip shared by the page, which slides between elements and shows on keyboard focus. Use it instead of this one; it’s used the same way.",
    },
    {
      slug: "antd-popover",
      when: "More than a label: a title, details, or controls to click.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, floatingConfigs)",
    "src/floating.css",
    "src/app/providers.jsx:143 (ConfigProvider gets floatingConfigs)",
    "tokens/light.json, tokens/dark.json (Figma’s Tooltip values)",
    "src/stories/Tooltip.stories.jsx",
    "src/components/Tooltip/TooltipLayer.jsx",
    "node_modules/antd/es/tooltip/index.js",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [
    "Prism’s [Tooltip](/docs/tooltip) rounds its corners with the global `borderRadius`, 6 (TooltipLayer.jsx:87); antd’s takes the Tooltip component’s, set to `borderRadiusLG`, 8 (theme.js:188). Both read the adjusted `colorBgSpotlight`, so only the corners differ.",
  ],
  guessed: [],
  defects: [],
};

export default entry;
