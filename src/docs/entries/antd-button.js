import Types from "../examples/antd-button/Types";
import Sizes from "../examples/antd-button/Sizes";

const entry = {
  slug: "antd-button",
  name: "Button",
  description:
    "Starts an action: saving, creating, opening, or deleting something.",
  import: "import { Button } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-general-button--playground",
  antd: { url: "https://ant.design/components/button" },
  hide: ["usage"],

  examples: [
    {
      component: Types,
      file: "antd-button/Types.jsx",
      title: "Types",
      caption:
        "Primary for the page’s main action, default and text for quieter ones, link inside text, and danger for an action that destroys something.",
    },
    {
      component: Sizes,
      file: "antd-button/Sizes.jsx",
      title: "Sizes",
      caption:
        "Small, middle (the default) and large. The side padding is measured from the outer edge, as in Figma.",
    },
  ],

  adjustments: [
    {
      what: "Solid danger text",
      change:
        "Light text on red in both modes: `dangerColor` is `colorWhite` (`#ffffff` light, `#eeeeee` dark). Figma’s export gives dark mode `#101012`.",
      why: "Figma sets it to the on-primary colour, which is dark in dark mode, where the primary is light. On red, dark text doesn’t read.",
      source: "theme.js:84–86",
    },
    {
      what: "Side padding",
      change:
        "`paddingInline` 11, `paddingInlineSM` 7 and `paddingInlineLG` 15: Figma’s 12, 8 and 16, less the 1px border.",
      why: "Figma measures padding from the outer edge, with the stroke inside; antd adds it inside the border. Taking the border off keeps the words where Figma puts them.",
      source: "theme.js:87–91",
    },
    {
      what: "Default button’s lip (light)",
      change:
        "`defaultShadow` is `0 2px 0 rgba(0, 0, 0, 0.03)`, up from antd’s 2% black.",
      why: "Dark’s lip, 4% white, shows as an edge under the button; light’s 2% vanished on white. 3% black steps about as far.",
      source: "theme.js:199–201",
    },
  ],

  variants: [
    {
      axis: "type",
      values: [
        {
          value: "primary",
          job: "The page’s or card’s main action. 28 call sites.",
        },
        {
          value: "text",
          job: "A quiet action beside others, and icon-only buttons in toolbars and rows. 38 call sites.",
        },
        {
          value: "link",
          job: "An action that reads as part of the text. 2 call sites.",
        },
        {
          value: "default",
          job: "Any other action, with a border. The default when `type` is left out.",
        },
      ],
    },
    {
      axis: "danger",
      values: [
        {
          value: "true",
          job: 'The action destroys something (Delete match, Delete dataset). 7 call sites, most with `type="primary"`.',
        },
      ],
    },
    {
      axis: "size",
      values: [
        {
          value: "small",
          job: "In dense rows, cards’ heads and toolbars. 30 call sites.",
        },
        { value: "middle", job: "The default." },
        { value: "large", job: "Rare: 2 call sites." },
      ],
    },
  ],

  states: [
    {
      name: "Hover and active",
      does: "Can be pressed; the fill or border shifts a step.",
    },
    {
      name: "Disabled",
      does: "Can’t be pressed or focused; greyed. Used until a form has what it needs (CodeSetEditor.jsx:230).",
    },
    {
      name: "Loading",
      does: "Shows a spinner in place of its icon and ignores clicks while the action runs.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Button.",
  },

  accessibility: [
    "A native `button`, so Enter and Space press it and it’s in the tab order unless disabled.",
    "Its name is its words. An icon-only button needs an `aria-label`: the app’s 6 icon-only buttons with a label pass one (e.g. “More actions”).",
    "Solid danger text is `#eeeeee` on red in dark mode, so its words read (see Prism adjustments).",
    "Keyboard focus shows antd’s 4px outline, but it’s too faint to see in either mode (see Defects).",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "dangerColor",
          kind: "component",
          component: "Button",
          controls: "Words on a solid danger button.",
          from: "colorWhite",
        },
        {
          name: "defaultShadow",
          kind: "component",
          component: "Button",
          controls: "The lip under a default button.",
        },
        {
          name: "colorPrimary",
          kind: "global",
          controls: "A primary button’s fill.",
        },
        {
          name: "colorError",
          kind: "global",
          controls: "A danger button’s fill or words.",
        },
      ],
    },
    {
      group: "Size",
      items: [
        {
          name: "paddingInline",
          kind: "component",
          component: "Button",
          controls: "Side padding, middle size.",
          from: "Figma’s 12 less the 1px border",
        },
        {
          name: "paddingInlineSM",
          kind: "component",
          component: "Button",
          controls: "Side padding, small size.",
        },
        {
          name: "paddingInlineLG",
          kind: "component",
          component: "Button",
          controls: "Side padding, large size.",
        },
        {
          name: "controlHeight",
          kind: "global",
          controls: "Height, middle size.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "overflow-menu",
      when: "The More button at a row’s end, which opens a menu of actions.",
    },
    {
      slug: "confirm-dialog",
      when: "What a danger button opens, to ask before something is gone.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyAdjustments)",
    "tokens/light.json, tokens/dark.json (Figma’s Button values)",
    "src/stories/Button.stories.jsx",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [],
  guessed: [],
  defects: [
    "Measured (Playwright, keyboard focus on the Types example): the focus ring is antd’s 4px `colorPrimaryBorder` outline, `#27272a` on the `#101012` page in dark (about 1.3:1) and `#d9d9d9` on `#fafafa` in light (about 1.35:1), under the 3:1 WCAG 1.4.11 asks for. Checkbox, Radio and Switch share it. Smallest fix: a firmer `colorPrimaryBorder` for the controls that use it only for focus, or a global focus colour such as `colorTextTertiary`.",
    'Measured (axe, dark): a text or link danger button (`danger` without `type="primary"`) is `#d32029` on `#101012`, 3.62:1, under the 4.5:1 its 14px words need. It’s dark mode’s `colorError`. Smallest fix: the lighter red dark dropdowns already use for danger items, `colorErrorTextHover` (`#e86e6b`), as Button’s `colorError` in dark.',
  ],
};

export default entry;
