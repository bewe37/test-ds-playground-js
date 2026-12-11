import ExportDone from "../examples/antd-notification/ExportDone";

const entry = {
  slug: "antd-notification",
  name: "Notification",
  description:
    "Tells the person that something finished or failed away from what they’re doing, in a card in the corner of the screen that goes by itself.",
  import: "import { notification } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-feedback-notification--playground",
  antd: { url: "https://ant.design/components/notification" },
  hide: ["usage"],

  examples: [
    {
      component: ExportDone,
      file: "antd-notification/ExportDone.jsx",
      title: "Export finished",
      caption:
        "Press a button; the card shows top right. Called through `notification.useNotification()`, with its holder rendered once, so it takes Prism’s theme.",
    },
  ],

  adjustments: [
    {
      what: "Outline and shadow",
      change:
        "`boxShadow` is a 1px outline (12% black light, 10% white dark), a tight contact shadow and a soft 12px one.",
      why: "Every floating surface shares one outline and shadow, lighter than antd’s three layers. Notification reads a shadow token that non-floating components share, so it’s set on Notification itself.",
      source: "theme.js:131–147, 159–160",
    },
    {
      what: "Surface (light)",
      change:
        "`colorBgElevated` is `#ffffff`, not Figma’s `#fafafa`. Dark keeps `#151516`.",
      why: "In light mode floating surfaces sit on white, outlined, rather than on Figma’s grey.",
      source: "theme.js:163–181",
    },
  ],

  variants: {
    notApplicable:
      "The app shows no antd notification: 0 call sites. The sidebar’s notifications are a list in a popover from its bell ([Sidebar](/docs/sidebar)), not this. See antd’s docs (linked above) for `type`, `placement` and the rest.",
  },
  states: {
    notApplicable:
      "No call site in the app. antd’s notification shows, then closes after 4.5 seconds or on its close button; see its docs.",
  },

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no defaults for Notification. Call it through `notification.useNotification()` and render the holder once, as the app does Message: antd’s static `notification.success()` renders outside the ConfigProvider, so it misses Prism’s theme.",
  },

  accessibility: [
    'Each notification is `role="alert"`, so a screen reader reads it as it appears, without moving focus.',
    "Its close button is named “Close”. It goes after 4.5 seconds unless the pointer is on it; put nothing in it that the person must act on.",
    "Text passes AA in both modes: `#151515` on `#ffffff` (18.3:1), `#eeeeee` on `#151516` (15.7:1).",
    "axe, open, light and dark: no failures.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorBgElevated",
          kind: "component",
          component: "Notification",
          controls: "The card’s background.",
          from: "colorBgContainer in light",
        },
        {
          name: "boxShadow",
          kind: "component",
          component: "Notification",
          controls: "The card’s outline and shadow.",
          from: "the floating surfaces’ shadow",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-message",
      when: "A short line that what they just did worked. The app’s toasts.",
    },
    {
      slug: "sidebar",
      when: "The app’s list of notifications, from the bell, which stay until read.",
    },
  ],

  sources: [
    "src/theme.js (applyFloatingSurfaces)",
    "tokens/light.json, tokens/dark.json (Figma’s Notification values)",
    "src/stories/Notification.stories.jsx, src/stories/App.stories.jsx",
    "src/components/Sidebar/Sidebar.jsx:383–425 (the bell’s popover)",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [],
  guessed: [
    "That the static `notification.success()` misses Prism’s theme follows antd’s docs (static methods can’t read React context) and the app never calling `ConfigProvider.config()`; it wasn’t measured here.",
  ],
  defects: [],
};

export default entry;
