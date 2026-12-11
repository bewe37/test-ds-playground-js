import RemoveClip from "../examples/antd-popconfirm/RemoveClip";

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
      component: RemoveClip,
      file: "antd-popconfirm/RemoveClip.jsx",
      title: "Remove a clip",
      caption:
        "Click Remove from playlist. The arrow stays and is outlined with the body. With no `okText`, the button says Confirm, not OK.",
    },
  ],

  adjustments: [
    {
      what: "Outlined arrow",
      change:
        "The arrow stays, and its two outer edges get a 1px border in the floating outline colour (12% black light, 10% white dark). ConfigProvider’s `popconfirm` adds the `floating-arrow` class and the `--floating-outline` variable; floating.css draws the border.",
      why: "Its arrow points at the action being confirmed. Outlined, the arrow and the body read as one shape.",
      source: "theme.js:350–357, 373; floating.css:1–4, 13–18",
    },
    {
      what: "Outline and shadow",
      change:
        "No drop-shadow filter (`dropShadowPopover` is `none`). The body takes the floating surfaces’ box-shadow from ConfigProvider’s `popconfirm.styles.container`.",
      why: "antd’s drop-shadow only approximates a box-shadow. Every floating surface shares one outline and shadow.",
      source: "theme.js:131–155, 355, 373",
    },
    {
      what: "Button label",
      change:
        "With no `okText`, the button says “Confirm”, from Prism’s locale. antd’s says “OK”.",
      why: "No button is labelled in capitals: each says what it does, in sentence case.",
      source: "theme.js:341–347",
    },
    {
      what: "Padding and surface",
      change:
        "Popover draws it, so it takes Popover’s: `innerPadding` `12px 16px`, and `#ffffff` in light, not Figma’s `#fafafa`.",
      why: "Figma pads popovers 12px top and bottom, 16px at the sides; floating surfaces sit on white in light mode.",
      source: "theme.js:100–103, 163–181",
    },
  ],

  variants: {
    notApplicable:
      "The app uses no Popconfirm: it asks before a destructive action with [Confirm Dialog](/docs/confirm-dialog) (15 call sites). See antd’s docs (linked above) for `placement`, `icon` and the rest.",
  },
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
    "Measured: Enter on the trigger opens it and Escape closes it, but focus stays on the trigger and Tab goes on past Cancel and Confirm, which sit at the end of the page. [Confirm Dialog](/docs/confirm-dialog) moves focus into its dialog.",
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
      slug: "confirm-dialog",
      when: "What the app uses to ask before something can’t be undone, like a delete: a centred dialog with the page blurred behind. Use it instead of Popconfirm for a destructive action.",
    },
    {
      slug: "antd-popover",
      when: "More than a question: details or controls. No arrow.",
    },
    {
      slug: "antd-modal",
      when: "A question that needs a field or more words than fit by a button.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, locale, floatingConfigs)",
    "src/floating.css",
    "src/app/providers.jsx:143 (ConfigProvider gets locale and floatingConfigs)",
    "tokens/light.json, tokens/dark.json (Figma’s Popconfirm and Popover values)",
    "src/stories/Popconfirm.stories.jsx",
    "node_modules/antd/es/popconfirm/index.js (passes its own arrow to Popover)",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
