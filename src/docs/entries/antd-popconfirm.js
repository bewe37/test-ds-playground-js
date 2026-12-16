import Default from "../examples/antd-popconfirm/Default";
import WithDescription from "../examples/antd-popconfirm/WithDescription";
import NamedButton from "../examples/antd-popconfirm/NamedButton";

const entry = {
  slug: "antd-popconfirm",
  name: "Popconfirm",
  description:
    "Asks the person to confirm a small action, beside the button that starts it, before it happens.",
  import: "import { Popconfirm } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-feedback-popconfirm--playground",
  antd: { url: "https://ant.design/components/popconfirm" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-popconfirm/Default.jsx",
      title: "Default",
      caption:
        "Press Delete: the question opens above it. The arrow stays and is outlined with the body. With no `okText`, the button says Confirm, not OK.",
    },
    {
      component: WithDescription,
      file: "antd-popconfirm/WithDescription.jsx",
      title: "With description",
      caption: "`description`: a line under the question.",
      shows: { axis: "description", value: "set" },
    },
    {
      component: NamedButton,
      file: "antd-popconfirm/NamedButton.jsx",
      title: "Named button",
      caption: "`okText` names the action: the button says Delete.",
      shows: { axis: "okText", value: "the action’s name" },
    },
  ],

  adjustments: [
    {
      what: "Outlined arrow",
      change:
        "The arrow stays, and its two outer edges get a 1px border in the floating outline colour (12% black light, 10% white dark). ConfigProvider’s `popconfirm` adds the `floating-arrow` class and the `--floating-outline` variable; floating.css draws the border.",
      why: "Its arrow points at the action being confirmed. Outlined, the arrow and the body read as one shape.",
      source: "theme.js:376–383, 399; floating.css:1–4, 13–18",
    },
    {
      what: "Outline and shadow",
      change:
        "No drop-shadow filter (`dropShadowPopover` is `none`). The body takes the floating surfaces’ box-shadow from ConfigProvider’s `popconfirm.styles.container`.",
      why: "antd’s drop-shadow only approximates a box-shadow. Every floating surface shares one outline and shadow.",
      source: "theme.js:155–179, 381, 399",
    },
    {
      what: "Button label",
      change:
        "With no `okText`, the button says “Confirm”, from Prism’s locale. antd’s says “OK”.",
      why: "No button is labelled in capitals: each says what it does, in sentence case.",
      source: "theme.js:367–373",
    },
    {
      what: "Padding and surface",
      change:
        "Popover draws it, so it takes Popover’s: `innerPadding` `12px 16px`, and `#ffffff` in light, not Figma’s `#fafafa`.",
      why: "Figma pads popovers 12px top and bottom, 16px at the sides; floating surfaces sit on white in light mode.",
      source: "theme.js:116–119, 189–207",
    },
  ],

  variants: [
    {
      axis: "description",
      values: [
        {
          value: "set",
          job: "A line under the `title`, for what happens next. antd’s prop; no call site.",
        },
      ],
    },
    {
      axis: "okText",
      values: [
        {
          value: "Confirm (default)",
          job: "From Prism’s locale; antd’s is OK.",
        },
        {
          value: "the action’s name",
          job: "The button says what it does: Delete, Remove. antd’s prop; no call site.",
        },
      ],
    },
  ],
  states: {
    notApplicable:
      "No call site in the app. antd’s Popconfirm is closed or open; see its docs.",
  },

  props: [
    {
      name: "okText",
      type: "ReactNode",
      default: "Confirm",
      description:
        "From Prism’s locale (antd’s is OK). Better still, name the action: “Remove”, “Delete”.",
    },
    {
      name: "arrow",
      type: "boolean | { pointAtCenter: boolean }",
      default: "true",
      description:
        "Kept, unlike Tooltip’s and Popover’s. Popconfirm passes its own to the Popover inside it, so the `popover` default doesn’t reach it.",
    },
    {
      name: "classNames.root",
      type: "string",
      default: "floating-arrow",
      description:
        "Prism’s, from ConfigProvider: floating.css outlines the arrow by it.",
    },
    {
      name: "styles.root",
      type: "CSSProperties",
      default: "{ '--floating-outline' }",
      description: "The arrow’s outline colour, read by floating.css.",
    },
    {
      name: "styles.container",
      type: "CSSProperties",
      default: "{ boxShadow }",
      description:
        "The floating surfaces’ outline and shadow. Your own `styles.container` merges with it.",
    },
  ],

  accessibility: [
    'Drawn by Popover: the body is `role="tooltip"`, the trigger points at it with `aria-describedby`, and its title and description are read as the trigger’s description.',
    "Measured: Enter on the trigger opens it and Escape closes it, but focus stays on the trigger and Tab goes on past Cancel and Confirm, which sit at the end of the page. [Dialog](/docs/dialog) moves focus into its dialog.",
    "Text passes AA in both modes: `#151515` on `#ffffff` (18.3:1), `#eeeeee` on `#151516` (15.7:1).",
    "axe, open, light and dark: no failures beyond the best-practice `region` rule (content at the end of the page, outside its landmarks).",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorBgElevated",
          kind: "component",
          component: "Popover",
          controls: "The background (Popover draws it).",
          from: "colorBgContainer in light",
        },
        {
          name: "boxShadowSecondary",
          kind: "global",
          controls:
            "The outline and shadow; ConfigProvider’s `popconfirm` sets the same value on the body.",
        },
        {
          name: "dropShadowPopover",
          kind: "global",
          controls: "antd’s drop-shadow filter, turned off.",
        },
        {
          name: "colorWarning",
          kind: "component",
          component: "Popconfirm",
          controls: "The question’s icon. Not adjusted.",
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
      slug: "dialog",
      when: "What the app uses to ask before something can’t be undone, like a delete: a centred dialog with the page blurred behind. Use it instead of Popconfirm for a destructive action.",
    },
    {
      slug: "antd-popover",
      when: "More than a question: details or controls. No arrow.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, locale, floatingConfigs)",
    "src/floating.css",
    "src/components/PrismProvider/PrismProvider.jsx:110–114 (ConfigProvider gets locale and floatingConfigs)",
    "tokens/light.json, tokens/dark.json (Figma’s Popconfirm and Popover values)",
    "src/stories/Popconfirm.stories.jsx",
    "node_modules/antd/es/popconfirm/index.js (passes its own arrow to Popover)",
    "Call sites counted across src/app, src/components and src/data: 0",
    "antd’s Popconfirm API (https://ant.design/components/popconfirm): `title`, `description`, `okText`",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
