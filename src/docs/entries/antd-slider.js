import Default from "../examples/antd-slider/Default";
import Range from "../examples/antd-slider/Range";
import Dots from "../examples/antd-slider/Dots";
import Marks from "../examples/antd-slider/Marks";
import Vertical from "../examples/antd-slider/Vertical";
import Disabled from "../examples/antd-slider/Disabled";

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
      component: Default,
      file: "antd-slider/Default.jsx",
      title: "Default",
      caption:
        "One handle on a 0–100 scale. Hover it: the filled part of the track and the handle’s ring step to grey, not antd’s blue. Drag the handle to see its value.",
    },
    {
      component: Range,
      file: "antd-slider/Range.jsx",
      title: "Range",
      caption: "`range`: two handles pick a span, each with its own name.",
      shows: { axis: "range", value: "true" },
    },
    {
      component: Dots,
      file: "antd-slider/Dots.jsx",
      title: "Dots",
      caption:
        "`dots` with a `step`: a dot at every value the handle can stop on.",
      shows: { axis: "dots", value: "true (with a step)" },
    },
    {
      component: Marks,
      file: "antd-slider/Marks.jsx",
      title: "Marks",
      caption: "`marks`: labels under the track at the values that matter.",
      shows: { axis: "marks", value: "{ value: label }" },
    },
    {
      component: Vertical,
      file: "antd-slider/Vertical.jsx",
      title: "Vertical",
      caption:
        '`orientation="vertical"`: the track runs up the page, in a box with a height.',
      shows: { axis: "orientation", value: "vertical" },
    },
    {
      component: Disabled,
      file: "antd-slider/Disabled.jsx",
      title: "Disabled",
      caption: "`disabled`: the value shows, greyed, but can’t be changed.",
      shows: { state: "Disabled" },
    },
  ],

  adjustments: [
    {
      what: "Track on hover",
      change:
        "`trackHoverBg` is `colorTextQuaternary`: `#a8a8a8` light, `#656565` dark. Figma’s export gives `#69b1ff` and `#15417e`.",
      why: "Those are antd’s default blues, left in Figma for hover states. The theme uses neutral equivalents.",
      source: "theme.js:144–149",
    },
    {
      what: "Handle’s ring on hover",
      change:
        "`colorPrimaryBorderHover` is `colorTextQuaternary`, as the track: `#a8a8a8` light, `#656565` dark, measured. Figma’s export gives Slider its own `#69b1ff` and `#15417e`.",
      why: "antd’s blue again, left in Figma. The ring now matches the hovered track.",
      source: "theme.js:144–150",
    },
    {
      what: "Halo round a focused or held handle",
      change:
        "`handleActiveOutlineColor` is `colorFillContentHover`: a 6px halo of `rgba(0, 0, 0, 0.15)` light and `rgba(255, 255, 255, 0.18)` dark, measured, in place of antd’s `rgba(22, 119, 255, 0.2)`. The 2.5px ring inside it stays the primary colour (`#151515` light, `#eeeeee` dark).",
      why: "A soft step of the text colour, as antd’s own halo is a soft step of `colorPrimary`; Prism has no blue.",
      source: "theme.js:144–151",
    },
    {
      what: "Value tooltip (shared)",
      change:
        "The value shows in antd’s Tooltip, so it takes Tooltip’s adjustments: no arrow, the floating surfaces’ surface (`colorBgElevated`) and outline, `borderRadiusLG` (8px), body text colour, and no pointer events.",
      why: "Tooltips match the other floating surfaces; a tooltip is a label, not content.",
      source: "theme.js:71–73, 212–214, 397; floating.css:58–64",
    },
  ],

  variants: [
    {
      axis: "range",
      values: [
        { value: "false (default)", job: "One handle: one value." },
        {
          value: "true",
          job: "Two handles: a span, from and to. Name each handle (`ariaLabelForHandle` as an array).",
        },
      ],
    },
    {
      axis: "dots",
      values: [
        {
          value: "true (with a step)",
          job: "A dot on the track at every value the handle can stop on, so the steps show.",
        },
      ],
    },
    {
      axis: "marks",
      values: [
        {
          value: "{ value: label }",
          job: "Labels under the track at the values that matter, such as its ends and middle.",
        },
      ],
    },
    {
      axis: "orientation",
      values: [
        { value: "horizontal (default)", job: "Across the page." },
        {
          value: "vertical",
          job: "Up the page. It needs a height from its box.",
        },
      ],
    },
  ],
  states: [
    {
      name: "Hover",
      does: "The filled part of the track steps to `trackHoverBg` grey, and the handle’s ring to the same grey (see Prism adjustments).",
    },
    {
      name: "Dragging",
      does: "The handle follows the pointer, and its value shows in a tooltip over it. Arrow keys move a focused handle a step; Home and End go to the ends.",
    },
    {
      name: "Disabled",
      does: "`disabled`: the value shows, greyed, but can’t be changed or focused.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Slider.",
  },

  accessibility: [
    'Each handle is a `role="slider"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, in the tab order. Arrow keys move it a step; Home and End go to the ends.',
    "A handle’s name comes from `ariaLabelledByForHandle` or `ariaLabelForHandle` (one per handle in a range), and `ariaValueTextFormatterForHandle` says the value in words (“50%”), as Marks does.",
    "A focused or hovered handle has a 2.5px ring in the primary colour, so focus shows. Round it, a 6px halo of `colorFillContentHover` (15% black light, 18% white dark; see Prism adjustments).",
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
          from: "colorTextQuaternary",
        },
        {
          name: "handleActiveOutlineColor",
          kind: "component",
          component: "Slider",
          controls: "The halo round a focused or hovered handle.",
          from: "colorFillContentHover",
        },
      ],
    },
  ],

  related: [
    {
      slug: "tooltip",
      when: "Labels on hover elsewhere. The value over a dragged handle is the Slider’s own, drawn by antd.",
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
    "src/stories/Slider.stories.jsx (AllVariants: range, dots, marks, vertical, disabled)",
    "node_modules/antd/es/slider/index.d.ts (antd 6.6.8’s props: range, dots, marks, orientation, disabled). Variants and states are antd’s own, as the story shows them: the app has no call site",
    "node_modules/antd/es/slider/style/index.js (which token paints which part on hover and focus); es/slider/SliderTooltip.js (uses antd’s Tooltip)",
    "Call sites counted across src/app, src/components and src/data: 0",
    "Computed styles on this page in both modes, on hover and focus; axe-core on this page in both modes",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
