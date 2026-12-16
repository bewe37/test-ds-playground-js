import Default from "../examples/antd-auto-complete/Default";
import Small from "../examples/antd-auto-complete/Small";
import Large from "../examples/antd-auto-complete/Large";
import Disabled from "../examples/antd-auto-complete/Disabled";
import Invalid from "../examples/antd-auto-complete/Invalid";

const entry = {
  slug: "antd-auto-complete",
  name: "Auto Complete",
  description:
    "Takes free text and suggests values that match what’s been typed, so a common answer is one pick away.",
  import: "import { AutoComplete } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-autocomplete--playground",
  antd: { url: "https://ant.design/components/auto-complete" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-auto-complete/Default.jsx",
      title: "Default",
      caption:
        "Type a name: it suggests the address at each domain, and any other address can be typed. The list is a Select’s, with Select’s adjustments.",
    },
    {
      component: Small,
      file: "antd-auto-complete/Small.jsx",
      title: "Small",
      caption: '`size="small"`: 24px tall.',
      shows: { axis: "size", value: "small" },
    },
    {
      component: Large,
      file: "antd-auto-complete/Large.jsx",
      title: "Large",
      caption: '`size="large"`: 40px tall.',
      shows: { axis: "size", value: "large" },
    },
    {
      component: Disabled,
      file: "antd-auto-complete/Disabled.jsx",
      title: "Disabled",
      caption: "`disabled`: can’t be typed in or focused.",
      shows: { state: "Disabled" },
    },
    {
      component: Invalid,
      file: "antd-auto-complete/Invalid.jsx",
      title: "Invalid",
      caption: '`status="error"`: a red border for a value that won’t do.',
      shows: { state: "Invalid" },
    },
  ],

  adjustments: [
    {
      what: "Shared with Select",
      change:
        "Auto Complete is drawn by Select, with Select’s tokens, so it takes Select’s adjustments: a white list in light mode, options at 14px, the picked option at normal weight on `#29292e` in dark, no blue on a hovered pick, 4px between options, the floating outline and shadow, and 16px text on iPhone and iPad.",
      why: "antd renders AutoComplete as a Select (its class is `ant-select-auto-complete`), and has no token set of its own for it.",
      source:
        "theme.js:121–127, 155–176, 189–208, 329–337; floating.css:44–56; globals.css:44–64",
    },
  ],

  variants: [
    {
      axis: "size",
      values: [
        {
          value: "small",
          job: "24px tall (`controlHeightSM`). antd’s prop; no call site.",
        },
        { value: "middle", job: "The default: 32px tall." },
        {
          value: "large",
          job: "40px tall (`controlHeightLG`). antd’s prop; no call site.",
        },
      ],
    },
  ],
  states: [
    {
      name: "Open",
      does: "Typing shows the suggestions that match; arrow keys move through them, Enter picks one.",
    },
    {
      name: "Disabled",
      does: "`disabled`: can’t be typed in or focused; greyed.",
    },
    {
      name: "Invalid",
      does: '`status="error"`: a red border. Say what’s wrong in words beside it, as [Input Field](/docs/input-field) does.',
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Auto Complete.",
  },

  accessibility: [
    "A `combobox` with a `listbox` popup of suggestions. Arrow keys move through them, Enter picks one, Escape closes the list; typing goes on as normal.",
    "Its name comes from a `label` `htmlFor` its `id`, as in the examples, or an `aria-label`.",
    "axe fails the placeholder in both modes: `#656565` on `#181819` in dark (3.0:1) and `#a8a8a8` on white in light (2.4:1), as Select’s (see Defects). Nothing else fails.",
  ],

  tokens: [
    {
      group: "List (Select’s tokens)",
      items: [
        {
          name: "colorBgElevated",
          kind: "component",
          component: "Select",
          controls: "The list’s surface.",
          from: "colorBgContainer in light mode, not Figma’s `#fafafa`",
        },
        {
          name: "boxShadowSecondary",
          kind: "global",
          controls: "The list’s outline and shadow.",
        },
        {
          name: "optionFontSize",
          kind: "component",
          component: "Select",
          controls: "A suggestion’s text size.",
          from: "fontSize",
        },
        {
          name: "optionActiveBg",
          kind: "component",
          component: "Select",
          controls: "The keyboard-active suggestion’s fill.",
        },
      ],
    },
    {
      group: "Field (Select’s tokens)",
      items: [
        {
          name: "selectorBg",
          kind: "component",
          component: "Select",
          controls: "The field’s ground.",
        },
        {
          name: "colorTextPlaceholder",
          kind: "global",
          controls: "Placeholder text.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-select",
      when: "The value has to be one of the list.",
    },
    {
      slug: "input-field",
      when: "Free text with nothing to suggest, or a search over a list already on the page.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, toneDownSelected)",
    "src/floating.css, src/app/globals.css",
    "tokens/light.json, tokens/dark.json (Figma’s AutoComplete and Select values)",
    "src/stories/AutoComplete.stories.jsx",
    "node_modules/antd/es/auto-complete/AutoComplete.js (renders Select with prefixCls `select`); antd’s theme interface has no AutoComplete entry",
    "Call sites counted across src/app, src/components and src/data: 0",
    "antd’s AutoComplete API (https://ant.design/components/auto-complete): `size`, `disabled`, `status`",
    "Computed styles on this page in both modes, with the list open; axe-core on this page in both modes",
  ],
  conflicts: [
    "theme.js:197 gives AutoComplete its own white `colorBgElevated`, and Figma exports an AutoComplete token set (dark’s `optionActiveBg` there is 4% black, which wouldn’t show). Neither reaches it: antd v6 draws it with Select’s tokens. Measured, a keyboard-active suggestion in dark is Select’s 8% white, and the list is white in light because Select’s is.",
  ],
  guessed: [],
  defects: [
    "Dark mode: the field’s ground is `#181819` (measured), not the `#161617` of an Input beside it, from Select’s `selectorBg` (see [Select](/docs/antd-select)).",
    "The placeholder fails AA contrast: 3.0:1 dark, 2.4:1 light (axe). The fix is Select’s (see [Select](/docs/antd-select)).",
  ],
};

export default entry;
