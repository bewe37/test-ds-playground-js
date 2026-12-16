import Default from "../examples/antd-steps/Default";
import Outlined from "../examples/antd-steps/Outlined";
import Small from "../examples/antd-steps/Small";
import Vertical from "../examples/antd-steps/Vertical";
import Dot from "../examples/antd-steps/Dot";
import Navigation from "../examples/antd-steps/Navigation";
import Inline from "../examples/antd-steps/Inline";
import ErrorStatus from "../examples/antd-steps/Error";

const entry = {
  slug: "antd-steps",
  name: "Steps",
  description:
    "Shows where someone is in a task of several steps: what’s done, what’s now, and what’s left.",
  import: "import { Steps } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-navigation-steps--playground",
  antd: { url: "https://ant.design/components/steps" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-steps/Default.jsx",
      title: "Default",
      caption:
        "Three steps, the second current. Done steps show a tick, the current one is filled with the primary colour, and those to come sit on the tertiary fill.",
    },
    {
      component: Outlined,
      file: "antd-steps/Outlined.jsx",
      title: "Outlined",
      caption:
        '`variant="outlined"`: each step’s icon is ringed rather than filled.',
      shows: { axis: "variant", value: "outlined" },
    },
    {
      component: Small,
      file: "antd-steps/Small.jsx",
      title: "Small",
      caption: '`size="small"`: smaller icons and titles.',
      shows: { axis: "size", value: "small" },
    },
    {
      component: Vertical,
      file: "antd-steps/Vertical.jsx",
      title: "Vertical",
      caption: '`orientation="vertical"`: the steps run down the page.',
      shows: { axis: "orientation", value: "vertical" },
    },
    {
      component: Dot,
      file: "antd-steps/Dot.jsx",
      title: "Dot",
      caption: '`type="dot"`: a dot for each step in place of its number.',
      shows: { axis: "type", value: "dot" },
    },
    {
      component: Navigation,
      file: "antd-steps/Navigation.jsx",
      title: "Navigation",
      caption:
        '`type="navigation"`: the steps as tabs, the current one underlined.',
      shows: { axis: "type", value: "navigation" },
    },
    {
      component: Inline,
      file: "antd-steps/Inline.jsx",
      title: "Inline",
      caption: '`type="inline"`: a compact row of dots, the titles under them.',
      shows: { axis: "type", value: "inline" },
    },
    {
      component: ErrorStatus,
      file: "antd-steps/Error.jsx",
      title: "Error",
      caption:
        '`status="error"` marks the current step as failed: its icon and title turn red.',
      shows: { state: "Error" },
    },
  ],

  adjustments: [
    {
      what: "Steps to come (light)",
      change:
        "Their icons sit on `colorFillTertiary` at 5% black (`#f2f2f2` on white), not Figma’s 4%.",
      why: "The tertiary fill a step firmer everywhere, so it reads on white rather than fading into it. Steps had its own copy of the 4%, which follows.",
      source: "theme.js:228–237",
    },
    {
      what: "Outlined icons’ ground (dark)",
      change:
        "Steps’ own copy of `colorBgContainer` goes from `#181819` to `#161617`: the inside of an outlined step’s ring.",
      why: "Cards, tables and inputs took the darker ground; the export gave Steps its own copy, which follows.",
      source: "theme.js:249–259",
    },
    {
      what: "Finished step’s border",
      change:
        "`finishIconBorderColor` is `colorPrimary`, replacing Figma’s antd blue `#1677ff`. In antd 6.6.8 no style reads the token, so this has no visible effect.",
      why: "The blue was an antd default left in Figma.",
      source: "theme.js:143",
    },
  ],

  variants: [
    {
      axis: "type",
      values: [
        {
          value: "default",
          job: "Numbered icons with the titles beside them.",
        },
        {
          value: "dot",
          job: "A dot for each step: lighter, for a short flow.",
        },
        {
          value: "navigation",
          job: "The steps as tabs, the current one underlined: for moving between steps that can be visited in any order.",
        },
        {
          value: "inline",
          job: "A compact row of dots, the titles under them: inside a row or a card.",
        },
      ],
    },
    {
      axis: "variant",
      values: [
        { value: "filled (default)", job: "Icons on a fill." },
        { value: "outlined", job: "Icons in a ring." },
      ],
    },
    {
      axis: "size",
      values: [
        { value: "default", job: "The standard size." },
        { value: "small", job: "Smaller icons and titles, for a tight space." },
      ],
    },
    {
      axis: "orientation",
      values: [
        { value: "horizontal (default)", job: "Across the page." },
        {
          value: "vertical",
          job: "Down the page: room for each step’s `content` under its title.",
        },
      ],
    },
  ],
  states: [
    {
      name: "Finished",
      does: "A step before `current`: a tick on `colorPrimaryBg`.",
    },
    {
      name: "Current",
      does: "The step at `current`: its number on `colorPrimary`.",
    },
    {
      name: "Waiting",
      does: "A step after `current`: its number on `colorFillTertiary`, its title quieter.",
    },
    {
      name: "Error",
      does: '`status="error"`: the current step failed; its icon and title are `colorError`.',
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Steps.",
  },

  accessibility: [
    "Plain text and icons, not a list: a screen reader hears each title, with “check” for a done step’s icon, and nothing marks the current one. Say where someone is in words too (“Step 3 of 4”).",
    "Steps become buttons only with `onChange`; then Tab reaches each and Enter or Space goes to it.",
    "Dark: an error step’s words are `#d32029` on the page’s `#101012`, 3.6:1, under AA’s 4.5:1 (axe: color-contrast). Light’s `#cf1322` on white passes. See Defects.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorFillTertiary",
          kind: "component",
          component: "Steps",
          controls: "A step to come’s icon (filled).",
          from: "5% black (light)",
        },
        {
          name: "colorPrimaryBg",
          kind: "component",
          component: "Steps",
          controls: "A done step’s icon (filled).",
        },
        {
          name: "colorBgContainer",
          kind: "component",
          component: "Steps",
          controls: "Inside an outlined step’s ring.",
        },
        {
          name: "finishIconBorderColor",
          kind: "component",
          component: "Steps",
          controls: "Nothing in antd 6.6.8.",
          from: "colorPrimary",
        },
        {
          name: "colorPrimary",
          kind: "global",
          controls: "The current step’s icon.",
        },
        {
          name: "colorError",
          kind: "global",
          controls: "A failed step’s icon and words.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-segmented",
      when: "Switching between views, in any order, rather than going through steps.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyAdjustments)",
    "tokens/light.json, tokens/dark.json (Figma’s Steps values)",
    "node_modules/antd/es/steps/style (which tokens antd 6.6.8 reads)",
    "src/stories/Steps.stories.jsx (AllVariants: error, small, dot, navigation, inline, outlined, vertical; also percent and titlePlacement, not shown here)",
    "node_modules/antd/es/steps/index.d.ts (antd 6.6.8’s props: type, variant, size, orientation, status). Variants and states are antd’s own: the app has no call site; New dataset shows its step as a title and subtitle instead (NewDatasetWizard.jsx:142–143)",
    "Call sites: none in src/app, src/components or src/data",
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [],
  guessed: [],
  defects: [
    "Dark: an error step’s title and text are `colorError` `#d32029` (Figma’s) on `#101012`, 3.6:1, short of AA. theme.js:384–387 meets the same red in dropdowns and swaps in `colorErrorTextHover` (`#e86e6b`, 6.2:1). Smallest fix: the same swap on Steps: redefine `--ant-color-error` on `.ant-steps` in dark, from `colorErrorTextHover`, as floating.css:9–11 does for menus.",
  ],
};

export default entry;
