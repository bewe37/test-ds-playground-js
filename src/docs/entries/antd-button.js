import Default from "../examples/antd-button/Default";
import Primary from "../examples/antd-button/Primary";
import TextButton from "../examples/antd-button/Text";
import LinkButton from "../examples/antd-button/Link";
import Dashed from "../examples/antd-button/Dashed";
import Filled from "../examples/antd-button/Filled";
import Danger from "../examples/antd-button/Danger";
import WithIcon from "../examples/antd-button/WithIcon";
import IconOnly from "../examples/antd-button/IconOnly";
import Circle from "../examples/antd-button/Circle";
import Small from "../examples/antd-button/Small";
import Large from "../examples/antd-button/Large";
import Block from "../examples/antd-button/Block";
import Disabled from "../examples/antd-button/Disabled";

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
      component: Default,
      file: "antd-button/Default.jsx",
      title: "Default",
      caption:
        "The default type: bordered, for any action that isn’t the view’s main one.",
    },
    {
      component: Primary,
      file: "antd-button/Primary.jsx",
      title: "Primary",
      caption:
        '`type="primary"`: the page’s or card’s main action, one per view.',
      shows: { axis: "type", value: "primary" },
    },
    {
      component: TextButton,
      file: "antd-button/Text.jsx",
      title: "Text",
      caption:
        '`type="text"`: a quiet action beside others; no border or fill until hovered.',
      shows: { axis: "type", value: "text" },
    },
    {
      component: LinkButton,
      file: "antd-button/Link.jsx",
      title: "Link",
      caption: '`type="link"`: an action that reads as part of the text.',
      shows: { axis: "type", value: "link" },
    },
    {
      component: Dashed,
      file: "antd-button/Dashed.jsx",
      title: "Dashed",
      caption: '`type="dashed"`: adds a row to the list it ends.',
      shows: { axis: "type", value: "dashed" },
    },
    {
      component: Filled,
      file: "antd-button/Filled.jsx",
      title: "Filled",
      caption:
        '`variant="filled" color="default"`: a grey fill and no border, for touch controls on a phone.',
      shows: { axis: "variant", value: "filled" },
    },
    {
      component: Danger,
      file: "antd-button/Danger.jsx",
      title: "Danger",
      caption:
        "`danger`: the action destroys something. Light words on red in both modes.",
      shows: { axis: "danger", value: "true" },
    },
    {
      component: WithIcon,
      file: "antd-button/WithIcon.jsx",
      title: "With icon",
      caption: "`icon` before the words, which still say what it does.",
      shows: { axis: "icon", value: "with words" },
    },
    {
      component: IconOnly,
      file: "antd-button/IconOnly.jsx",
      title: "Icon only",
      caption: "`icon` and no words: `aria-label` names it.",
      shows: { axis: "icon", value: "alone" },
    },
    {
      component: Circle,
      file: "antd-button/Circle.jsx",
      title: "Circle",
      caption: '`shape="circle"`: a round icon button.',
      shows: { axis: "shape", value: "circle" },
    },
    {
      component: Small,
      file: "antd-button/Small.jsx",
      title: "Small",
      caption:
        '`size="small"`: 24px tall, 8px side padding from the outer edge, as in Figma.',
      shows: { axis: "size", value: "small" },
    },
    {
      component: Large,
      file: "antd-button/Large.jsx",
      title: "Large",
      caption:
        '`size="large"`: 40px tall, 16px side padding from the outer edge.',
      shows: { axis: "size", value: "large" },
    },
    {
      component: Block,
      file: "antd-button/Block.jsx",
      title: "Block",
      caption: "`block`: as wide as what it sits in.",
      shows: { axis: "block", value: "true" },
    },
    {
      component: Disabled,
      file: "antd-button/Disabled.jsx",
      title: "Disabled",
      caption: "Can’t be pressed or focused; greyed.",
      shows: { state: "Disabled" },
    },
  ],

  adjustments: [
    {
      what: "Solid danger text",
      change:
        "Light text on red in both modes: `dangerColor` is `colorWhite` (`#ffffff` light, `#eeeeee` dark). Figma’s export gives dark mode `#101012`.",
      why: "Figma sets it to the on-primary colour, which is dark in dark mode, where the primary is light. On red, dark text doesn’t read.",
      source: "theme.js:96–98",
    },
    {
      what: "Side padding",
      change:
        "`paddingInline` 11, `paddingInlineSM` 7 and `paddingInlineLG` 15: Figma’s 12, 8 and 16, less the 1px border.",
      why: "Figma measures padding from the outer edge, with the stroke inside; antd adds it inside the border. Taking the border off keeps the words where Figma puts them.",
      source: "theme.js:99–103",
    },
    {
      what: "Default button’s lip (light)",
      change:
        "`defaultShadow` is `0 2px 0 rgba(0, 0, 0, 0.03)`, up from antd’s 2% black.",
      why: "Dark’s lip, 4% white, shows as an edge under the button; light’s 2% vanished on white. 3% black steps about as far.",
      source: "theme.js:225–227",
    },
  ],

  variants: [
    {
      axis: "type",
      values: [
        {
          value: "default",
          job: "Any other action, with a border. The default when `type` is left out.",
        },
        {
          value: "primary",
          job: "The page’s or card’s main action. 32 call sites.",
        },
        {
          value: "text",
          job: "A quiet action beside others, and icon-only buttons in toolbars and rows. 68 call sites.",
        },
        {
          value: "link",
          job: 'An action that reads as part of the text: Show all, Clear (MatchTagEditor.jsx:187, CodingPage.jsx:1637). 4 call sites, and 2 more as `variant="link" color="default"` for a pencil beside a title (ClipDetail.jsx:178, PlaylistPanel.jsx:688).',
        },
        {
          value: "dashed",
          job: "Adds a row to the list it ends: Add state (CodingPage.jsx:1065). 1 call site.",
        },
      ],
    },
    {
      axis: "variant",
      values: [
        {
          value: "filled",
          job: 'With `color="default"`: a grey fill, no border. The coding page’s phone controls: Finish, Discard, Start here, End here (PhoneCoding.jsx:335–791). 6 call sites.',
        },
      ],
    },
    {
      axis: "danger",
      values: [
        {
          value: "true",
          job: 'The action destroys something (Delete match, Delete dataset). 9 call sites, 6 with `type="primary"`.',
        },
      ],
    },
    {
      axis: "icon",
      values: [
        {
          value: "with words",
          job: "An icon before the words. Most of the app’s 107 buttons with an `icon`.",
        },
        {
          value: "alone",
          job: "Toolbars and rows: no words, so `aria-label` names it (40 call sites pass one).",
        },
      ],
    },
    {
      axis: "shape",
      values: [
        {
          value: "circle",
          job: "A round icon button: a wizard’s Close (NewMatchWizard.jsx:124), the transport’s Play (Transport.jsx:54), the sidebar’s bell (Sidebar.jsx:439). 5 call sites; 1 more is `round` (Comment.jsx:122).",
        },
      ],
    },
    {
      axis: "size",
      values: [
        {
          value: "small",
          job: "In dense rows, cards’ heads and toolbars. 44 call sites.",
        },
        { value: "middle", job: "The default." },
        {
          value: "large",
          job: "Touch controls on a phone and a wizard’s Close. 8 call sites.",
        },
      ],
    },
    {
      axis: "block",
      values: [
        {
          value: "true",
          job: "As wide as its container: the one action at the end of a list, Add code (CodeSetEditor.jsx:195), Add tag type (TagTypesStep.jsx:55). 4 call sites.",
        },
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
      does: "Shows a spinner in place of its icon and ignores clicks while the action runs. No call site passes `loading`.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Button.",
  },

  accessibility: [
    "A native `button`, so Enter and Space press it and it’s in the tab order unless disabled.",
    "Its name is its words. An icon-only button needs an `aria-label`: the app’s icon-only buttons pass one (40 call sites, e.g. “Close”, “Zoom in”).",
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
      slug: "dropdown",
      when: "The More button at a row’s end, which opens a menu of actions.",
    },
    {
      slug: "dialog",
      when: "What a danger button opens, to ask before something is gone.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyAdjustments)",
    "tokens/light.json, tokens/dark.json (Figma’s Button values)",
    "src/stories/Button.stories.jsx",
    "Call sites counted across src/app, src/components and src/data with a JSX parser (antd imports only), December 2026",
    "antd’s Button API (https://ant.design/components/button): `type`, `variant`, `color`, `danger`, `icon`, `shape`, `size`, `block`",
  ],
  conflicts: [],
  guessed: [],
  defects: [
    "Measured (Playwright, keyboard focus on a button): the focus ring is antd’s 4px `colorPrimaryBorder` outline, `#27272a` on the `#101012` page in dark (about 1.3:1) and `#d9d9d9` on `#fafafa` in light (about 1.35:1), under the 3:1 WCAG 1.4.11 asks for. Checkbox, Radio and Switch share it. Smallest fix: a firmer `colorPrimaryBorder` for the controls that use it only for focus, or a global focus colour such as `colorTextTertiary`.",
    'Measured (axe, dark): a text or link danger button (`danger` without `type="primary"`) is `#d32029` on `#101012`, 3.62:1, under the 4.5:1 its 14px words need. It’s dark mode’s `colorError`. Smallest fix: the lighter red dark dropdowns already use for danger items, `colorErrorTextHover` (`#e86e6b`), as Button’s `colorError` in dark.',
  ],
};

export default entry;
