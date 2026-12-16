import Default from "../examples/antd-badge/Default";
import Overflow from "../examples/antd-badge/Overflow";
import Dot from "../examples/antd-badge/Dot";
import Colour from "../examples/antd-badge/Colour";
import Ribbon from "../examples/antd-badge/Ribbon";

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
      component: Default,
      file: "antd-badge/Default.jsx",
      title: "Default",
      caption:
        "`count` on the button that opens what’s new. Its words are light on the red in both modes.",
    },
    {
      component: Overflow,
      file: "antd-badge/Overflow.jsx",
      title: "Overflow",
      caption: "Past `overflowCount` (99 by default) the count reads 99+.",
      shows: { axis: "count", value: "over overflowCount" },
    },
    {
      component: Dot,
      file: "antd-badge/Dot.jsx",
      title: "Dot",
      caption: "`dot`: something’s new, without a number.",
      shows: { axis: "dot", value: "true" },
    },
    {
      component: Colour,
      file: "antd-badge/Colour.jsx",
      title: "Colour",
      caption:
        "`color`: a neutral dot in `colorText`, as the Datasets table marks a filter that’s on.",
      shows: { axis: "color", value: "a colour" },
    },
    {
      component: Ribbon,
      file: "antd-badge/Ribbon.jsx",
      title: "Ribbon",
      caption:
        "`Badge.Ribbon`: a word across a card’s corner. In dark mode its fill is a dark grey, not the primary (see Prism adjustments).",
      shows: { axis: "Badge.Ribbon", value: "text" },
    },
  ],

  adjustments: [
    {
      what: "Words on a count or ribbon",
      change:
        "`colorTextLightSolid` is `colorWhite`: `#ffffff` light, `#eeeeee` dark. Figma’s export gives dark mode `#101012`.",
      why: "Figma sets it to the on-primary colour, which is dark in dark mode, where the primary is light. Counts and ribbons sit on status colours (red, green), where dark text doesn’t read.",
      source: "theme.js:109–110",
    },
    {
      what: "Ribbon fill (dark)",
      change:
        "A ribbon with no `color` is filled with `colorPrimaryBg`, `#303036`, not `colorPrimary`; its words stay `#eeeeee` (11.3:1, measured). Light keeps the primary, `#151515` under `#ffffff` (18.3:1).",
      why: "Badge’s words are light in both modes for its counts, which sit on red, and the ribbon shares them: on dark’s `#eeeeee` primary they read 1:1. antd has no ribbon text token, but the ribbon is the only part of Badge that reads its `colorPrimary`, so dark’s is set to a fill the light words read on. Counts are untouched.",
      source: "theme.js:111–114",
    },
  ],

  variants: [
    {
      axis: "count",
      values: [
        {
          value: "a number",
          job: "How many new things there are, in red. Hidden at 0 unless `showZero`.",
        },
        {
          value: "over overflowCount",
          job: "Reads `overflowCount` and a plus: 99+ by default.",
        },
      ],
    },
    {
      axis: "dot",
      values: [
        {
          value: "true",
          job: "Something needs attention, with no number. The app’s one Badge: the Datasets table’s type filter, while a type is picked (DatasetsTable.jsx:96).",
        },
      ],
    },
    {
      axis: "color",
      values: [
        {
          value: "a colour",
          job: "Replaces the red. The Datasets table passes `token.colorText`, so its filter dot is neutral (DatasetsTable.jsx:96).",
        },
      ],
    },
    {
      axis: "Badge.Ribbon",
      values: [
        {
          value: "text",
          job: "A word across a card’s corner, in `colorPrimary` (in dark, `colorPrimaryBg`; see Prism adjustments) unless it has a `color`. No call site.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Shown",
      does: "The count or dot sits on the control’s top right corner.",
    },
    {
      name: "Hidden",
      does: "`count` of 0 (without `showZero`) or `dot={false}`: nothing shows. The Datasets table’s dot hides when no type is picked.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Badge.",
  },

  accessibility: [
    "The count is a `sup` after the control, not part of it: a screen reader reads the button, then “3” on its own. Put the count in the control’s name (“Notifications, 3 unread”), as the Sidebar’s bell does.",
    "A dot has no text at all: say what it means in the control’s name (“Playlists, updated”).",
    "Counts measured on this page: `#ffffff` on `#cf1322` in light (5.6:1), `#eeeeee` on `#d32029` in dark (4.5:1, just passing AA for its 12px words).",
    "Ribbons with no `color`, measured: `#ffffff` on `#151515` in light (18.3:1), `#eeeeee` on `#303036` in dark (11.3:1).",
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
          from: "colorPrimaryBg in dark",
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
    "Call sites counted across src/app, src/components and src/data: 1 (src/data/DatasetsTable.jsx:96, `dot` and `color`)",
    "antd’s Badge API (https://ant.design/components/badge): `count`, `overflowCount`, `showZero`, `dot`, `color`, `Badge.Ribbon`",
  ],
  conflicts: [
    "Dark’s `colorBorderBg`, the ring around a count, stays Figma’s `#181819`, the old container colour, while containers are `#161617`: the copy has its own name, so the dark container change (theme.js:249–259) misses it.",
  ],
  guessed: [],
  defects: [],
};

export default entry;
