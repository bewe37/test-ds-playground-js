import NewDataset from "../examples/antd-steps/NewDataset";
import Import from "../examples/antd-steps/Import";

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
      component: NewDataset,
      file: "antd-steps/NewDataset.jsx",
      title: "Filled",
      caption:
        "antd’s default. Done steps show a tick, the current one is filled with the primary colour, and those to come sit on the tertiary fill.",
    },
    {
      component: Import,
      file: "antd-steps/Import.jsx",
      title: "Outlined, with an error",
      caption:
        "Down the page, ringed rather than filled. The failed step is red.",
    },
  ],

  adjustments: [
    {
      what: "Steps to come (light)",
      change:
        "Their icons sit on `colorFillTertiary` at 5% black (`#f2f2f2` on white), not Figma’s 4%.",
      why: "The tertiary fill a step firmer everywhere, so it reads on white rather than fading into it. Steps had its own copy of the 4%, which follows.",
      source: "theme.js:202–211",
    },
    {
      what: "Outlined icons’ ground (dark)",
      change:
        "Steps’ own copy of `colorBgContainer` goes from `#181819` to `#161617`: the inside of an outlined step’s ring.",
      why: "Cards, tables and inputs took the darker ground; the export gave Steps its own copy, which follows.",
      source: "theme.js:223–233",
    },
    {
      what: "Finished step’s border",
      change:
        "`finishIconBorderColor` is `colorPrimary`, replacing Figma’s antd blue `#1677ff`. In antd 6.6.8 no style reads the token, so this has no visible effect.",
      why: "The blue was an antd default left in Figma.",
      source: "theme.js:127",
    },
  ],

  variants: {
    notApplicable:
      "The app has no Steps (no call site in src/app, src/components or src/data); New dataset shows its step as a title and subtitle instead (NewDatasetWizard.jsx:142–143). For its variants, see the antd docs (linked above).",
  },
  states: {
    notApplicable:
      "No call site. For its states, see the antd docs (linked above).",
  },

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
    "src/stories/Steps.stories.jsx",
    "Call sites: none in src/app, src/components or src/data",
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [],
  guessed: [],
  defects: [
    "Dark: an error step’s title and text are `colorError` `#d32029` (Figma’s) on `#101012`, 3.6:1, short of AA. theme.js:358–361 meets the same red in dropdowns and swaps in `colorErrorTextHover` (`#e86e6b`, 6.2:1). Smallest fix: the same swap on Steps: redefine `--ant-color-error` on `.ant-steps` in dark, from `colorErrorTextHover`, as floating.css:9–11 does for menus.",
  ],
};

export default entry;
