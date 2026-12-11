import PlaylistTour from "../examples/antd-tour/PlaylistTour";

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
      component: PlaylistTour,
      file: "antd-tour/PlaylistTour.jsx",
      title: "A playlist’s header",
      caption:
        "Click Show me around. Each step’s card is the elevated surface, outlined like every floating surface, and its arrow is traced by the same 1px outline.",
    },
  ],

  adjustments: [
    {
      what: "Outline and shadow",
      change:
        "`boxShadowTertiary` is a 1px outline (12% black light, 10% white dark), a tight contact shadow and a soft 12px one.",
      why: "Every floating surface shares one outline and shadow, lighter than antd’s three layers. Tour reads a shadow token that non-floating components share, so it’s set on Tour itself.",
      source: "theme.js:131–147, 161",
    },
    {
      what: "Outlined arrow",
      change:
        "`boxShadowPopoverArrow` is a 1px ring in the outline colour, so it traces the arrow’s two edges.",
      why: "antd draws the arrow on a rotated square with the inner half clipped; a ring on the square outlines the arrow to match the card.",
      source: "theme.js:156–158",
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
      "The app has no Tour: 0 call sites. See antd’s docs (linked above) for `type`, `placement` and the rest.",
  },
  states: {
    notApplicable:
      "No call site in the app. antd’s Tour is closed, or open at a step; see its docs.",
  },
  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no defaults for Tour.",
  },

  accessibility: [
    "Measured: the step’s card has no dialog role, and focus stays on the button that started the tour; Tab goes on past the card’s Next and Close, which sit at the end of the page. Escape closes it.",
    "Its close button is named “Close”; Previous and Next are buttons with words.",
    "Text passes AA in both modes: `#151515` on `#ffffff` (18.3:1), `#eeeeee` on `#151516` (15.7:1).",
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
    "src/theme.js (applyFloatingSurfaces)",
    "tokens/light.json, tokens/dark.json (Figma’s Tour values)",
    "src/stories/Tour.stories.jsx",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
