import ClipActions from "../examples/antd-dropdown/ClipActions";
import PlaybackSpeed from "../examples/antd-dropdown/PlaybackSpeed";

const entry = {
  slug: "antd-dropdown",
  name: "Dropdown",
  description:
    "Opens a short menu of actions, or of choices, from the button it belongs to.",
  import: "import { Dropdown } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-navigation-dropdown--playground",
  antd: { url: "https://ant.design/components/dropdown" },
  hide: ["usage"],

  examples: [
    {
      component: ClipActions,
      file: "antd-dropdown/ClipActions.jsx",
      title: "Actions",
      caption:
        "Click the ⋯ button. Items sit 12px in from the menu’s edge. Delete is danger: in dark mode, a lighter red that reads on the menu. For a ⋯ menu in the app, use [Overflow Menu](/docs/overflow-menu), which wraps this.",
    },
    {
      component: PlaybackSpeed,
      file: "antd-dropdown/PlaybackSpeed.jsx",
      title: "A choice",
      caption:
        "As the player’s speed menu: the picked item keeps the selected fill, also under the pointer.",
    },
  ],

  adjustments: [
    {
      what: "Item inset",
      change:
        "`controlPaddingHorizontal` is `paddingXS`, 8, not Figma’s 12: items’ content sits 12px in from the menu’s edge (4px round the list, then 8px inside each item).",
      why: "Not antd’s 16px, so a short menu is no wider than it needs to be.",
      source: "theme.js:115–117",
    },
    {
      what: "Picked item under the pointer",
      change:
        "`controlItemBgActiveHover` is `controlItemBgActive` (`#f4f4f4` light, `#29292e` dark), not Figma’s `#bae0ff` and `#112545`.",
      why: "Those are antd’s default blue, left in Figma for hover states. The picked item keeps its neutral fill.",
      source: "theme.js:109–114",
    },
    {
      what: "Picked item’s fill (dark)",
      change: "`controlItemBgActive` is `#29292e`, not Figma’s `#303036`.",
      why: "`#303036` read too light, near a hover. A step darker is close to the sidebar’s own selected colour.",
      source: "theme.js:303–311, 319",
    },
    {
      what: "Danger items (dark)",
      change:
        "Danger text is `colorErrorTextHover`, `#e86e6b`, not `colorError`, `#d32029`. ConfigProvider’s `dropdown` adds the `floating-danger` class and `--floating-danger` variable; floating.css redefines `--ant-color-error` on the menu.",
      why: "`#d32029` manages 3.5:1 as text and 3.6:1 behind dark text on hover, short of AA’s 4.5:1; the lighter red passes both (6:1). A component-level `colorError` doesn’t reach it, since antd’s CSS variables read the global one.",
      source: "theme.js:358–368; floating.css:5–11",
    },
    {
      what: "Surface (light)",
      change:
        "`colorBgElevated` is `#ffffff`, not Figma’s `#fafafa`. Dark keeps `#151516`.",
      why: "In light mode floating surfaces sit on white, outlined, rather than on Figma’s grey.",
      source: "theme.js:163–181",
    },
    {
      what: "Outline and shadow",
      change:
        "`boxShadowSecondary` is a 1px outline (12% black light, 10% white dark), a tight contact shadow and a soft 12px one. With `arrow`, `boxShadowPopoverArrow` traces the arrow with the same 1px outline.",
      why: "Every floating surface shares one outline and shadow, lighter than antd’s three layers. The outline is translucent, so it reads as an edge on whatever is behind.",
      source: "theme.js:131–158",
    },
    {
      what: "Dividers at display scaling",
      change:
        "At 125%, 150% and 175% scaling a divider is exactly one screen pixel tall (0.8px, 2/3px, 4/7px).",
      why: "A 1px divider there lands on 1 or 2 screen pixels, so two dividers in one menu looked like different greys.",
      source: "floating.css:23–42",
    },
    {
      what: "Words not selectable",
      change:
        "`.ant-dropdown-menu-item` has `user-select: none` and `-webkit-touch-callout: none`, app-wide.",
      why: "A long press on a control shouldn’t select its words or pop up the link callout.",
      source: "globals.css:30–42",
    },
  ],

  variants: [
    {
      axis: "trigger",
      values: [
        {
          value: '["click"]',
          job: "13 of the 14 call sites. One of them is [Overflow Menu](/docs/overflow-menu), itself used at 15 call sites.",
        },
        {
          value: '["contextMenu"]',
          job: "A right-click on a timeline annotation, to delete it (Timeline.jsx:98).",
        },
      ],
    },
    {
      axis: "menu.selectable",
      values: [
        {
          value: "true",
          job: "The menu keeps a choice, shown by the selected fill: the player’s speed, size, hold and header menus and the timeline’s (6 call sites).",
        },
      ],
    },
    {
      axis: "item danger",
      values: [
        {
          value: "true",
          job: "The item destroys something: Delete, and Log out (useAccount.jsx:36). 14 items.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Closed",
      does: "Only its button shows. A click (or right-click, on the timeline) opens it.",
    },
    {
      name: "Open",
      does: "An item can be picked with the pointer or the arrow keys and Enter. A click outside or Escape closes it.",
    },
    {
      name: "Item hover",
      does: "The item under the pointer takes `controlItemBgHover`; a picked one keeps its selected fill.",
    },
    {
      name: "Item selected",
      does: "In a selectable menu, the current choice has the selected fill.",
    },
    {
      name: "Item disabled",
      does: "Greyed and can’t be picked: Delete a page when it’s the only one (CodingPage.jsx:1055).",
    },
  ],

  props: [
    {
      name: "classNames.root",
      type: "string",
      default: "floating-danger (dark)",
      description:
        "Dark mode only, from ConfigProvider’s `dropdown`: floating.css gives danger items the lighter red by it. Light sets nothing.",
    },
    {
      name: "styles.root",
      type: "CSSProperties",
      default: "{ '--floating-danger' } (dark)",
      description: "Dark mode only: the red danger items take, `#e86e6b`.",
    },
  ],

  accessibility: [
    'The menu is a `role="menu"` list of `menuitem`s, with dividers as `separator`s.',
    "Measured: Enter on the button opens it; Tab then moves into the menu, the arrow keys move between items, Enter picks one, and Escape closes it with focus back on the button. Arrow keys on the closed button don’t open it.",
    "antd sets no `aria-haspopup` or `aria-expanded` on the button. A picked item in a selectable menu has no `aria-checked`, so name the choice on the button, as the player’s speed menu does (“Playback speed, 1×”).",
    "Danger items pass AA in both modes: `#e86e6b` on `#151516` (6.0:1) and, hovered, `#101012` on `#e86e6b` (6.2:1) in dark; `#cf1322` on `#ffffff` and white on it (5.6:1) in light. Dark’s Figma red, `#d32029`, was 3.5:1 (see Prism adjustments).",
    "An icon-only button needs an `aria-label` that names the row: “More actions for Defence review”.",
    "axe, open, light and dark: no failures beyond the best-practice `region` rule (the menu renders at the end of the page, outside its landmarks).",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorBgElevated",
          kind: "component",
          component: "Dropdown",
          controls: "The menu’s background.",
          from: "colorBgContainer in light",
        },
        {
          name: "controlItemBgActive",
          kind: "component",
          component: "Dropdown",
          controls: "A picked item’s fill.",
        },
        {
          name: "controlItemBgActiveHover",
          kind: "component",
          component: "Dropdown",
          controls: "A picked item’s fill under the pointer.",
          from: "controlItemBgActive",
        },
        {
          name: "colorErrorTextHover",
          kind: "global",
          controls: "Danger items’ text in dark mode.",
        },
        {
          name: "boxShadowSecondary",
          kind: "global",
          controls: "The menu’s outline and shadow.",
        },
        {
          name: "boxShadowPopoverArrow",
          kind: "global",
          controls: "The arrow’s outline, with `arrow`. No call site sets it.",
        },
      ],
    },
    {
      group: "Size",
      items: [
        {
          name: "controlPaddingHorizontal",
          kind: "component",
          component: "Dropdown",
          controls: "An item’s side padding.",
          from: "paddingXS",
        },
      ],
    },
  ],

  related: [
    {
      slug: "overflow-menu",
      when: "The ⋯ More actions button on a row or card. It wraps Dropdown and turns into a sheet on a phone; use it rather than a bare Dropdown there.",
    },
    {
      slug: "antd-select",
      when: "Picking a value for a form field.",
    },
    {
      slug: "antd-menu",
      when: "The sidebar’s navigation, always on screen.",
    },
    {
      slug: "antd-popover",
      when: "Details or controls rather than a list.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, toneDownSelected, floatingConfigs)",
    "src/floating.css, src/app/globals.css",
    "src/app/providers.jsx:143 (ConfigProvider gets floatingConfigs)",
    "tokens/light.json, tokens/dark.json (Figma’s Dropdown values)",
    "src/stories/Dropdown.stories.jsx",
    "src/components/OverflowMenu/OverflowMenu.jsx",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
