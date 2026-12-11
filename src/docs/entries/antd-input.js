import Fields from "../examples/antd-input/Fields";
import Search from "../examples/antd-input/Search";
import Sizes from "../examples/antd-input/Sizes";

const entry = {
  slug: "antd-input",
  name: "Input",
  description:
    "Takes a short piece of text, such as a name, a link or a search, or a few lines of description in its TextArea.",
  import: "import { Input } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-input--playground",
  antd: { url: "https://ant.design/components/input" },
  hide: ["usage"],

  examples: [
    {
      component: Fields,
      file: "antd-input/Fields.jsx",
      title: "Fields",
      caption:
        "A match’s name, video link and description. Empty the name to see its error state. The words sit 12px from the field’s outer edge, as in Figma.",
    },
    {
      component: Search,
      file: "antd-input/Search.jsx",
      title: "Search",
      caption:
        "Outlined over a list, filled in the playlist panel, and small in a coding page’s head. In light mode the filled one takes Prism’s firmer 5% grey.",
    },
    {
      component: Sizes,
      file: "antd-input/Sizes.jsx",
      title: "Sizes",
      caption:
        "Small, middle (the default) and large. Middle and large lose the 1px border from their side padding; small keeps antd’s 7px.",
    },
  ],

  adjustments: [
    {
      what: "Side padding",
      change:
        "`paddingInline` and `paddingInlineLG` are 11: Figma’s 12, less the 1px border. `paddingInlineSM` stays antd’s 7.",
      why: "Figma measures padding from the outer edge, with the stroke inside; antd adds it inside the border. Small is still antd’s own value, already measured inside the border, so it’s left alone.",
      source: "theme.js:87–88, 92–96",
    },
    {
      what: "Field ground (dark)",
      change:
        "`colorBgContainer` is `#161617`, down from Figma’s `#181819`. Input’s `hoverBg` and `activeBg` keep `#181819` (see Defects).",
      why: "Cards, tables and fields sit a step closer to the page (`#101012`), so they sit in it rather than on it.",
      source: "theme.js:223–233",
    },
    {
      what: "Filled ground (light)",
      change:
        "`colorFillTertiary`, a filled input’s ground, is 5% black (`#f2f2f2` on white), up from Figma’s 4%. Its hover stays `colorFillSecondary`, 6%.",
      why: "Greys at 4% faded into white. 5% reads, and stays a step under the 6% hover, so the pair stays apart.",
      source: "theme.js:202–211",
    },
    {
      what: "Focus ring",
      change:
        "`controlOutline` is the primary colour at 10% (light) or 15% (dark): `rgba(21, 21, 21, 0.1)` and `rgba(238, 238, 238, 0.15)`, a 2px ring round the focused field.",
      why: "Figma exports the ring as a reference to another variable. The theme reads that variable as the primary colour.",
      source: "theme.js:14–19",
    },
    {
      what: "Text size on iPhone and iPad (shared)",
      change:
        "Where `-webkit-touch-callout` is supported (iOS Safari only), inputs and text areas are 16px. Everywhere else they keep the theme’s 14px.",
      why: "iOS zooms into a field whose text is under 16px, and doesn’t zoom back out.",
      source: "globals.css:44–59",
    },
    {
      what: "Selected text (shared)",
      change:
        "Selected text is black on white in dark mode, and white on the text colour (`#151515`) in light. The app’s rename fields select their whole name on focus.",
      why: "So a selection reads as a block of light (or of ink) rather than the browser’s blue.",
      source: "selection.css:1–7, providers.jsx:87–89",
    },
  ],

  variants: [
    {
      axis: "variant",
      values: [
        {
          value: "outlined",
          job: "The default, for every form field and most searches.",
        },
        {
          value: "filled",
          job: "The playlist panel’s search (PlaylistPanel.jsx:726). 1 call site.",
        },
        {
          value: "borderless",
          job: "A comment box inside a card that is its own frame (Composer.jsx:115, AnnotationCard.jsx:217). 2 call sites, both TextAreas.",
        },
      ],
    },
    {
      axis: "size",
      values: [
        {
          value: "small",
          job: "Renaming in place and searches in a coding page’s head. 4 call sites.",
        },
        { value: "middle", job: "The default." },
        { value: "large", job: "Not used in the app." },
      ],
    },
    {
      axis: "Input.TextArea",
      values: [
        {
          value: "autoSize",
          job: "Descriptions and comments that grow as they’re written. 6 call sites, all with `autoSize`.",
        },
      ],
    },
    {
      axis: "prefix and allowClear",
      values: [
        {
          value: "search",
          job: "A search field: a search icon in front and a clear button. 6 call sites.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Hover and focus",
      does: "Can be typed into. Hover darkens the border a step; focus turns it the primary colour with a 2px ring.",
    },
    {
      name: "Error",
      does: 'Still editable; the border turns red. Set with `status="error"` when a required field is emptied. 7 call sites, 6 of them with `aria-invalid`.',
    },
    {
      name: "Disabled",
      does: "Not used in the app.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Input.",
  },

  accessibility: [
    "A native `input` (or `textarea` for Input.TextArea), so it’s in the tab order and takes text as any field does.",
    "Its name comes from a `label`: Input Field’s `htmlFor`, a wrapping `label`, or an `aria-label` on searches and rename fields. Every one of the app’s 40 call sites is named one of these ways.",
    "An error is shown by colour and, at 6 of 7 call sites, `aria-invalid`. Input Field adds the error’s words as its description.",
    "axe finds no violations on this page in either mode. It doesn’t check placeholders, which are the same colour as Select’s: 3.1:1 dark and 2.4:1 light (see Defects).",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorBgContainer",
          kind: "component",
          component: "Input",
          controls: "An outlined field’s ground.",
          from: "Figma’s `#181819`, a step darker in dark mode",
        },
        {
          name: "hoverBg",
          kind: "component",
          component: "Input",
          controls: "An outlined field’s ground on hover.",
        },
        {
          name: "activeBg",
          kind: "component",
          component: "Input",
          controls: "An outlined field’s ground while focused.",
        },
        {
          name: "colorFillTertiary",
          kind: "component",
          component: "Input",
          controls: "A filled field’s ground.",
          from: "Figma’s 4%, a step firmer (5%) in light mode",
        },
        {
          name: "controlOutline",
          kind: "component",
          component: "Input",
          controls: "The focus ring.",
          from: "colorPrimary at 10% light, 15% dark",
        },
        {
          name: "colorBorder",
          kind: "global",
          controls: "An outlined field’s border.",
        },
        {
          name: "colorTextPlaceholder",
          kind: "global",
          controls: "Placeholder text.",
        },
      ],
    },
    {
      group: "Size",
      items: [
        {
          name: "paddingInline",
          kind: "component",
          component: "Input",
          controls: "Side padding, middle size.",
          from: "Figma’s 12 less the 1px border",
        },
        {
          name: "paddingInlineSM",
          kind: "component",
          component: "Input",
          controls: "Side padding, small size.",
        },
        {
          name: "paddingInlineLG",
          kind: "component",
          component: "Input",
          controls: "Side padding, large size.",
          from: "Figma’s 12 less the 1px border",
        },
      ],
    },
  ],

  related: [
    {
      slug: "input-field",
      when: "To give a field its name, its “(Optional)”, and its error or note.",
    },
    {
      slug: "antd-select",
      when: "The value has to be one of a fixed list.",
    },
    {
      slug: "antd-auto-complete",
      when: "Free text, with suggestions from what’s been typed before.",
    },
  ],

  sources: [
    "src/theme.js (aliases, applyFixes, applyAdjustments)",
    "src/app/globals.css, src/selection.css, src/app/providers.jsx",
    "tokens/light.json, tokens/dark.json (Figma’s Input values)",
    "src/stories/Input.stories.jsx",
    "node_modules/antd/es/input/style/variants.js (which token paints which state)",
    "Call sites counted across src/app, src/components and src/data: 34 Input, 6 Input.TextArea",
    "Computed styles on this page in both modes; axe-core on this page in both modes",
  ],
  conflicts: [],
  guessed: [
    "The focus ring’s colour rests on theme.js reading Figma’s variable `VariableID:26033:37175` as the primary colour; the comment there calls this an assumption.",
  ],
  defects: [
    "Dark mode: an outlined field’s ground steps from `#161617` to `#181819` on hover and focus (measured). Figma’s export gives Input its own `hoverBg` and `activeBg` of `#181819`, and theme.js:229–231 only rewrites `colorBgContainer` keys. Smallest fix: in that loop, also rewrite `hoverBg` and `activeBg` when they equal the old container colour.",
    "Placeholder text is `#656565` on `#161617` in dark (3.1:1) and `#a8a8a8` on white in light (2.4:1), under AA’s 4.5:1 (axe flags the same colours in Select’s placeholder). Smallest fix: `colorTextPlaceholder` of `#737373` in light (4.7:1, the grey theme.js:197 already uses) and `colorTextTertiary` (`#848484`, 4.8:1) in dark.",
  ],
};

export default entry;
