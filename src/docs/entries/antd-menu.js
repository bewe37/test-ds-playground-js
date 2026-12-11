import Navigation from "../examples/antd-menu/Navigation";

const entry = {
  slug: "antd-menu",
  name: "Menu",
  description:
    "Lists the places or actions someone can pick from, and marks the one they’re on.",
  import: "import { Menu } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-navigation-menu--playground",
  antd: { url: "https://ant.design/components/menu" },
  hide: ["usage"],

  examples: [
    {
      component: Navigation,
      file: "antd-menu/Navigation.jsx",
      title: "Navigation",
      caption:
        "Inline, with Tags as a submenu. `theme` follows the page’s mode, as the Sidebar passes it: in dark mode the menu is antd’s dark theme. Rows are 38px with 2px between.",
    },
  ],

  adjustments: [
    {
      what: "Row height and gap",
      change:
        "`itemHeight` is 38 and `itemMarginBlock` 2: a row every 42px. Figma has 40 and 4 (48).",
      why: "So the navigation reads as a list rather than a stack of buttons.",
      source: "theme.js:214–216",
    },
    {
      what: "Item colour (light)",
      change:
        "`itemColor` and `subMenuItemSelectedColor` are `#737373`, up from Figma’s `#595959`.",
      why: "`#595959` competed with the selected item. The neutral scale jumps from there to `#a8a8a8`, too faint for labels; `#737373` is the lightest grey that still passes AA on white (4.7:1).",
      source: "theme.js:193–198",
    },
    {
      what: "Dark menu’s ground",
      change:
        "`darkItemBg` is `#0c0c0e`, the layout colour (`#101012`) a quarter of the way to black. Figma has `#101012`.",
      why: "The sidebar sits a step under the page beside it, which takes the layout colour itself (Layout’s `bodyBg`).",
      source: "theme.js:218–221",
    },
    {
      what: "Selected and pressed fill (light theme, dark mode)",
      change:
        "`itemSelectedBg` and `itemActiveBg` are `#29292e`, down from `#303036`. The dark theme’s own `darkItemSelectedBg` (`#262626`) is untouched.",
      why: "`#303036` read too light, near a hover. This one is close to the sidebar’s selected `#262626`.",
      source: "theme.js:303–311",
    },
    {
      what: "Submenu flyouts",
      change:
        "Light’s `colorBgElevated` is white, not Figma’s `#fafafa`, and flyouts take the 1px translucent outline and faint shadow every floating surface has (`boxShadowSecondary`), not antd’s three-layer shadow.",
      why: "Floating surfaces sit on white, outlined, in light mode; the outline tints whatever is behind it, so it reads as an edge in both modes.",
      source: "theme.js:137–152, 163–182",
    },
    {
      what: "Long press and taps",
      change:
        'A menu item’s words can’t be selected or called out with a long press, and taps on `role="menuitem"` fire at once (no double-tap zoom).',
      why: "On a phone it’s a control, not text; controls give their own pressed state.",
      source: "globals.css:22–42",
    },
  ],

  variants: [
    {
      axis: "mode",
      values: [
        {
          value: "inline",
          job: "The Sidebar’s navigation and its bottom items; submenus open in place. 2 call sites (Sidebar.jsx:632, 662).",
        },
        {
          value: "vertical",
          job: "Overflow Menu’s action sheet on a phone (OverflowMenu.jsx:81). 1 call site.",
        },
      ],
    },
    {
      axis: "theme",
      values: [
        {
          value: "light",
          job: "The default; the Sidebar in light mode and the action sheet in both.",
        },
        {
          value: "dark",
          job: "The Sidebar in dark mode: it passes `theme={mode}` (Sidebar.jsx:634).",
        },
      ],
    },
    {
      axis: "inlineCollapsed",
      values: [
        {
          value: "true",
          job: "The Sidebar as a rail: icons only, submenus open as flyouts. 2 call sites, both in Sidebar.",
        },
      ],
    },
    {
      axis: "selectable",
      values: [
        {
          value: "false",
          job: "Items that run an action rather than mark a place: the Sidebar’s bottom items and the action sheet. 2 call sites.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Selected",
      does: "The page someone is on: the item takes the selected fill and full-strength text. Pressing it again does nothing new.",
    },
    {
      name: "Hover and pressed",
      does: "Can be picked; the row takes the hover fill.",
    },
    {
      name: "Submenu open",
      does: "Its items show under it (inline) or beside it (collapsed, as a flyout).",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Menu.",
  },

  accessibility: [
    'antd renders a `ul` with `role="menu"`; each item is a `li` with `role="menuitem"`, and a submenu’s title has `aria-expanded`.',
    'Keys, measured on this page: the menu is one stop in the tab order (`tabindex="0"` on the `ul`, `-1` on each item); the arrow keys move between items and Enter picks one.',
    "Its name: wrap navigation in a `nav` with an `aria-label` (“Main”), as the example does.",
    "Light’s item text is `#737373` on white (4.7:1); dark’s is `#a8a8a8` on `#0c0c0e` (8.2:1).",
    "The default light theme in dark mode doesn’t read (see Defects): pass `theme={mode}`, as the Sidebar does.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "itemColor",
          kind: "component",
          component: "Menu",
          controls: "An item’s words and icon.",
        },
        {
          name: "subMenuItemSelectedColor",
          kind: "component",
          component: "Menu",
          controls: "The title of a submenu holding the selected item.",
          from: "itemColor in light",
        },
        {
          name: "itemSelectedBg",
          kind: "component",
          component: "Menu",
          controls: "The selected item’s fill (light theme).",
        },
        {
          name: "itemActiveBg",
          kind: "component",
          component: "Menu",
          controls: "A pressed item’s fill (light theme).",
        },
        {
          name: "darkItemBg",
          kind: "component",
          component: "Menu",
          controls: "The dark theme’s ground.",
          from: "colorBgLayout a quarter of the way to black",
        },
        {
          name: "darkItemColor",
          kind: "component",
          component: "Menu",
          controls: "An item’s words in the dark theme.",
        },
        {
          name: "darkItemSelectedBg",
          kind: "component",
          component: "Menu",
          controls: "The selected item’s fill in the dark theme.",
        },
        {
          name: "colorBgElevated",
          kind: "component",
          component: "Menu",
          controls: "A submenu flyout’s surface.",
        },
      ],
    },
    {
      group: "Size",
      items: [
        {
          name: "itemHeight",
          kind: "component",
          component: "Menu",
          controls: "A row’s height.",
        },
        {
          name: "itemMarginBlock",
          kind: "component",
          component: "Menu",
          controls: "The space above and below each row.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "sidebar",
      when: "The app’s navigation: it wraps two inline Menus with the tenant, the account row and a rail, and Sidebar.css adds its own spacing. Use Sidebar for app navigation, not a Menu of your own.",
    },
    {
      slug: "overflow-menu",
      when: "A row’s or page’s actions: a dropdown on a wide screen, a Menu in an action sheet on a phone.",
    },
    {
      slug: "antd-dropdown",
      when: "A menu that opens from a button. It has its own tokens (Dropdown), not Menu’s.",
    },
    {
      slug: "antd-segmented",
      when: "Two to four views of the same thing, side by side.",
    },
  ],

  sources: [
    "src/theme.js (applyFloatingSurfaces, applyAdjustments, toneDownSelected)",
    "src/app/globals.css",
    "tokens/light.json, tokens/dark.json (Figma’s Menu values)",
    "node_modules/antd/es/menu/style (which tokens the menu reads)",
    "src/stories/Menu.stories.jsx",
    "src/components/Sidebar/Sidebar.jsx, src/components/OverflowMenu/OverflowMenu.jsx",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [],
  guessed: [],
  defects: [
    "The default (light) theme in dark mode is unreadable: Figma’s dark export gives `itemColor` `#303036` on `itemBg` `#181819` (1.35:1) and `itemSelectedColor` `#151515` on `#29292e` (1.26:1), and theme.js leaves them. The app never shows it (the Sidebar passes `theme={mode}`; Overflow Menu sets `itemColor` to `colorText`). Smallest fix: in theme.js, for dark, set Menu’s `itemColor` and `subMenuItemSelectedColor` to its `darkItemColor` (`#a8a8a8`) and `itemSelectedColor` to `colorText`. Computed from the live theme values, not shown on this page.",
    "The dark theme’s open submenu is navy: `darkSubMenuItemBg` is `#000c17` and `darkPopupBg` (a collapsed menu’s flyout) `#001529`, antd’s defaults left in Figma’s export. Open Tags in the example, in dark mode, to see it. The Sidebar sets both in its own `ConfigProvider` (Sidebar.jsx:616–630). Smallest fix: in theme.js, set Menu’s `darkSubMenuItemBg` to `darkItemBg` and `darkPopupBg` to dark’s `colorBgElevated`, as the Sidebar does.",
  ],
};

export default entry;
