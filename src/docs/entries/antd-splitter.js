import Default from "../examples/antd-splitter/Default";
import Vertical from "../examples/antd-splitter/Vertical";
import Collapsible from "../examples/antd-splitter/Collapsible";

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
      component: Default,
      file: "antd-splitter/Default.jsx",
      title: "Default",
      caption:
        "Two panes side by side. Drag the bar to give one more room; hovered or dragged, it takes the selected fill.",
    },
    {
      component: Vertical,
      file: "antd-splitter/Vertical.jsx",
      title: "Vertical",
      caption:
        '`orientation="vertical"`: the panes stack, and the bar drags up and down.',
      shows: { axis: "orientation", value: "vertical" },
    },
    {
      component: Collapsible,
      file: "antd-splitter/Collapsible.jsx",
      title: "Collapsible",
      caption:
        "A `Splitter.Panel` with `collapsible`: an arrow on the bar folds the pane away, and another brings it back.",
      shows: { axis: "Panel collapsible", value: "true" },
    },
  ],

  adjustments: [
    {
      what: "Dragged bar",
      change:
        "`controlItemBgActiveHover`, the bar’s fill while it’s dragged (and the collapse button’s when pressed), is the selected fill: `#f4f4f4` light, `#29292e` dark. Figma’s export gives antd’s blue (`#bae0ff`, `#112545`).",
      why: "The blue is antd’s default, left in Figma for hover and range states; Prism has no blue.",
      source: "theme.js:125–130",
    },
    {
      what: "Hovered bar (dark)",
      change:
        "`controlItemBgActive`, the bar’s fill on hover, is `#29292e`, down from Figma’s `#303036`.",
      why: "Dark’s selected fill: `#303036` read too light, near a hover.",
      source: "theme.js:329–337",
    },
  ],

  variants: [
    {
      axis: "orientation",
      values: [
        {
          value: "horizontal (default)",
          job: "Panes side by side; the bar drags left and right.",
        },
        {
          value: "vertical",
          job: "Panes stacked; the bar drags up and down.",
        },
      ],
    },
    {
      axis: "Panel collapsible",
      values: [
        {
          value: "true",
          job: "An arrow on the bar folds the pane away to nothing, and back.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Resting",
      does: "The bar is a faint line, `controlItemBgHover`; a grip marks where to grab it.",
    },
    {
      name: "Hovered",
      does: "The bar takes `controlItemBgActive`, the selected fill, and the pointer shows it can be dragged.",
    },
    {
      name: "Dragged",
      does: "The panes follow the pointer, between each pane’s `min` and `max`; the bar keeps the selected fill (see Prism adjustments).",
    },
    {
      name: "Collapsed",
      does: "With `collapsible`, the pane is folded away; the arrow on the bar brings it back.",
    },
  ],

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
      slug: "app-shell",
      when: "The app’s page frame. Its aside (a code set’s list) is a fixed column, not a Splitter.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, toneDownSelected)",
    "tokens/light.json, tokens/dark.json (Figma’s Splitter values)",
    "node_modules/antd/es/splitter/style/index.js (which token each bar state reads)",
    "src/stories/Splitter.stories.jsx (AllVariants: vertical, collapsible)",
    "node_modules/antd/es/splitter/interface.d.ts (antd 6.6.8’s props: orientation, Panel collapsible). Variants and states are antd’s own: the app has no call site",
    "Call sites counted across src/app, src/components and src/data (none)",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
