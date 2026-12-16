import Default from "../examples/antd-date-picker/Default";
import WithTime from "../examples/antd-date-picker/WithTime";
import Range from "../examples/antd-date-picker/Range";

const entry = {
  slug: "antd-date-picker",
  name: "Date Picker",
  description:
    "Sets a day, a day and a time, or a range of days, picked from a calendar or typed.",
  import: "import { DatePicker } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-datepicker--playground",
  antd: { url: "https://ant.design/components/date-picker" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-date-picker/Default.jsx",
      title: "Default",
      caption:
        "A day, picked or typed. The calendar floats on the outlined surface.",
    },
    {
      component: WithTime,
      file: "antd-date-picker/WithTime.jsx",
      title: "With time",
      caption:
        "`showTime`: the day, then the time in 5-minute steps, as New match and a match’s Settings set it. The picked hour and minute take the toned-down selected fill.",
      shows: { axis: "showTime", value: "{ format: 'HH:mm', minuteStep: 5 }" },
    },
    {
      component: Range,
      file: "antd-date-picker/Range.jsx",
      title: "Range",
      caption:
        "`DatePicker.RangePicker`: a start and an end day. The days between take the toned-down selected fill.",
      shows: { axis: "DatePicker.RangePicker", value: "RangePicker" },
    },
  ],

  adjustments: [
    {
      what: "Panel surface",
      change:
        "A 1px translucent outline and a faint two-part shadow (`boxShadowSecondary`), not antd’s heavy three-layer shadow. Outline 12% black (light), 10% white (dark).",
      why: "One edge for every floating surface: it tints whatever is behind it, so the panel reads as lifted on both white and dark pages.",
      source: "theme.js:155–176",
    },
    {
      what: "Range arrow",
      change:
        "The arrow under a range field gets the same 1px outline (`boxShadowPopoverArrow`), so it joins the panel’s edge.",
      why: "antd shadows the arrow; with the shadow gone, a ring on the rotated square traces its two edges instead.",
      source: "theme.js:180–182",
    },
    {
      what: "Panel colour (light)",
      change:
        "`colorBgElevated` is white (`#ffffff`), outlined, not Figma’s `#fafafa`.",
      why: "Floating surfaces sit on white in light mode. Figma sets the colour per component, so DatePicker’s copy is overridden by name.",
      source: "theme.js:189–208",
    },
    {
      what: "Selected fill (dark)",
      change:
        "`cellActiveWithRangeBg` and `controlItemBgActive` are `#29292e`, not Figma’s `#303036`: the days inside a range and the picked hour and minute.",
      why: "`#303036` read too light, near a hover. A step darker sits close to the sidebar’s own selected `#262626`.",
      source: "theme.js:329–337",
    },
    {
      what: "Range hover and edge",
      change:
        "`cellHoverWithRangeBg` is `controlItemBgHover` and `cellRangeBorderColor` is `colorBorder`, replacing Figma’s leftover antd blues (`#cbe0fd`, `#82b4f9`). In antd 6.6.8 no style reads either token, so this has no visible effect.",
      why: "The blues were antd defaults left in Figma for hover and range states; the neutral pair matches the rest of the theme.",
      source: "theme.js:136–138",
    },
    {
      what: "Field ground (dark)",
      change:
        "DatePicker’s own copy of `colorBgContainer` goes from `#181819` to `#161617`, like every card and input. Its `hoverBg` and `activeBg` stay `#181819`.",
      why: "Fields sit in the page (`#101012`) rather than on it. The hover and focus copies aren’t caught (see Defects).",
      source: "theme.js:249–259",
    },
    {
      what: "Field text on iPhone and iPad",
      change: "The field’s text is 16px there (`.ant-picker-input > input`).",
      why: "iOS zooms into a field under 16px and doesn’t zoom back out. Android and desktop keep 14px.",
      source: "globals.css:44–59",
    },
    {
      what: "Inside a table’s date filter",
      change:
        "In `.table-date-range-filter`, the range field is full width and its calendar sits in the flow under it, in the filter dropdown’s surface: no position, arrow, background or shadow of its own.",
      why: "One surface rather than a second popup below the first, and the calendar opens with the dropdown in one click.",
      source: "table.css:65–92",
    },
  ],

  variants: [
    {
      axis: "showTime",
      values: [
        {
          value: "{ format: 'HH:mm', minuteStep: 5 }",
          job: "A match’s date and kick-off, as `MMM D, YYYY HH:mm`. 2 call sites (NewMatchWizard.jsx:211, MatchSettings.jsx:155).",
        },
        {
          value: "not set",
          job: "A day only, as `MMM D, YYYY`: a date tag on a match (TagFields.jsx:67).",
        },
      ],
    },
    {
      axis: "DatePicker.RangePicker",
      values: [
        {
          value: "RangePicker",
          job: "Two days: the Matches table’s Date filter (matches.jsx:186). 1 call site.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Empty",
      does: "Shows its placeholder; on New match, “Today, if left empty” (NewMatchWizard.jsx:215).",
    },
    {
      name: "Open",
      does: "The panel is showing; pick a day (and a time, then OK), or type in the field.",
    },
    {
      name: "Hover and focus",
      does: "The border darkens (light) or lightens (dark). In dark mode the ground also steps from `#161617` to `#181819`.",
    },
    {
      name: "No clear",
      does: "`allowClear={false}` on a match’s Settings, where a match always has a date (MatchSettings.jsx:159).",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for DatePicker; its words (Now, OK, Select date) are antd’s English, unchanged.",
  },

  accessibility: [
    "The field is a text input, named by its label: the app ties each to an Input Field label with `htmlFor` and `id`. People can type a date as well as pick one.",
    "In the panel, the header buttons have names (“Previous month”, “Choose a year”) and the days are a table. The time columns are lists that can’t be focused (axe: scrollable-region-focusable, antd’s).",
    "Days from the months either side are `colorTextDisabled`: 2.4:1 on white (light) and 3.1:1 on `#151516` (dark), under AA. antd’s defaults are fainter still, so this isn’t the theme’s.",
    "axe also flags the month and year buttons, whose names (“Choose a month”) don’t include their words (“Mar”): antd’s.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "cellActiveWithRangeBg",
          kind: "component",
          component: "DatePicker",
          controls: "The days inside a range.",
          from: "Figma’s `#303036`, toned down in dark",
        },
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
          from: "colorBgContainer (light)",
        },
        {
          name: "colorBgContainer",
          kind: "component",
          component: "DatePicker",
          controls: "The field.",
        },
        {
          name: "hoverBg",
          kind: "component",
          component: "DatePicker",
          controls: "The field under the pointer.",
        },
        {
          name: "cellHoverWithRangeBg",
          kind: "component",
          component: "DatePicker",
          controls: "Nothing in antd 6.6.8.",
          from: "controlItemBgHover",
        },
        {
          name: "colorPrimary",
          kind: "global",
          controls: "The picked day and the OK button.",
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
      slug: "input-field",
      when: "The label, help and error around it (every call site sits in one), and free text, which shares its padding and ground.",
    },
    {
      slug: "data-table",
      when: "Its Date column filters by a range picked here.",
    },
    {
      slug: "antd-time-picker",
      when: "A time of day with no date.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, applyAdjustments, toneDownSelected, locale)",
    "src/app/globals.css, src/table.css",
    "tokens/light.json, tokens/dark.json (Figma’s DatePicker values)",
    "node_modules/antd/es/date-picker/style (which tokens antd 6.6.8 reads)",
    "src/stories/DatePicker.stories.jsx",
    "Call sites: NewMatchWizard.jsx:211, MatchSettings.jsx:155, TagFields.jsx:67, src/data/matches.jsx:186",
    "Measured on this page: computed colours, axe (dark and light)",
  ],
  conflicts: [
    "theme.js:367–368 says no button is labelled in capitals (“OK”), but the locale leaves DatePicker’s alone: with `showTime` (2 call sites) the panel’s confirm button reads “OK”.",
  ],
  guessed: [],
  defects: [
    "The panel’s confirm button reads “OK” (see Conflicts). Smallest fix: in theme.js’s `locale`, add `DatePicker: { ...enUS.DatePicker, lang: { ...enUS.DatePicker.lang, ok: 'Done' } }`.",
    "Dark: the field’s ground is `#161617` at rest but `#181819` on hover and focus, because only `colorBgContainer` is moved and DatePicker’s `hoverBg` and `activeBg` copies stay Figma’s. Smallest fix: at theme.js:255–257, move `hoverBg` and `activeBg` too when they equal the old container colour.",
  ],
};

export default entry;
