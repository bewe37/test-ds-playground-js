import KickOff from "../examples/antd-time-picker/KickOff";
import BroadcastWindow from "../examples/antd-time-picker/BroadcastWindow";

const entry = {
  slug: "antd-time-picker",
  name: "Time Picker",
  description:
    "Sets a time of day, or a start and end time, picked from columns or typed.",
  import: "import { TimePicker } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-timepicker--playground",
  antd: { url: "https://ant.design/components/time-picker" },
  hide: ["usage"],

  examples: [
    {
      component: KickOff,
      file: "antd-time-picker/KickOff.jsx",
      title: "Kick-off",
      caption:
        "Hours and minutes in 5-minute steps, as the match forms’ time columns run. The panel floats on the outlined surface; the picked hour and minute take the toned-down selected fill.",
    },
    {
      component: BroadcastWindow,
      file: "antd-time-picker/BroadcastWindow.jsx",
      title: "Start and end",
      caption:
        "When a match’s stream runs. Open it to see the outlined arrow under the field.",
    },
  ],

  adjustments: [
    {
      what: "Styled as Date Picker",
      change:
        "antd draws TimePicker with DatePicker’s tokens: it has no `TimePicker` token set of its own. Everything theme.js and Figma put under `components.TimePicker` is never read; what applies is DatePicker’s, below.",
      why: "antd 6.6.8 registers the picker styles once, as `DatePicker`. So a change meant for the time picker has to go on DatePicker.",
      source: "theme.js:120–122, 163–182 (TimePicker entries)",
    },
    {
      what: "Panel surface",
      change:
        "A 1px translucent outline and a faint two-part shadow (`boxShadowSecondary`); the range arrow gets the same outline (`boxShadowPopoverArrow`).",
      why: "One edge for every floating surface, on white and on dark pages alike.",
      source: "theme.js:131–158",
    },
    {
      what: "Panel colour (light)",
      change:
        "White (`#ffffff`), outlined, not Figma’s `#fafafa`, through DatePicker’s `colorBgElevated`.",
      why: "Floating surfaces sit on white in light mode.",
      source: "theme.js:163–182",
    },
    {
      what: "Selected hour and minute (dark)",
      change: "`controlItemBgActive` is `#29292e`, not Figma’s `#303036`.",
      why: "`#303036` read too light, near a hover.",
      source: "theme.js:303–311",
    },
    {
      what: "Field ground (dark)",
      change:
        "`#161617` at rest, through DatePicker’s `colorBgContainer`; `#181819` on hover and focus.",
      why: "Fields sit in the page rather than on it. The hover and focus copies aren’t moved (see Defects).",
      source: "theme.js:223–233",
    },
    {
      what: "Field text on iPhone and iPad",
      change: "16px there (`.ant-picker-input > input`).",
      why: "iOS zooms into a field under 16px and doesn’t zoom back out.",
      source: "globals.css:44–59",
    },
  ],

  variants: {
    notApplicable:
      "The app has no TimePicker: its time columns appear only inside Date Picker’s `showTime` (2 call sites; see [Date Picker](/docs/antd-date-picker)). For its variants, see the antd docs (linked above).",
  },
  states: {
    notApplicable:
      "No call site. For its states, see the antd docs (linked above).",
  },

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for TimePicker; its words (Select time, Now, OK) are antd’s English, unchanged.",
  },

  accessibility: [
    "The field is a text input, named by its label (`htmlFor` and `id`, or `aria-labelledby` on a range). People can type a time as well as pick one.",
    "The columns are lists of plain items that can’t be focused (axe: scrollable-region-focusable): picking from them takes a pointer; the keyboard types into the field. antd’s.",
    "The picked cells are `colorText` on `#29292e` (dark) and on `#f4f4f4` (light), well over AA. axe finds no contrast failures on this page.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "controlItemBgActive",
          kind: "component",
          component: "DatePicker",
          controls: "The picked hour and minute.",
        },
        {
          name: "colorBgElevated",
          kind: "component",
          component: "DatePicker",
          controls: "The panel.",
        },
        {
          name: "colorBgContainer",
          kind: "component",
          component: "DatePicker",
          controls: "The field.",
        },
        {
          name: "colorPrimary",
          kind: "global",
          controls: "The OK button.",
        },
      ],
    },
    {
      group: "Surface",
      items: [
        {
          name: "boxShadowSecondary",
          kind: "global",
          controls: "The panel’s outline and shadow.",
        },
        {
          name: "boxShadowPopoverArrow",
          kind: "global",
          controls: "The range arrow’s outline.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "antd-date-picker",
      when: "A day and a time together: the app’s match forms use its `showTime`.",
    },
    {
      slug: "input-field",
      when: "The label, help and error around it.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, applyAdjustments, toneDownSelected)",
    "src/app/globals.css",
    "tokens/light.json, tokens/dark.json (Figma’s TimePicker and DatePicker values)",
    "node_modules/antd/es/time-picker, node_modules/antd/es/date-picker/style (styles registered as DatePicker)",
    "src/stories/TimePicker.stories.jsx",
    "Call sites: none in src/app, src/components or src/data",
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [
    "theme.js sets `components.TimePicker` (range tokens at :120–122, light surface at :163–182), and Figma exports a TimePicker set, but antd has no TimePicker token namespace: the values that show are DatePicker’s. They agree today, so nothing looks wrong.",
  ],
  guessed: [],
  defects: [
    "The panel’s confirm button reads “OK”, against theme.js:341–342. Smallest fix: `DatePicker: { ...enUS.DatePicker, lang: { ...enUS.DatePicker.lang, ok: 'Done' } }` in theme.js’s `locale`, which TimePicker reads too.",
    "Dark: the field steps from `#161617` to `#181819` on hover and focus (DatePicker’s `hoverBg` and `activeBg` aren’t moved). Smallest fix: at theme.js:229–231, move them too.",
  ],
};

export default entry;
