import Default from "../examples/antd-segmented/Default";
import Block from "../examples/antd-segmented/Block";
import Small from "../examples/antd-segmented/Small";
import IconOnly from "../examples/antd-segmented/IconOnly";
import DisabledOption from "../examples/antd-segmented/DisabledOption";

const entry = {
  slug: "antd-segmented",
  name: "Segmented",
  description:
    "Switches between two to four views or values of one thing, with every choice in sight.",
  import: "import { Segmented } from 'antd';",
  source: "antd (themed in src/theme.js and src/segmented.css)",
  runtime: "client",
  storybook: "ant-design-data-display-segmented--playground",
  antd: { url: "https://ant.design/components/segmented" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-segmented/Default.jsx",
      title: "Default",
      caption:
        "Three text options, the first picked. Only the picked option has a surface; hovering brightens a label.",
    },
    {
      component: Block,
      file: "antd-segmented/Block.jsx",
      title: "Block",
      caption:
        "`block`: the options share the field’s full width, named by the label above with `aria-labelledby`.",
      shows: { axis: "block", value: "true" },
    },
    {
      component: Small,
      file: "antd-segmented/Small.jsx",
      title: "Small",
      caption: '`size="small"`, for a tight row such as the sidebar’s Theme.',
      shows: { axis: "size", value: "small" },
    },
    {
      component: IconOnly,
      file: "antd-segmented/IconOnly.jsx",
      title: "Icon only",
      caption:
        "Icons with no words: each icon has an `aria-label`, and the option a `title` for hover.",
      shows: { axis: "options", value: "icon only" },
    },
    {
      component: DisabledOption,
      file: "antd-segmented/DisabledOption.jsx",
      title: "Disabled option",
      caption: "An option with `disabled` shows, greyed, but can’t be picked.",
      shows: { state: "Disabled option" },
    },
  ],

  adjustments: [
    {
      what: "No hover or pressed fill",
      change:
        "`itemHoverBg` and `itemActiveBg` are transparent: hovering only brightens the label (`itemHoverColor`).",
      why: "Figma’s hover fill was brighter than the selected thumb (dark `#151516` on a `#101012` track), so a hovered option looked picked.",
      source: "theme.js:261–267",
    },
    {
      what: "Selected thumb",
      change:
        "`itemSelectedBg` is white in light (Figma `#fafafa`) and dark’s selected fill, `#29292e` (Figma `#151516`).",
      why: "The selected option is the only one with a surface, and it’s clearly lighter than the track. In dark it’s the fill a picked option has in dropdowns and selects.",
      source: "theme.js:268–269, 329–337",
    },
    {
      what: "Thumb outline",
      change:
        "`boxShadowTertiary` is the floating surfaces’ 1px outline, inset (12% black light, 10% white dark), over a faint contact shadow.",
      why: "Inset, it stays clear of the track’s 2px padding; the outline frames the thumb as it frames every floating surface.",
      source: "theme.js:272–274",
    },
    {
      what: "Idle label colour",
      change:
        "`itemColor` is `colorTextTertiary` in light (`#595959`; Figma `#424242`) and `colorTextSecondary` in dark (`#a3a3a3`; Figma `#dddddd`).",
      why: "Figma’s idle labels were nearly as bright as hovered ones (`#dddddd` against `#eeeeee`). Dark’s tertiary (`#848484`) was too faint on the track; secondary passes AA there.",
      source: "theme.js:270–271",
    },
    {
      what: "Dark track",
      change:
        "`trackBg` and `segmentedGroupBg` are 5% white, down from Figma’s 8%.",
      why: "So the darker thumb still stands off it.",
      source: "theme.js:338–339",
    },
    {
      what: "Label weight",
      change:
        "Every label is 500 (Prism’s `fontWeightNormal`), not the body’s 400. antd has no token for it.",
      why: "The weight buttons and dropdown triggers use. Every option, not just the selected one, so switching never changes a label’s width.",
      source: "segmented.css:1–7",
    },
    {
      what: "Long press and taps",
      change:
        "An option’s words can’t be selected or called out with a long press.",
      why: "On a phone it’s a control, not text.",
      source: "globals.css:31–42",
    },
  ],

  variants: [
    {
      axis: "block",
      values: [
        {
          value: "true",
          job: "A setting in a form or panel: fills its field. 8 call sites (code set editor, coding block settings, tag types, export).",
        },
      ],
    },
    {
      axis: "size",
      values: [
        {
          value: "small",
          job: "The sidebar’s Theme row (Sidebar.jsx:548). 1 call site.",
        },
        { value: "middle", job: "The default, everywhere else." },
      ],
    },
    {
      axis: "options",
      values: [
        {
          value: "text",
          job: "Words, or plain strings. 10 call sites.",
        },
        {
          value: "icon only",
          job: "Light/Dark and Table/Thumbnails: the icon carries an `aria-label` and the option a `title`. 2 call sites (Sidebar.jsx:548, PlaylistsTable.jsx:99).",
        },
      ],
    },
  ],

  states: [
    {
      name: "Selected",
      does: "The current value: a white (light) or `#29292e` (dark) thumb with an outline, its label at full strength.",
    },
    {
      name: "Hover",
      does: "Can be picked; only the label brightens.",
    },
    {
      name: "Disabled option",
      does: "Can’t be picked; its label greyed. The player’s Clip, until a clip is picked (PlayerHeader.jsx:43).",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Segmented.",
  },

  accessibility: [
    'antd renders a `div` with `role="radiogroup"` around native radio inputs, each named by its label.',
    'Keys, measured on this page: Tab stops on the group (which ignores arrow keys), then on the picked radio, where the arrow keys move the choice. Two stops for one control: antd gives the group `tabindex="0"`.',
    'Name it: every call site passes `aria-label` (“View”) or `aria-labelledby` the label above it. antd also sets `aria-label="segmented control"` on the group; `aria-labelledby` wins over it.',
    "An icon-only option is named by its icon’s `aria-label` (“Light”), not by a hidden text label: any label makes antd space it from the icon.",
    "Idle labels, measured on this page’s ground: light `#595959` on the 4% track over `#fafafa` (6.2:1), dark `#a3a3a3` on the 5% track over `#101012` (6.8:1). axe finds no failures in either mode.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "itemSelectedBg",
          kind: "component",
          component: "Segmented",
          controls: "The selected thumb.",
          from: "colorBgContainer light, controlItemBgActive dark",
        },
        {
          name: "itemColor",
          kind: "component",
          component: "Segmented",
          controls: "An idle label.",
          from: "colorTextTertiary light, colorTextSecondary dark",
        },
        {
          name: "itemSelectedColor",
          kind: "component",
          component: "Segmented",
          controls: "The selected label.",
        },
        {
          name: "itemHoverColor",
          kind: "component",
          component: "Segmented",
          controls: "A hovered label.",
        },
        {
          name: "itemHoverBg",
          kind: "component",
          component: "Segmented",
          controls: "A hovered option’s fill (none).",
        },
        {
          name: "itemActiveBg",
          kind: "component",
          component: "Segmented",
          controls: "A pressed option’s fill (none).",
        },
        {
          name: "trackBg",
          kind: "component",
          component: "Segmented",
          controls: "The track.",
        },
      ],
    },
    {
      group: "Shadow",
      items: [
        {
          name: "boxShadowTertiary",
          kind: "component",
          component: "Segmented",
          controls: "The thumb’s outline and contact shadow.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-radio",
      when: "Choices that need more words than fit side by side, or more than four.",
    },
    {
      slug: "antd-select",
      when: "Many options, or too little room: the coding page swaps its Segmented for a Select when the block is narrow (CodingPage.jsx:938).",
    },
    {
      slug: "antd-switch",
      when: "One setting on or off.",
    },
    {
      slug: "sidebar",
      when: "Its Theme row is a small, icon-only Segmented.",
    },
  ],

  sources: [
    "src/theme.js (applyAdjustments, toneDownSelected)",
    "src/segmented.css, src/app/globals.css",
    "tokens/light.json, tokens/dark.json (Figma’s Segmented values)",
    "src/stories/Segmented.stories.jsx",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [
    "theme.js:270 gives dark’s idle label as 7.5:1 on the track; measured on this page (5% white over `#101012`) it’s 6.8:1. Both pass AA.",
  ],
  guessed: [],
  defects: [],
};

export default entry;
