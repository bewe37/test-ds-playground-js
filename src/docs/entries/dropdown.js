import Avatar from "../examples/dropdown/Avatar";
import Checkboxes from "../examples/dropdown/Checkboxes";
import CheckboxesWithIcons from "../examples/dropdown/CheckboxesWithIcons";
import Default from "../examples/dropdown/Default";
import Destructive from "../examples/dropdown/Destructive";
import DisabledItem from "../examples/dropdown/DisabledItem";
import Icons from "../examples/dropdown/Icons";
import MoreButton from "../examples/dropdown/MoreButton";
import RadioGroup from "../examples/dropdown/RadioGroup";
import Shortcuts from "../examples/dropdown/Shortcuts";
import Submenu from "../examples/dropdown/Submenu";
import WithLabel from "../examples/dropdown/WithLabel";

const entry = {
  slug: "dropdown",
  name: "Dropdown",
  description:
    "Dropdown opens a short menu of actions or choices from the button it belongs to: beside the button on wider screens, a sheet from the bottom of the screen on a phone.",
  import: "import { Dropdown } from '@/components/Dropdown';",
  source: "src/components/Dropdown/Dropdown.jsx",
  runtime: "client",
  storybook: "prism-navigation-dropdown--playground",
  antd: { url: "https://ant.design/components/dropdown" },

  examples: [
    {
      component: Default,
      file: "dropdown/Default.jsx",
      title: "Default",
      caption:
        "A button that opens a short list of actions; a divider sets Log out apart.",
    },
    {
      component: WithLabel,
      file: "dropdown/WithLabel.jsx",
      title: "With label",
      caption:
        '`{ type: "group", label, children }` puts rows under a heading that names them and can’t be picked.',
      shows: { axis: "item", value: '{ type: "group", label }' },
    },
    {
      component: Icons,
      file: "dropdown/Icons.jsx",
      title: "Icons",
      caption: "An `icon` before each label, to find an action at a glance.",
      shows: { axis: "item", value: "icon: ReactNode" },
    },
    {
      component: Shortcuts,
      file: "dropdown/Shortcuts.jsx",
      title: "Shortcuts",
      caption:
        "`shortcut` shows the keys at the row’s end, as a hint. ⌘ on Apple keyboards, Ctrl elsewhere.",
      shows: { axis: "item", value: "shortcut: string" },
    },
    {
      component: Submenu,
      file: "dropdown/Submenu.jsx",
      title: "Submenu",
      caption:
        "An item with `children` opens a submenu beside it; on a phone, in place under its row.",
      shows: { axis: "item", value: "children" },
    },
    {
      component: Checkboxes,
      file: "dropdown/Checkboxes.jsx",
      title: "Checkboxes",
      caption:
        "`checked` makes an item a toggle: a tick at its end when it’s on, and the menu stays open so several can be flipped.",
      shows: { axis: "item", value: "checked: boolean" },
    },
    {
      component: CheckboxesWithIcons,
      file: "dropdown/CheckboxesWithIcons.jsx",
      title: "Checkboxes with icons",
      caption:
        "Toggles with an icon each: the icon keeps its place before the words, the tick goes at the end.",
      shows: { axis: "item", value: "checked: boolean, with an icon" },
    },
    {
      component: RadioGroup,
      file: "dropdown/RadioGroup.jsx",
      title: "Radio group",
      caption:
        '`{ type: "radio", value, children }`: one of them is picked, ticked at its end. Picking closes the menu, and the button shows the choice.',
      shows: { axis: "item", value: '{ type: "radio", value }' },
    },
    {
      component: MoreButton,
      file: "dropdown/MoreButton.jsx",
      title: "More button",
      caption:
        "A thing’s More actions from a small ⋯ button with the tooltip “More actions”; `title` names the sheet on a phone.",
      shows: { axis: "children", value: "an icon button (⋯)" },
    },
    {
      component: Avatar,
      file: "dropdown/Avatar.jsx",
      title: "Avatar",
      caption:
        "The account menu from an avatar, as the collapsed sidebar’s footer; the button’s name says whose it is.",
      shows: { axis: "children", value: "an avatar" },
    },
    {
      component: DisabledItem,
      file: "dropdown/DisabledItem.jsx",
      title: "Disabled item",
      caption: "A `disabled` item shows but can’t be picked.",
      shows: { state: "Item disabled" },
    },
    {
      component: Destructive,
      file: "dropdown/Destructive.jsx",
      title: "Destructive",
      caption: "A `danger` item: Delete in red, last, after a divider.",
      shows: { state: "Item danger" },
    },
  ],

  adjustments: [
    {
      what: "Item inset",
      change:
        "`controlPaddingHorizontal` is `paddingXS`, 8, not Figma’s 12: items’ content sits 12px in from the menu’s edge (4px round the list, then 8px inside each item).",
      why: "Not antd’s 16px, so a short menu is no wider than it needs to be.",
      source: "theme.js:131–133",
    },
    {
      what: "Picked item under the pointer",
      change:
        "`controlItemBgActiveHover` is `controlItemBgActive` (`#f4f4f4` light, `#29292e` dark), not Figma’s `#bae0ff` and `#112545`.",
      why: "Those are antd’s default blue, left in Figma for hover states. The picked item keeps its neutral fill.",
      source: "theme.js:125–130",
    },
    {
      what: "Picked item’s fill (dark)",
      change: "`controlItemBgActive` is `#29292e`, not Figma’s `#303036`.",
      why: "`#303036` read too light, near a hover. A step darker is close to the sidebar’s own selected colour.",
      source: "theme.js:329–337, 345",
    },
    {
      what: "Danger items (dark)",
      change:
        "Danger text is `colorErrorTextHover`, `#e86e6b`, not `colorError`, `#d32029`. ConfigProvider’s `dropdown` adds the `floating-danger` class and `--floating-danger` variable; floating.css redefines `--ant-color-error` on the menu.",
      why: "`#d32029` manages 3.5:1 as text and 3.6:1 behind dark text on hover, short of AA’s 4.5:1; the lighter red passes both (6:1). A component-level `colorError` doesn’t reach it, since antd’s CSS variables read the global one.",
      source: "theme.js:384–394; floating.css:5–11",
    },
    {
      what: "Surface (light)",
      change:
        "`colorBgElevated` is `#ffffff`, not Figma’s `#fafafa`. Dark keeps `#151516`.",
      why: "In light mode floating surfaces sit on white, outlined, rather than on Figma’s grey.",
      source: "theme.js:189–207",
    },
    {
      what: "Outline and shadow",
      change:
        "`boxShadowSecondary` is a 1px outline (12% black light, 10% white dark), a tight contact shadow and a soft 12px one. With `arrow`, `boxShadowPopoverArrow` traces the arrow with the same 1px outline.",
      why: "Every floating surface shares one outline and shadow, lighter than antd’s three layers. The outline is translucent, so it reads as an edge on whatever is behind.",
      source: "theme.js:155–182",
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
      axis: "screen width (not a prop)",
      values: [
        {
          value: "768px and up",
          job: "antd’s `Dropdown`, opened by a click, beside the button (`placement`).",
        },
        {
          value: "below 768px",
          job: "A sheet up from the bottom of the screen: rows the full width and 48px tall, in reach of the thumb. Submenus open in place under their row. Picked by `screenSMMax`, as the app shell’s phone layout is.",
        },
      ],
    },
    {
      axis: "sheet",
      values: [
        {
          value: "true (default)",
          job: "A sheet on a phone, when it can be: a click menu with no `popupRender` of its own.",
        },
        {
          value: "false",
          job: "Always a menu. For a menu with a phone sheet of its own (the sidebar’s account menu, Sidebar.jsx:796) or rows that preview on hover (the timeline’s stacked clips, Timeline.jsx:689).",
        },
      ],
    },
    {
      axis: "trigger",
      values: [
        {
          value: '["click"] (default)',
          job: "Every menu but one.",
        },
        {
          value: '["contextMenu"]',
          job: "A right-click on a timeline annotation, to delete it (Timeline.jsx:99). Always a menu, never a sheet.",
        },
      ],
    },
    {
      axis: "menu.selectable",
      values: [
        {
          value: "true",
          job: "The menu keeps a choice, shown by the selected fill, in the menu and the sheet: the player’s speed, size, hold, stream and match menus.",
        },
        {
          value: "false (default)",
          job: "Actions: picking one does it and closes the menu.",
        },
      ],
    },
    {
      axis: "item",
      values: [
        {
          value: "action (default)",
          job: "Picking it does it and closes the menu. With an `icon`, a `shortcut`, `danger` or `disabled` as it needs.",
        },
        {
          value: "icon: ReactNode",
          job: "A glyph before the words, to find an action at a glance. It keeps its place when the row is a toggle; in the sheet, `marginSM` from the words (Dropdown.jsx:175).",
        },
        {
          value: "shortcut: string",
          job: "Prism’s: the keys at the row’s end, as a hint; the keys work without the menu. A toggle’s tick comes after it (Dropdown.jsx:40–52).",
        },
        {
          value: "checked: boolean",
          job: "A toggle: a tick at the row’s end when it’s on (after a shortcut, if it has one), `menuitemcheckbox` with `aria-checked`. Its `icon` stays before the words. Picking one leaves the menu open.",
        },
        {
          value: "checked: boolean, with an icon",
          job: "A toggle with its own icon: the icon keeps its place before the words, the tick goes at the end (Dropdown.jsx, `trailing()`).",
        },
        {
          value: '{ type: "radio", value }',
          job: "Its children are one choice: the picked one ticked at its end, `menuitemradio` with `aria-checked`. With a `label`, a heading over them. Picking one closes the menu.",
        },
        {
          value: "children",
          job: "A submenu, beside its row; on a phone, in place under it.",
        },
        {
          value: '{ type: "group", label }',
          job: "A heading over the rows in it; it can’t be picked.",
        },
      ],
    },
    {
      axis: "children",
      values: [
        {
          value: "an icon button (⋯)",
          job: "A row’s or card’s More actions, with a “More actions” tooltip: every table, card and tree.",
        },
        {
          value: "a button with words",
          job: "Picking one of a list to add (Add tag, MatchPropertiesStep.jsx:135), or a choice that shows on the button (the player’s speed, “1×”).",
        },
        {
          value: "an avatar",
          job: "The signed-in person’s account menu: the sidebar’s footer row, which shows only its avatar when the sidebar is collapsed to its rail (Sidebar.jsx:794, the row at :347). The avatar has no words, so the button’s name says whose it is.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Closed",
      does: "Only the button shows. A click, Enter or Space opens it (a right-click, on the timeline).",
    },
    {
      name: "Open (menu)",
      does: "The menu sits by the button. Pick a row to act and close it; Escape or a click outside closes it. Tab moves focus into it; the arrow keys move between rows.",
    },
    {
      name: "Open (sheet)",
      does: "On a phone, the sheet covers the page’s foot with a mask. Picking a row closes the sheet first, so whatever the action opens (a confirm, a rename) isn’t under it; `onOpenChange` hears `source: 'menu'`, so a menu that keeps several picks (the export angles) can stay open. Tapping the mask closes it.",
    },
    {
      name: "Item hover",
      does: "The row under the pointer takes `controlItemBgHover`; a picked one keeps its selected fill.",
    },
    {
      name: "Item selected",
      does: "In a selectable menu, the current choice has the selected fill.",
    },
    {
      name: "Item checked",
      does: "A toggle that’s on, or the picked radio, has a tick at the row’s end, on the same edge as shortcuts and a submenu’s chevron. The words don’t move when it comes and goes.",
    },
    {
      name: "Item disabled",
      does: "Shows but can’t be picked: Delete a page when it’s the only one (CodingPage.jsx:1128), or one row saying why there’s nothing to pick (MatchPropertiesStep.jsx:123).",
    },
    {
      name: "Item danger",
      does: "Red: Delete, always last, after a divider. In dark mode a lighter red that reads on the menu (see Prism adjustments).",
    },
    {
      name: "Disabled",
      does: "`disabled`: the button doesn’t open it, on any screen.",
    },
  ],

  props: [
    {
      name: "menu",
      type: "MenuProps",
      default: "—",
      description:
        'Items and `onClick`, as for antd’s `Dropdown`: each item’s `key`, `icon`, `label`, `extra`, `danger`, `disabled`, `children` (a submenu), `{ type: "divider" }` and `{ type: "group" }`; `selectable` and `selectedKeys` for a choice. Prism adds an item’s `shortcut` (string, shown at its end), `checked` (boolean: a toggle that leaves the menu open), and `{ type: "radio", key, label?, value, children }` (one choice of its children).',
    },
    {
      name: "title",
      type: "string",
      default: "—",
      description:
        "What the actions are for (the row’s name). Names the sheet for screen readers: “Actions for <title>”.",
    },
    {
      name: "label",
      type: "string",
      default: "—",
      description:
        "The sheet’s whole name, for a menu that isn’t actions on a thing: “Playback speed”. Wins over `title`.",
    },
    {
      name: "sheet",
      type: "boolean",
      default: "true",
      description:
        "On a phone, open as a sheet. `false` keeps it a menu. A right-click menu or one with `popupRender` is always a menu.",
    },
    {
      name: "trigger",
      type: "DropdownProps[“trigger”]",
      default: "['click']",
      description: "What opens it. Not antd’s hover.",
    },
    {
      name: "open",
      type: "boolean",
      default: "—",
      description: "Controlled: whether it’s open, menu or sheet.",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean, info: { source: 'trigger' | 'menu' }) => void",
      default: "—",
      description:
        "Told when it opens and closes. A pick says `source: 'menu'`: with `open`, ignore it to keep the menu open while several are picked.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "The button doesn’t open it.",
    },
    {
      name: "children",
      type: "ReactElement",
      default: "—",
      required: true,
      description:
        "The one button that opens it. A `Tooltip` around the button is fine: it passes the handlers on.",
    },
    {
      name: "…rest",
      type: "DropdownProps",
      default: "—",
      description:
        "Passed to antd’s `Dropdown` (`placement`, `rootClassName`, `popupRender`, `getPopupContainer`…), on wider screens and wherever it stays a menu; the sheet ignores them. `placement` is antd’s `bottomLeft` by default; row menus pass `bottomRight`.",
    },
  ],

  usage: {
    whenToUse: [
      "A row in a table, a card or a tree has several actions, and showing them all would crowd it.",
      "The same actions must work on a phone, where a small menu by a small button is hard to hit.",
      "Someone picks one thing from a short list to add, like one of the types not yet in use.",
    ],
    whenNotToUse: [
      {
        text: "There’s one action for the row, or one the page is for.",
        instead: "antd-button",
      },
      {
        text: "Picking a value that stays shown in a form field.",
        instead: "antd-select",
      },
      {
        text: "Confirming something that can’t be undone, after Delete is picked.",
        instead: "dialog",
      },
      {
        text: "The menu is for the signed-in person (account, settings, theme), in the sidebar’s footer.",
        instead: "sidebar",
      },
    ],
    rules: [
      {
        id: "rule/dropdown-title",
        rule: "When the menu is for one thing, pass that thing’s name as `title` instead of leaving it out, because on a phone it names the sheet (“Actions for Wales vs Italy”); without it the sheet is just “Actions”.",
        evidence:
          "Every row menu passes it: matches.jsx:216, playlists.jsx:170, MediaCard.jsx:101, Tree.jsx:62, MoreActions.jsx:20. Comment.jsx:99 is the exception and its sheet reads “Actions”.",
        dont: "<Dropdown menu={{ items, onClick }}>",
        do: "<Dropdown title={record.name} menu={{ items, onClick }}>",
      },
      {
        id: "rule/dropdown-more-button",
        rule: "When it’s a row’s More menu, open it from a small text icon button with `MoreOutlined`, named “More actions for <name>”, with the tooltip “More actions”, instead of a bare icon, because every list in the app does and the name says which row it’s for.",
        evidence:
          "matches.jsx:217-218, TagsTable.jsx:155-156, HomePage.jsx:285-286, MoreActions.jsx:21-22.",
        dont: "<Dropdown title={name} menu={menu}><Button icon={<MoreOutlined />} /></Dropdown>",
        do: '<Dropdown title={name} menu={menu}><Tooltip title="More actions"><Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${name}`} /></Tooltip></Dropdown>',
      },
      {
        id: "rule/dropdown-delete-last",
        rule: "When the menu can delete, put Delete last, after a divider, with `danger` and `DeleteOutlined`, instead of among the other actions, because it’s the one that can’t be taken back and every menu keeps it apart.",
        evidence:
          "matches.jsx:109-110, playlists.jsx:106-107, TagsTable.jsx:149-150, MoreActions.jsx:12.",
        dont: "items: [{ key: 'delete', label: 'Delete' }, { key: 'edit', label: 'Edit' }]",
        do: "items: [{ key: 'edit', icon: <EditOutlined />, label: 'Edit' }, { type: 'divider' }, { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true }]",
      },
      {
        id: "rule/dropdown-stop-row-click",
        rule: "When the menu sits in a clickable table row, stop the cell’s clicks from reaching the row instead of letting them through, because a menu pick bubbles through React’s portal and would open the row too.",
        evidence:
          "matches.jsx:214, TagsTable.jsx:140, HomePage.jsx:272: `onCell: () => ({ onClick: (e) => e.stopPropagation() })`.",
        dont: "{ key: 'actions', render: (_, r) => <Dropdown … /> }",
        do: "{ key: 'actions', onCell: () => ({ onClick: (e) => e.stopPropagation() }), render: (_, r) => <Dropdown … /> }",
      },
      {
        id: "rule/dropdown-from-prism",
        rule: "When a button opens a menu, import `Dropdown` from `@/components/Dropdown` instead of from antd, because only Prism’s turns into a sheet on a phone; it takes antd’s props as they are, so the change is the import.",
        evidence:
          "Dropdown.jsx:37–45. Every menu in the app comes through it: rows’ ⋯ menus, Add buttons, the player’s menus, the coding page’s.",
        dont: "import { Dropdown } from 'antd';",
        do: "import { Dropdown } from '@/components/Dropdown';",
      },
      {
        id: "rule/dropdown-name-the-sheet",
        rule: "When the menu is a choice rather than actions on a thing, give it a `label` (“Playback speed”) instead of a `title`, because on a phone the sheet is named “Actions for <title>”, which is wrong for a choice.",
        evidence:
          "PlayerControls.jsx (label “Playback speed”, “Settings”, “Stream”), HoldControl.jsx, SizeControl.jsx, PlayerHeader.jsx, ExportClips.jsx.",
        dont: '<Dropdown title="Playback speed" menu={speeds}>',
        do: '<Dropdown label="Playback speed" menu={speeds}>',
      },
      {
        id: "rule/dropdown-empty-row",
        rule: "When there may be nothing to pick, show one disabled row saying why and where to fix it instead of an empty menu or a disabled button, because the person learns what to do next.",
        evidence:
          "MatchPropertiesStep.jsx:123 (“Every tag type is in use. Add more in Tags.”). One call site; a single use.",
        dont: "items: unused.map((t) => ({ key: t.id, label: t.name }))",
        do: "items: unused.length ? unused.map(…) : [{ key: 'none', label: 'Every tag type is in use. Add more in Tags.', disabled: true }]",
      },
    ],
    content: [
      "Item labels: a verb, or a verb and its object, in sentence case, no full stop: “Open”, “Duplicate”, “Stream layout”, “Move up”, “Open clip”.",
      "Delete is just “Delete”, in red, last. What it takes with it goes in the confirm that follows, not the label.",
      "`title`: the thing’s own name, as the row shows it (“Defence review”). For an add menu, `label` instead, the sheet’s whole name: what it does, “Add a tag”.",
      "The trigger’s name: “More actions for <name>”; its tooltip: “More actions”.",
    ],
    limits: [
      "A long list scrolls inside the sheet, which stops at 85% of the screen’s height (Dropdown.css:13).",
      "Measured (Playwright, 1440 wide, dark; the row menu on /matches, its rows copied): rows are 32px, and the menu scrolls once it’s taller than antd’s cap, the window’s height less 100px. At 900px tall it scrolls from 25 items (plus its one divider); at 700px, from 19. Opened from the first row (its top at 237px), it reaches the window’s bottom sooner: 20 items fit below it at 900px, 13 at 700px. Where antd moves a menu that doesn’t fit below wasn’t measured.",
    ],
  },

  accessibility: [
    'Menu: antd `Dropdown` over antd `Menu` (`role="menu"`, rows `role="menuitem"`, dividers `separator`). Enter or Space on the button opens it; Tab moves focus into the menu; arrow keys move between rows; Enter picks one; Escape closes it and puts focus back on the button.',
    'Menu: the button gets `aria-haspopup="menu"` and `aria-expanded`, and the menu is named by `label`, or “Actions for <title>”. Toggles are `menuitemcheckbox` and radio rows `menuitemradio`, with `aria-checked`. A picked item in a `selectable` menu has no `aria-checked`, so name the choice on the button, as the player’s speed menu does (“Playback speed, 1×”), or use a radio group.',
    'Phone: the button gets `aria-haspopup="dialog"` and `aria-expanded`. The sheet is antd `Drawer` (a dialog) named by `label`, or “Actions for <title>”, with focus held inside; closing it returns focus to the button.',
    "The button’s name is the caller’s: every row’s icon button is “More actions for <name>”.",
    "Danger items pass AA in both modes: `#e86e6b` on `#151516` (6.0:1) and, hovered, `#101012` on `#e86e6b` (6.2:1) in dark; `#cf1322` on `#ffffff` and white on it (5.6:1) in light.",
    "Rows can’t have their words selected by a long press (Dropdown.css; globals.css for the menu), so a held press stays a press.",
    "axe, the menu open, light and dark: no failures beyond the best-practice `region` rule (the menu renders at the end of the page, outside its landmarks). The sheet: from the code; not checked with a screen reader.",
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
          name: "colorText",
          kind: "global",
          controls: "The sheet’s row words and icons, at rest and on hover.",
        },
      ],
    },
    {
      group: "Type",
      items: [
        {
          name: "fontSizeLG",
          kind: "global",
          controls: "The sheet’s row words (16).",
        },
      ],
    },
    {
      group: "Space",
      items: [
        {
          name: "controlPaddingHorizontal",
          kind: "component",
          component: "Dropdown",
          controls: "A menu item’s side padding.",
          from: "paddingXS",
        },
        {
          name: "paddingXS",
          kind: "global",
          controls: "Above and below the sheet’s rows.",
        },
        {
          name: "paddingXXS",
          kind: "global",
          controls: "Either side of the sheet’s rows.",
        },
        {
          name: "marginSM",
          kind: "global",
          controls: "Between a sheet row’s icon and its words.",
        },
      ],
    },
    {
      group: "Shape",
      items: [
        {
          name: "borderRadiusLG",
          kind: "global",
          controls: "The sheet’s two top corners.",
        },
      ],
    },
    {
      group: "Breakpoint",
      items: [
        {
          name: "screenSMMax",
          kind: "global",
          controls: "At and below it, the sheet; above it, the menu.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "dialog",
      when: "What Delete opens: asking before something is gone.",
    },
    {
      slug: "antd-select",
      when: "Picking a value that stays shown in a form field.",
    },
    {
      slug: "antd-popover",
      when: "Details or controls rather than a list.",
    },
    {
      slug: "sidebar",
      when: "The account menu in its footer, which opens above the row and drills into submenus on a phone.",
    },
  ],

  sources: [
    "src/components/Dropdown/Dropdown.jsx (props JSDoc, behaviour)",
    "src/components/Dropdown/Dropdown.css (sheet padding, height, row selection)",
    "src/theme.js (applyFixes, applyFloatingSurfaces, toneDownSelected, floatingConfigs)",
    "src/floating.css, src/app/globals.css",
    "src/components/useMediaQuery.js (the breakpoint)",
    "src/stories/Dropdown.stories.jsx",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [
    "Comment.jsx:99 leaves out `title` where every other row menu passes one. No rule says a comment’s menu is different; not chosen. Rule `rule/dropdown-title` lists it as the exception.",
    "The sheet sets its own Menu tokens (`itemHeight: 48`, `itemMarginBlock: 0`) over the theme’s Menu (38px rows). They are values in Dropdown.jsx, not tokens it reads, so they aren’t listed under Tokens.",
  ],
  guessed: [
    "Screen width as a variant axis: it changes how the component looks and behaves, though it isn’t a prop.",
    "The trigger kinds (⋯, a button with words, an avatar) as a variant axis: read from call sites, not from the code.",
  ],
  defects: [
    "A `selectable` menu’s choice has no `aria-checked`: the player’s speed, size, hold, stream and match menus still use it. Smallest fix: move each to a radio group.",
  ],
};

export default entry;
