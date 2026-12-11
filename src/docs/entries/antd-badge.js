import Counts from "../examples/antd-badge/Counts";

const entry = {
  slug: "antd-badge",
  name: "Badge",
  description:
    "Flags that something needs attention, or how many new things there are, on the control that opens them.",
  import: "import { Badge } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-display-badge--playground",
  antd: { url: "https://ant.design/components/badge" },
  hide: ["usage"],

  examples: [
    {
      component: Counts,
      file: "antd-badge/Counts.jsx",
      title: "Counts, a dot and a ribbon",
      caption:
        "A count on a button, one past `overflowCount` (99+), a dot, and a ribbon on a card. The count’s words are light on the red in both modes. In dark mode the ribbon’s word doesn’t show (see Defects).",
    },
  ],

  adjustments: [
    {
      what: "Words on a count or ribbon",
      change:
        "`colorTextLightSolid` is `colorWhite`: `#ffffff` light, `#eeeeee` dark. Figma’s export gives dark mode `#101012`.",
      why: "Figma sets it to the on-primary colour, which is dark in dark mode, where the primary is light. Counts and ribbons sit on status colours (red, green), where dark text doesn’t read.",
      source: "theme.js:97–98",
    },
  ],

  variants: {
    notApplicable:
      "The app doesn’t use Badge (no call sites in src/app, src/components or src/data). See the antd docs (linked above).",
  },

  states: {
    notApplicable:
      "No call sites, so no states in use; see the antd docs (linked above).",
  },

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Badge.",
  },

  accessibility: [
    "The count is a `sup` after the control, not part of it: a screen reader reads the button, then “3” on its own. Put the count in the control’s name (“Notifications, 3 unread”), as the Sidebar’s bell does.",
    "A dot has no text at all: say what it means in the control’s name (“Playlists, updated”).",
    "Counts measured on this page: `#ffffff` on `#cf1322` in light (5.6:1), `#eeeeee` on `#d32029` in dark (4.5:1, just passing AA for its 12px words).",
    "A ribbon with no `color` fails in dark mode (1:1; see Defects). axe lists it as needing review, not as a failure.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorTextLightSolid",
          kind: "component",
          component: "Badge",
          controls: "Words on a count and on a ribbon.",
          from: "colorWhite",
        },
        {
          name: "colorError",
          kind: "component",
          component: "Badge",
          controls: "A count’s and a dot’s fill.",
        },
        {
          name: "colorPrimary",
          kind: "component",
          component: "Badge",
          controls: "A ribbon’s fill, when it has no `color`.",
        },
        {
          name: "colorBorderBg",
          kind: "component",
          component: "Badge",
          controls: "The ring around a count, against what it sits on.",
        },
      ],
    },
    {
      group: "Size",
      items: [
        {
          name: "indicatorHeight",
          kind: "component",
          component: "Badge",
          controls: "A count’s height.",
        },
        {
          name: "dotSize",
          kind: "component",
          component: "Badge",
          controls: "A dot’s size.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "sidebar",
      when: "The bell’s unread mark is the Sidebar’s own dot, with the count in the bell’s name (“Notifications, 3 unread”), not a Badge.",
    },
    {
      slug: "tag",
      when: "A status or kind beside a name, in words.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes)",
    "tokens/light.json, tokens/dark.json (Figma’s Badge values)",
    "node_modules/antd/es/badge/style (which tokens the count and ribbon read)",
    "src/stories/Badge.stories.jsx",
    "Call sites counted across src/app, src/components and src/data (none)",
  ],
  conflicts: [
    "Dark’s `colorBorderBg`, the ring around a count, stays Figma’s `#181819`, the old container colour, while containers are `#161617`: the copy has its own name, so the dark container change (theme.js:223–233) misses it.",
  ],
  guessed: [],
  defects: [
    "A ribbon with no `color` can’t be read in dark mode: its fill is Badge’s `colorPrimary`, `#eeeeee`, and its words `colorTextLightSolid`, now also `#eeeeee` (1:1, measured on this page). The fix that made counts readable (theme.js:97–98) caused it: Figma’s `#101012` read on the light ribbon. The app has no ribbons. Smallest fix: in theme.js, give dark’s Badge a `colorPrimary` the light words read on, such as `controlItemBgActive` (`#29292e`, 12.5:1); or pass `color` to every Ribbon.",
  ],
};

export default entry;
