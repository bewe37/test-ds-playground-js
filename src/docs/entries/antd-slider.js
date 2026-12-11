import Padding from "../examples/antd-slider/Padding";

const entry = {
  slug: "antd-slider",
  name: "Slider",
  description:
    "Picks a number, or a range, on a scale by dragging, where the rough position matters more than the exact figure.",
  import: "import { Slider } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-slider--playground",
  antd: { url: "https://ant.design/components/slider" },
  hide: ["usage"],

  examples: [
    {
      component: Padding,
      file: "antd-slider/Padding.jsx",
      title: "A value and a range",
      caption:
        "A clip’s lead-in, and the minutes of a match to search. Hover one: the filled part of the track steps to grey, not antd’s blue. Drag a handle to see its value.",
    },
  ],

  adjustments: [
    {
      what: "Track on hover",
      change:
        "`trackHoverBg` is `colorTextQuaternary`: `#a8a8a8` light, `#656565` dark. Figma’s export gives `#69b1ff` and `#15417e`.",
      why: "Those are antd’s default blues, left in Figma for hover states. The theme uses neutral equivalents.",
      source: "theme.js:109, 128",
    },
    {
      what: "Value tooltip (shared)",
      change:
        "The value shows in antd’s Tooltip, so it takes Tooltip’s adjustments: no arrow, the floating surfaces’ surface (`colorBgElevated`) and outline, `borderRadiusLG` (8px), body text colour, and no pointer events.",
      why: "Tooltips match the other floating surfaces; a tooltip is a label, not content.",
      source: "theme.js:71–73, 186–188, 371; floating.css:58–64",
    },
  ],

  variants: {
    notApplicable:
      "The app doesn’t use Slider (0 call sites). See the antd docs (linked above).",
  },
  states: {
    notApplicable:
      "The app doesn’t use Slider (0 call sites). See the antd docs (linked above).",
  },

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Slider.",
  },

  accessibility: [
    'Each handle is a `role="slider"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, in the tab order. Arrow keys move it a step; Home and End go to the ends.',
    "A handle’s name comes from `ariaLabelledByForHandle` or `ariaLabelForHandle` (one per handle in a range), and `ariaValueTextFormatterForHandle` says the value in words (“3 seconds”), as in the example.",
    "A focused or hovered handle has a 2.5px ring in the primary colour, so focus shows. Its 6px halo is antd’s blue, 20% (see Defects).",
    "axe finds no violations on this page in either mode.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "trackHoverBg",
          kind: "component",
          component: "Slider",
          controls: "The filled part of the track, on hover.",
          from: "colorTextQuaternary",
        },
        {
          name: "trackBg",
          kind: "component",
          component: "Slider",
          controls: "The filled part of the track.",
        },
        {
          name: "railBg",
          kind: "component",
          component: "Slider",
          controls: "The rest of the track.",
        },
        {
          name: "handleColor",
          kind: "component",
          component: "Slider",
          controls: "The handle’s ring at rest.",
        },
        {
          name: "colorPrimaryBorderHover",
          kind: "component",
          component: "Slider",
          controls: "The handle’s ring while the slider is hovered.",
        },
        {
          name: "handleActiveOutlineColor",
          kind: "component",
          component: "Slider",
          controls: "The halo round a focused or hovered handle.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-tooltip",
      when: "The value tooltip over a dragged handle is antd’s Tooltip.",
    },
    {
      slug: "input-field",
      when: "The exact figure matters, or the scale has no sensible ends.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, floatingConfigs)",
    "src/floating.css",
    "tokens/light.json, tokens/dark.json (Figma’s Slider values)",
    "src/stories/Slider.stories.jsx",
    "node_modules/antd/es/slider/style/index.js (which token paints which part on hover and focus); es/slider/SliderTooltip.js (uses antd’s Tooltip)",
    "Call sites counted across src/app, src/components and src/data: 0",
    "Computed styles on this page in both modes, on hover and focus; axe-core on this page in both modes",
  ],
  conflicts: [],
  guessed: [],
  defects: [
    "Two of antd’s blues are left on the handle (measured): while the slider is hovered its ring is `colorPrimaryBorderHover` (`#69b1ff` light, `#15417e` dark, Slider’s own copy from Figma), and a hovered or focused handle has a 6px `handleActiveOutlineColor` halo of `rgba(22, 119, 255, 0.2)`. theme.js:128 greys the track but not these. Smallest fix: beside it, set Slider’s `colorPrimaryBorderHover` to `colorTextQuaternary` (as the track) and `handleActiveOutlineColor` to `controlOutline`.",
  ],
};

export default entry;
