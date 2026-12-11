import ClipsAndPlayer from "../examples/antd-splitter/ClipsAndPlayer";

const entry = {
  slug: "antd-splitter",
  name: "Splitter",
  description:
    "Divides a space into panes that someone resizes by dragging the bar between them.",
  import: "import { Splitter } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-layout-splitter--playground",
  antd: { url: "https://ant.design/components/splitter" },
  hide: ["usage"],

  examples: [
    {
      component: ClipsAndPlayer,
      file: "antd-splitter/ClipsAndPlayer.jsx",
      title: "Clips beside the player",
      caption:
        "Drag the bar to give the list or the player more room, between 25% and 60% for the list. Hovered or dragged, the bar takes the selected fill.",
    },
  ],

  adjustments: [
    {
      what: "Dragged bar",
      change:
        "`controlItemBgActiveHover`, the bar’s fill while it’s dragged (and the collapse button’s when pressed), is the selected fill: `#f4f4f4` light, `#29292e` dark. Figma’s export gives antd’s blue (`#bae0ff`, `#112545`).",
      why: "The blue is antd’s default, left in Figma for hover and range states; Prism has no blue.",
      source: "theme.js:109–114",
    },
    {
      what: "Hovered bar (dark)",
      change:
        "`controlItemBgActive`, the bar’s fill on hover, is `#29292e`, down from Figma’s `#303036`.",
      why: "Dark’s selected fill: `#303036` read too light, near a hover.",
      source: "theme.js:303–311",
    },
  ],

  variants: {
    notApplicable:
      "The app doesn’t use Splitter yet (no call sites in src/app, src/components or src/data). See the antd docs (linked above).",
  },

  states: {
    notApplicable:
      "No call sites, so no states in use. antd’s bar has a resting, hovered and dragged fill (see Prism adjustments); see the antd docs (linked above).",
  },

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Splitter.",
  },

  accessibility: [
    'The bar is a `div` with `role="separator"`, `aria-orientation` and `aria-valuenow`, `aria-valuemin` and `aria-valuemax` (the first pane’s share, in percent).',
    "It isn’t focusable (no `tabindex`; Tab passes it on this page), so the panes can only be resized with a pointer. Give keyboard users another way to the same layout if it matters.",
    "Its fills carry no text; the bar at rest is 4% black (light) or 8% white (dark), as Figma has it.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "controlItemBgHover",
          kind: "component",
          component: "Splitter",
          controls: "The bar at rest.",
        },
        {
          name: "controlItemBgActive",
          kind: "component",
          component: "Splitter",
          controls: "The bar, hovered.",
        },
        {
          name: "controlItemBgActiveHover",
          kind: "component",
          component: "Splitter",
          controls: "The bar, dragged.",
          from: "controlItemBgActive",
        },
        {
          name: "colorFill",
          kind: "component",
          component: "Splitter",
          controls: "The grip on the bar.",
        },
      ],
    },
    {
      group: "Size",
      items: [
        {
          name: "splitBarSize",
          kind: "component",
          component: "Splitter",
          controls: "The bar’s visible width.",
        },
        {
          name: "splitTriggerSize",
          kind: "component",
          component: "Splitter",
          controls: "The width that can be grabbed.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-layout",
      when: "A fixed frame: the navigation beside the content, not resized by dragging.",
    },
    {
      slug: "app-shell",
      when: "The app’s page frame. Its aside (a code set’s list) is a fixed column, not a Splitter.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, toneDownSelected)",
    "tokens/light.json, tokens/dark.json (Figma’s Splitter values)",
    "node_modules/antd/es/splitter/style/index.js (which token each bar state reads)",
    "src/stories/Splitter.stories.jsx",
    "Call sites counted across src/app, src/components and src/data (none)",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
