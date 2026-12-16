import Default from "../examples/antd-switch/Default";
import Small from "../examples/antd-switch/Small";
import Disabled from "../examples/antd-switch/Disabled";
import Loading from "../examples/antd-switch/Loading";

const entry = {
  slug: "antd-switch",
  name: "Switch",
  description:
    "Turns a single setting on or off, such as whether a match property is required.",
  import: "import { Switch } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-switch--playground",
  antd: { url: "https://ant.design/components/switch" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-switch/Default.jsx",
      title: "Default",
      caption:
        "One setting, off, named by its label. Flip it: on, the track is the primary colour, and in dark mode the handle is dark on it.",
    },
    {
      component: Small,
      file: "antd-switch/Small.jsx",
      title: "Small",
      caption: '`size="small"`: for a dense row of settings.',
      shows: { axis: "size", value: "small" },
    },
    {
      component: Disabled,
      file: "antd-switch/Disabled.jsx",
      title: "Disabled",
      caption: "`disabled`: shows its setting, greyed, but can’t be flipped.",
      shows: { state: "Disabled" },
    },
    {
      component: Loading,
      file: "antd-switch/Loading.jsx",
      title: "Loading",
      caption:
        "`loading`: a spinner in the handle while the change is saved; it can’t be flipped until then.",
      shows: { state: "Loading" },
    },
  ],

  adjustments: [
    {
      what: "Handle colour",
      change:
        "`handleBg` is `colorTextLightSolid`: `#ffffff` in light, `#101012` in dark. Figma sets it to `#eeeeee` in dark.",
      why: "When on, the handle sits on the primary colour, `#eeeeee` in dark, where Figma’s handle vanished. The on-primary colour reads on it, as a checkbox’s tick does.",
      source: "theme.js:81–82",
    },
    {
      what: "Taps (shared)",
      change:
        "A Switch is a `button`, so it gets the app’s rules for buttons: `touch-action: manipulation` (no double-tap zoom wait) and no text selection or callout on a long press.",
      why: "Taps fire at once, and controls give their own pressed state.",
      source: "globals.css:22–42",
    },
  ],

  variants: [
    {
      axis: "size",
      values: [
        {
          value: "default",
          job: "Beside a field’s name in a form. 3 call sites.",
        },
        {
          value: "small",
          job: "In a dense row of a tag’s settings (MatchTagEditor.jsx:268). 1 call site.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Off and on",
      does: "Space or Enter, or a click, flips it. Off, the track is `colorTextQuaternary` grey; on, the primary colour.",
    },
    {
      name: "Disabled",
      does: "`disabled`: shows its setting, greyed, but can’t be focused or flipped. Not used in the app (antd’s).",
    },
    {
      name: "Loading",
      does: "`loading`: a spinner in the handle, and it can’t be flipped, while a change is saved. Not used in the app (antd’s).",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Switch.",
  },

  accessibility: [
    'A native `button` with `role="switch"` and `aria-checked`, so it’s in the tab order and Space or Enter flips it.',
    "Its name comes from a `label` `htmlFor` its `id`, or `aria-labelledby` or `aria-label`. All 4 of the app’s call sites are named one of these ways.",
    "The handle is `#101012` on the `#eeeeee` track when on in dark (16.4:1), and on the `#656565` track when off (3.3:1). In light it’s white on `#151515` on, and on `#a8a8a8` off (2.4:1).",
    "Keyboard focus is a 4px `colorPrimaryBorder` outline: `#27272a` in dark (1.2:1 against `#161617`) and `#d9d9d9` in light (1.4:1 against white), measured. It’s hard to see (see Defects). axe finds no violations on this page in either mode.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "handleBg",
          kind: "component",
          component: "Switch",
          controls: "The handle, on and off.",
          from: "colorTextLightSolid",
        },
        {
          name: "colorPrimary",
          kind: "component",
          component: "Switch",
          controls: "The track when on.",
        },
        {
          name: "colorTextQuaternary",
          kind: "component",
          component: "Switch",
          controls: "The track when off.",
        },
        {
          name: "colorPrimaryBorder",
          kind: "component",
          component: "Switch",
          controls: "The keyboard focus outline.",
        },
      ],
    },
    {
      group: "Size",
      items: [
        {
          name: "trackHeight",
          kind: "component",
          component: "Switch",
          controls: "Track height, default size.",
        },
        {
          name: "trackHeightSM",
          kind: "component",
          component: "Switch",
          controls: "Track height, small size.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-checkbox",
      when: "One of a set of options, or an option the form keeps until it’s saved.",
    },
    {
      slug: "input-field",
      when: "To give a switch its name and what it’s for.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes)",
    "src/app/globals.css",
    "tokens/light.json, tokens/dark.json (Figma’s Switch values)",
    "src/stories/Switch.stories.jsx (AllVariants: small, loading, disabled)",
    "node_modules/antd/es/switch/style/index.js (handleBg paints the handle in both states; genFocusStyle)",
    "Call sites counted across src/app, src/components and src/data: 4",
    "Computed styles on this page in both modes, focus reached with the keyboard; axe-core on this page in both modes",
  ],
  conflicts: [],
  guessed: [],
  defects: [
    "Keyboard focus is hard to see: the outline is Figma’s `colorPrimaryBorder`, `#27272a` on dark (1.2:1) and `#d9d9d9` on light (1.4:1), under the 3:1 a focus indicator needs (WCAG 1.4.11). Smallest fix: give Switch its own `colorPrimaryBorder` of `colorTextTertiary` (`#595959` light, 7:1; `#848484` dark, 4.8:1).",
  ],
};

export default entry;
