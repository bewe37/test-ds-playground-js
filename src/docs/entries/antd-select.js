import Default from "../examples/antd-select/Default";
import Multiple from "../examples/antd-select/Multiple";
import Tags from "../examples/antd-select/Tags";
import WithSearch from "../examples/antd-select/WithSearch";
import Filled from "../examples/antd-select/Filled";
import WithPrefix from "../examples/antd-select/WithPrefix";
import AllowClear from "../examples/antd-select/AllowClear";
import Invalid from "../examples/antd-select/Invalid";
import Disabled from "../examples/antd-select/Disabled";

const entry = {
  slug: "antd-select",
  name: "Select",
  description:
    "Picks one value, or several, from a fixed list: the dataset a match is coded in, an export’s bitrate, the order clips are sorted in.",
  import: "import { Select } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-data-entry-select--playground",
  antd: { url: "https://ant.design/components/select" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-select/Default.jsx",
      title: "Default",
      caption:
        "One value from a short list. Open it: the list sits on white in light mode, options at the body size, and the picked one keeps the others’ weight, with 4px between options.",
    },
    {
      component: Multiple,
      file: "antd-select/Multiple.jsx",
      title: "Multiple",
      caption:
        '`mode="multiple"`: several values from the list, kept as chips.',
      shows: { axis: "mode", value: "multiple" },
    },
    {
      component: Tags,
      file: "antd-select/Tags.jsx",
      title: "Tags",
      caption:
        '`mode="tags"`: values typed and kept as chips, with no list (`open={false}`, no arrow), as the app’s option editors do.',
      shows: { axis: "mode", value: "tags" },
    },
    {
      component: WithSearch,
      file: "antd-select/WithSearch.jsx",
      title: "With search",
      caption:
        "`showSearch`: typing filters a long list by the options’ labels.",
      shows: { axis: "showSearch", value: "{ optionFilterProp: 'label' }" },
    },
    {
      component: Filled,
      file: "antd-select/Filled.jsx",
      title: "Filled",
      caption: '`variant="filled"`: a tinted ground and no border.',
      shows: { axis: "variant", value: "filled" },
    },
    {
      component: WithPrefix,
      file: "antd-select/WithPrefix.jsx",
      title: "With prefix",
      caption:
        "`prefix`: words in the field, before the value, that say what it is.",
      shows: { axis: "prefix", value: "text" },
    },
    {
      component: AllowClear,
      file: "antd-select/AllowClear.jsx",
      title: "Allow clear",
      caption:
        "`allowClear`: a cross on hover empties the field, back to its placeholder.",
      shows: { state: "Cleared" },
    },
    {
      component: Invalid,
      file: "antd-select/Invalid.jsx",
      title: "Invalid",
      caption: '`status="error"`: still usable; the border turns red.',
      shows: { state: "Error" },
    },
    {
      component: Disabled,
      file: "antd-select/Disabled.jsx",
      title: "Disabled",
      caption: "`disabled`: can’t be opened or focused; greyed.",
      shows: { state: "Disabled" },
    },
  ],

  adjustments: [
    {
      what: "Option text size",
      change: "`optionFontSize` is `fontSize`, 14.",
      why: "Figma’s export gave it the font’s name, “Inter”. It’s fixed in Figma but not yet re-exported.",
      source: "theme.js:121–123",
    },
    {
      what: "Picked option’s weight",
      change:
        "`optionSelectedFontWeight` is `normal`, not Figma’s and antd’s 600.",
      why: "The tick and the fill already mark it.",
      source: "theme.js:121–123",
    },
    {
      what: "Picked option’s fill (dark)",
      change:
        "`optionSelectedBg` and `controlItemBgActive` are `#29292e`, down from Figma’s `#303036`.",
      why: "`#303036` read too light, close to a hover. `#29292e` is a step darker, near the sidebar’s own selected fill.",
      source: "theme.js:329–337",
    },
    {
      what: "Picked option on hover",
      change:
        "`controlItemBgActiveHover` is the picked fill (`#f4f4f4` light, `#29292e` dark), not Figma’s `#bae0ff` and `#112545`.",
      why: "Those are antd’s default blues, left in Figma. Hovering the picked option keeps its neutral fill.",
      source: "theme.js:125–127",
    },
    {
      what: "List surface (light)",
      change:
        "`colorBgElevated` is white (`#ffffff`), not Figma’s grey `#fafafa`.",
      why: "Light mode’s floating surfaces sit on white, framed by their outline, rather than on a grey.",
      source: "theme.js:189–208",
    },
    {
      what: "List outline and shadow (shared)",
      change:
        "`boxShadowSecondary` is a 1px translucent outline (12% black light, 10% white dark) over a tight contact shadow and a soft wide one, in place of antd’s three-layer shadow.",
      why: "Every floating surface has the same edge. The outline is translucent, so it tints what’s behind it and reads as an edge.",
      source: "theme.js:155–176",
    },
    {
      what: "Space between options",
      change:
        "Each option has a 2px transparent border above and below (4px between two), its fill inside it, and its corner radius grows by 2px to keep 4px on the fill. The list’s padding shrinks by the same 2px.",
      why: "The options are measured for virtual scrolling, so the gap can’t be a margin.",
      source: "floating.css:44–56",
    },
    {
      what: "Filled ground (light)",
      change:
        "`colorFillTertiary`, a filled select’s ground, is 5% black, up from Figma’s 4%.",
      why: "Greys at 4% faded into white. 5% reads, and stays a step under the 6% hover.",
      source: "theme.js:228–237",
    },
    {
      what: "Text size on iPhone and iPad (shared)",
      change:
        "Where `-webkit-touch-callout` is supported (iOS Safari only), the value, the placeholder and the search text are 16px. A multiple select’s chips keep 14px.",
      why: "iOS zooms into a field whose text is under 16px, and doesn’t zoom back out. Chips are picks, not the typed value.",
      source: "globals.css:44–64",
    },
  ],

  variants: [
    {
      axis: "mode",
      values: [
        {
          value: "single",
          job: "The default: one value.",
        },
        {
          value: "multiple",
          job: "Several values from the list, as chips: the teams a match has. 2 call sites, one of them only when its field takes several (MatchPagePreview.jsx:56).",
        },
        {
          value: "tags",
          job: "Values typed and kept as chips, such as a list field’s options. 4 call sites, 2 of them with no list (`open={false}`, `suffixIcon={null}`).",
        },
      ],
    },
    {
      axis: "showSearch",
      values: [
        {
          value: "{ optionFilterProp: 'label' }",
          job: "Long lists (datasets, matches, code sets) filter as you type. 7 call sites.",
        },
      ],
    },
    {
      axis: "variant",
      values: [
        { value: "outlined", job: "The default." },
        {
          value: "filled",
          job: "A coding page’s state values (CodingPage.jsx:940). 1 call site.",
        },
      ],
    },
    {
      axis: "prefix",
      values: [
        {
          value: "text",
          job: "Names the value in the field itself: “Sort:” in the playlist panel (PlaylistPanel.jsx:736). 1 call site.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Open",
      does: "Arrow keys move through the options, Enter picks one, Escape closes the list. With `showSearch`, typing filters it.",
    },
    {
      name: "Cleared",
      does: "With `allowClear`, a cross on hover empties it, back to its placeholder (“None”, “Any”). 7 call sites.",
    },
    {
      name: "Error",
      does: "Still usable; the border turns red. Used when no dataset is picked yet (NewMatchWizard.jsx:191). 1 call site.",
    },
    {
      name: "Disabled",
      does: "Can’t be opened or focused; greyed. A match’s dataset once it’s created (MatchSettings.jsx:152), and a field that waits for another (MatchPagePreview.jsx:56). 2 call sites.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Select.",
  },

  accessibility: [
    "A `combobox` with a `listbox` popup. Arrow keys move through the options, Enter picks one, Escape closes it.",
    "Its name comes from a `label` (`htmlFor` its `id`, or a wrapping `label`) or an `aria-label`. Every one of the app’s 30 call sites is named one of these ways.",
    "The picked option is marked by a tick and a fill, and by `aria-selected`, not by weight.",
    "axe fails the placeholder in both modes: `#656565` on `#181819` in dark (3.0:1) and `#a8a8a8` on white in light (2.4:1), under AA’s 4.5:1 (see Defects). Nothing else fails.",
  ],

  tokens: [
    {
      group: "List",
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
          controls: "An option’s text size.",
          from: "fontSize",
        },
        {
          name: "optionSelectedFontWeight",
          kind: "component",
          component: "Select",
          controls: "The picked option’s weight.",
        },
        {
          name: "optionSelectedBg",
          kind: "component",
          component: "Select",
          controls: "The picked option’s fill.",
          from: "Figma’s `#303036`, a step darker in dark mode",
        },
        {
          name: "optionActiveBg",
          kind: "component",
          component: "Select",
          controls: "A hovered or keyboard-active option’s fill.",
        },
        {
          name: "controlItemBgActiveHover",
          kind: "global",
          controls: "The picked option’s fill while hovered.",
          from: "controlItemBgActive",
        },
      ],
    },
    {
      group: "Field",
      items: [
        {
          name: "selectorBg",
          kind: "component",
          component: "Select",
          controls: "An outlined field’s ground.",
        },
        {
          name: "colorFillTertiary",
          kind: "component",
          component: "Select",
          controls: "A filled field’s ground.",
          from: "Figma’s 4%, a step firmer (5%) in light mode",
        },
        {
          name: "multipleItemBg",
          kind: "component",
          component: "Select",
          controls: "A chip’s fill, in multiple and tags modes.",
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
      slug: "input-field",
      when: "To give a select its name, its “(Optional)”, and its error or note.",
    },
    {
      slug: "antd-auto-complete",
      when: "Any text is allowed, and the list only suggests.",
    },
    {
      slug: "antd-radio",
      when: "Two to four options that should all be in view.",
    },
    {
      slug: "antd-tree-select",
      when: "The options are nested.",
    },
    {
      slug: "dropdown",
      when: "A list of actions to run, not a value to keep.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, applyAdjustments, toneDownSelected)",
    "src/floating.css, src/app/globals.css",
    "tokens/light.json, tokens/dark.json (Figma’s Select values)",
    "src/stories/Select.stories.jsx",
    "node_modules/antd/es/select/style (dropdown.js, select-input.js, token.js: which token paints what)",
    "Call sites counted across src/app, src/components and src/data: 30",
    "Computed styles on this page in both modes, with the list open; axe-core on this page in both modes",
  ],
  conflicts: [],
  guessed: [],
  defects: [
    "Dark mode: the field’s ground is `#181819` (measured), not the `#161617` of an Input beside it. antd paints the field with `selectorBg`, which Figma’s export gives its own `#181819`; theme.js:255–257 only rewrites `colorBgContainer` keys, so the darker ground never reaches it (`clearBg` is the same). Smallest fix: in that loop, also rewrite `selectorBg` and `clearBg` when they equal the old container colour.",
    "The placeholder fails AA contrast: 3.0:1 dark, 2.4:1 light (axe). Smallest fix: `colorTextPlaceholder` of `#737373` in light (4.7:1, the grey theme.js:223 already uses) and `colorTextTertiary` (`#848484`, 4.7:1 on `#181819`) in dark.",
  ],
};

export default entry;
