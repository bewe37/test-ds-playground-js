import Default from "../examples/antd-time-picker/Default";
import Range from "../examples/antd-time-picker/Range";
import HoursAndMinutes from "../examples/antd-time-picker/HoursAndMinutes";
import TwelveHour from "../examples/antd-time-picker/TwelveHour";
import MinuteStep from "../examples/antd-time-picker/MinuteStep";
import Invalid from "../examples/antd-time-picker/Invalid";
import Disabled from "../examples/antd-time-picker/Disabled";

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
      component: Default,
      file: "antd-time-picker/Default.jsx",
      title: "Default",
      caption:
        "Hours, minutes and seconds. Open it: the panel floats on the outlined surface, and the picked hour and minute take the toned-down selected fill.",
    },
    {
      component: Range,
      file: "antd-time-picker/Range.jsx",
      title: "Range",
      caption:
        "`TimePicker.RangePicker`: a start and an end time in one field. Open it to see the outlined arrow under the field.",
      shows: { axis: "picker", value: "TimePicker.RangePicker" },
    },
    {
      component: HoursAndMinutes,
      file: "antd-time-picker/HoursAndMinutes.jsx",
      title: "Hours and minutes",
      caption: '`format="HH:mm"`: no seconds, in the field or the panel.',
      shows: { axis: "format", value: '"HH:mm"' },
    },
    {
      component: TwelveHour,
      file: "antd-time-picker/TwelveHour.jsx",
      title: "12-hour",
      caption: "`use12Hours`: hours 1 to 12 and an AM/PM column.",
      shows: { axis: "use12Hours", value: "true" },
    },
    {
      component: MinuteStep,
      file: "antd-time-picker/MinuteStep.jsx",
      title: "Minute step",
      caption:
        "`minuteStep={5}`: the minutes column offers every fifth minute only.",
      shows: { axis: "minuteStep", value: "5" },
    },
    {
      component: Invalid,
      file: "antd-time-picker/Invalid.jsx",
      title: "Invalid",
      caption: '`status="error"`: still usable; the border turns red.',
      shows: { state: "Error" },
    },
    {
      component: Disabled,
      file: "antd-time-picker/Disabled.jsx",
      title: "Disabled",
      caption: "`disabled`: can’t be opened or typed in; greyed.",
      shows: { state: "Disabled" },
    },
  ],

  adjustments: [
    {
      what: "Styled as Date Picker",
      change:
        "antd draws TimePicker with DatePicker’s tokens: it has no `TimePicker` token set of its own. Everything theme.js and Figma put under `components.TimePicker` is never read; what applies is DatePicker’s, below.",
      why: "antd 6.6.8 registers the picker styles once, as `DatePicker`. So a change meant for the time picker has to go on DatePicker.",
      source: "theme.js:136–138, 189–208 (TimePicker entries)",
    },
    {
      what: "Panel surface",
      change:
        "A 1px translucent outline and a faint two-part shadow (`boxShadowSecondary`); the range arrow gets the same outline (`boxShadowPopoverArrow`).",
      why: "One edge for every floating surface, on white and on dark pages alike.",
      source: "theme.js:155–182",
    },
    {
      what: "Panel colour (light)",
      change:
        "White (`#ffffff`), outlined, not Figma’s `#fafafa`, through DatePicker’s `colorBgElevated`.",
      why: "Floating surfaces sit on white in light mode.",
      source: "theme.js:189–208",
    },
    {
      what: "Selected hour and minute (dark)",
      change: "`controlItemBgActive` is `#29292e`, not Figma’s `#303036`.",
      why: "`#303036` read too light, near a hover.",
      source: "theme.js:329–337",
    },
    {
      what: "Field ground (dark)",
      change:
        "`#161617` at rest, through DatePicker’s `colorBgContainer`; `#181819` on hover and focus.",
      why: "Fields sit in the page rather than on it. The hover and focus copies aren’t moved (see Defects).",
      source: "theme.js:249–259",
    },
    {
      what: "Field text on iPhone and iPad",
      change: "16px there (`.ant-picker-input > input`).",
      why: "iOS zooms into a field under 16px and doesn’t zoom back out.",
      source: "globals.css:44–59",
    },
  ],

  variants: [
    {
      axis: "picker",
      values: [
        { value: "TimePicker (default)", job: "One time of day." },
        {
          value: "TimePicker.RangePicker",
          job: "A start and an end time in one field, with an arrow under the side being picked.",
        },
      ],
    },
    {
      axis: "format",
      values: [
        {
          value: '"HH:mm:ss" (default)',
          job: "Hours, minutes and seconds: a column for each.",
        },
        {
          value: '"HH:mm"',
          job: "Hours and minutes: no seconds column. What the app’s match forms use, in Date Picker’s `showTime` (NewMatchWizard.jsx:213, MatchSettings.jsx:157).",
        },
      ],
    },
    {
      axis: "use12Hours",
      values: [
        {
          value: "true",
          job: 'Hours 1 to 12 and an AM/PM column; pair it with a format such as `"h:mm a"`.',
        },
      ],
    },
    {
      axis: "minuteStep",
      values: [
        {
          value: "5",
          job: "The minutes column offers every fifth minute only, as the app’s match forms do (in Date Picker’s `showTime`). `hourStep` and `secondStep` do the same for theirs.",
        },
      ],
    },
  ],
  states: [
    {
      name: "Open",
      does: "The panel’s columns scroll; picking an hour, a minute and a second, then OK, sets the time. People can type in the field too.",
    },
    {
      name: "Error",
      does: '`status="error"`: still usable; the border turns red.',
    },
    {
      name: "Disabled",
      does: "`disabled`: can’t be opened or typed in; greyed.",
    },
  ],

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
    "src/stories/TimePicker.stories.jsx (AllVariants: HH:mm, 12-hour, 15-minute steps, RangePicker, error, disabled; also variant and size, not shown here)",
    "node_modules/antd/es/time-picker/index.d.ts (antd 6.6.8’s props). Variants and states are antd’s own: the app has no TimePicker",
    "Call sites: none in src/app, src/components or src/data",
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [
    "theme.js sets `components.TimePicker` (range tokens at :120–122, light surface at :163–182), and Figma exports a TimePicker set, but antd has no TimePicker token namespace: the values that show are DatePicker’s. They agree today, so nothing looks wrong.",
  ],
  guessed: [],
  defects: [
    "The panel’s confirm button reads “OK”, against theme.js:367–368. Smallest fix: `DatePicker: { ...enUS.DatePicker, lang: { ...enUS.DatePicker.lang, ok: 'Done' } }` in theme.js’s `locale`, which TimePicker reads too.",
    "Dark: the field steps from `#161617` to `#181819` on hover and focus (DatePicker’s `hoverBg` and `activeBg` aren’t moved). Smallest fix: at theme.js:255–257, move them too.",
  ],
};

export default entry;
