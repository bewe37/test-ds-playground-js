import AddFromList from "../examples/overflow-menu/AddFromList";
import OwnAndShared from "../examples/overflow-menu/OwnAndShared";
import RowActions from "../examples/overflow-menu/RowActions";

const entry = {
  slug: "overflow-menu",
  name: "Overflow Menu",
  description:
    "Overflow Menu offers the actions for one thing (a table row, a card, a tree item) from a single button: a menu beside it on wider screens, a sheet from the bottom of the screen on a phone.",
  import: "import { OverflowMenu } from '@/components/OverflowMenu';",
  source: "src/components/OverflowMenu/OverflowMenu.jsx",
  runtime: "client",
  storybook: null,

  examples: [
    {
      component: RowActions,
      file: "overflow-menu/RowActions.jsx",
      title: "A row’s More menu",
      caption:
        "The ⋯ at the end of each match: Open, Edit, Share, Duplicate, Stream layout, then Delete in red after a divider. Delete takes the row away. Below 768px wide the same menu opens as a sheet.",
    },
    {
      component: AddFromList,
      file: "overflow-menu/AddFromList.jsx",
      title: "Add from a list",
      caption:
        "A button with words picks what to add. Each tag type leaves the menu once added; with none left, one disabled row says where to add more.",
    },
    {
      component: OwnAndShared,
      file: "overflow-menu/OwnAndShared.jsx",
      title: "Yours or shared with you",
      caption:
        "The items depend on the thing: your playlist can be shared and deleted; one shared with you can only be opened or duplicated.",
    },
  ],

  variants: [
    {
      axis: "screen width (not a prop)",
      values: [
        {
          value: "768px and up",
          job: "antd’s `Dropdown`, opened by a click, beside the button (`placement`, `bottomRight` by default).",
        },
        {
          value: "below 768px",
          job: "A sheet up from the bottom of the screen: rows the full width and 48px tall, in reach of the thumb. Picked by `screenSMMax`, as the app shell’s phone layout is.",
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
          job: "Picking one of a list to add: Add tag, Add stream tag (MatchPropertiesStep.jsx:135, :165).",
        },
      ],
    },
  ],

  states: [
    {
      name: "Closed",
      does: "Only the button shows. A click, Enter or Space opens the menu.",
    },
    {
      name: "Open (menu)",
      does: "The menu sits by the button. Pick a row to act and close it; Escape or a click outside closes it. Tab moves focus into it.",
    },
    {
      name: "Open (sheet)",
      does: "On a phone, the sheet covers the page’s foot with a mask. Picking a row closes the sheet first, so whatever the action opens (a confirm, a rename) isn’t under it. Tapping the mask closes it.",
    },
    {
      name: "Item disabled",
      does: "A row with `disabled` shows but can’t be picked: used to say why there’s nothing to pick.",
    },
    {
      name: "Item danger",
      does: "A row with `danger` is red: Delete, always last, after a divider.",
    },
  ],

  props: [
    {
      name: "menu",
      type: "MenuProps",
      default: "—",
      required: true,
      description:
        'Items and `onClick`, as for antd’s `Dropdown`: each item’s `key`, `icon`, `label`, `extra`, `danger`, `disabled`, and `{ type: "divider" }`.',
    },
    {
      name: "title",
      type: "string",
      default: "—",
      description:
        "What the actions are for (the row’s name). The sheet’s name for screen readers: “Actions for <title>”.",
    },
    {
      name: "placement",
      type: "DropdownProps[“placement”]",
      default: "'bottomRight'",
      description:
        "Where the menu opens beside the button. Wider screens only.",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      default: "—",
      description: "Told when the menu or sheet opens and closes.",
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
      name: "...rest",
      type: "DropdownProps",
      default: "—",
      description:
        "Passed to antd’s `Dropdown`, on wider screens only; the sheet ignores them.",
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
        instead: "confirm-dialog",
      },
      {
        text: "The menu is for the signed-in person (account, settings, theme), in the sidebar’s footer.",
        instead: "sidebar",
      },
    ],
    rules: [
      {
        id: "rule/overflow-menu-title",
        rule: "When the menu is for one thing, pass that thing’s name as `title` instead of leaving it out, because on a phone it names the sheet (“Actions for Wales vs Italy”); without it the sheet is just “Actions”.",
        evidence:
          "Every row menu passes it: matches.jsx:216, playlists.jsx:170, MediaCard.jsx:97, Tree.jsx:62, MoreActions.jsx:20. Comment.jsx:99 is the exception and its sheet reads “Actions”.",
        dont: "<OverflowMenu menu={{ items, onClick }}>",
        do: "<OverflowMenu title={record.name} menu={{ items, onClick }}>",
      },
      {
        id: "rule/overflow-menu-more-button",
        rule: "When it’s a row’s More menu, open it from a small text icon button with `MoreOutlined`, named “More actions for <name>”, with the tooltip “More actions”, instead of a bare icon, because every list in the app does and the name says which row it’s for.",
        evidence:
          "matches.jsx:217-218, TagsTable.jsx:155-156, HomePage.jsx:285-286, MoreActions.jsx:21-22.",
        dont: "<OverflowMenu title={name} menu={menu}><Button icon={<MoreOutlined />} /></OverflowMenu>",
        do: '<OverflowMenu title={name} menu={menu}><Tooltip title="More actions"><Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${name}`} /></Tooltip></OverflowMenu>',
      },
      {
        id: "rule/overflow-menu-delete-last",
        rule: "When the menu can delete, put Delete last, after a divider, with `danger` and `DeleteOutlined`, instead of among the other actions, because it’s the one that can’t be taken back and every menu keeps it apart.",
        evidence:
          "matches.jsx:109-110, playlists.jsx:106-107, TagsTable.jsx:149-150, MoreActions.jsx:12.",
        dont: "items: [{ key: 'delete', label: 'Delete' }, { key: 'edit', label: 'Edit' }]",
        do: "items: [{ key: 'edit', icon: <EditOutlined />, label: 'Edit' }, { type: 'divider' }, { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true }]",
      },
      {
        id: "rule/overflow-menu-stop-row-click",
        rule: "When the menu sits in a clickable table row, stop the cell’s clicks from reaching the row instead of letting them through, because a menu pick bubbles through React’s portal and would open the row too.",
        evidence:
          "matches.jsx:214, TagsTable.jsx:140, HomePage.jsx:272: `onCell: () => ({ onClick: (e) => e.stopPropagation() })`.",
        dont: "{ key: 'actions', render: (_, r) => <OverflowMenu … /> }",
        do: "{ key: 'actions', onCell: () => ({ onClick: (e) => e.stopPropagation() }), render: (_, r) => <OverflowMenu … /> }",
      },
      {
        id: "rule/overflow-menu-not-dropdown",
        rule: "When a button opens a list of actions, use Overflow Menu instead of antd’s `Dropdown`, because only Overflow Menu turns into a sheet on a phone; it takes the same `menu`, so the change is a rename.",
        evidence:
          "OverflowMenu.jsx:8-11. Every ⋯ menu in the app goes through it: 15 call sites across src/app, src/data and src/components.",
        dont: '<Dropdown trigger={["click"]} menu={menu}>',
        do: "<OverflowMenu title={name} menu={menu}>",
      },
      {
        id: "rule/overflow-menu-empty-row",
        rule: "When there may be nothing to pick, show one disabled row saying why and where to fix it instead of an empty menu or a disabled button, because the person learns what to do next.",
        evidence:
          "MatchPropertiesStep.jsx:122 (“Every tag type is in use. Add more in Tags.”). One call site; a single use.",
        dont: "items: unused.map((t) => ({ key: t.id, label: t.name }))",
        do: "items: unused.length ? unused.map(…) : [{ key: 'none', label: 'Every tag type is in use. Add more in Tags.', disabled: true }]",
      },
    ],
    content: [
      "Item labels: a verb, or a verb and its object, in sentence case, no full stop: “Open”, “Duplicate”, “Stream layout”, “Move up”, “Open clip”.",
      "Delete is just “Delete”, in red, last. What it takes with it goes in the confirm that follows, not the label.",
      "`title`: the thing’s own name, as the row shows it (“Defence review”). For an add menu, what it does: “Add a tag”.",
      "The trigger’s name: “More actions for <name>”; its tooltip: “More actions”.",
    ],
    limits: [
      "A long list scrolls inside the sheet, which stops at 85% of the screen’s height (OverflowMenu.css).",
      "Measured (Playwright, 1440 wide, dark; the row menu on /matches, its rows copied): rows are 32px, and the menu scrolls once it’s taller than antd’s cap, the window’s height less 100px. At 900px tall it scrolls from 25 items (plus its one divider); at 700px, from 19. Opened from the first row (its top at 237px), it reaches the window’s bottom sooner: 20 items fit below it at 900px, 13 at 700px. Where antd moves a menu that doesn’t fit below wasn’t measured.",
    ],
  },

  accessibility: [
    'Wider screens: antd `Dropdown` over antd `Menu` (`role="menu"`, rows `role="menuitem"`). Enter or Space on the button opens it; Tab moves focus into the menu; arrow keys move between rows; Escape closes it and puts focus back on the button.',
    "Wider screens: the button gets no `aria-haspopup` or `aria-expanded`, and the menu has no name of its own. See Defects below.",
    'Phone: the button gets `aria-haspopup="dialog"` and `aria-expanded`. The sheet is antd `Drawer` (a dialog) named “Actions for <title>”, with focus held inside; closing it returns focus to the button.',
    "The button’s name is the caller’s: every call site gives the icon button “More actions for <name>”.",
    "Sheet rows can’t have their words selected by a long press (OverflowMenu.css), so a held press stays a press.",
    "From the code. Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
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
      slug: "antd-dropdown",
      when: "What it is on wider screens. Use Overflow Menu instead, so a phone gets the sheet.",
    },
    {
      slug: "confirm-dialog",
      when: "What Delete opens: asking before something is gone.",
    },
    {
      slug: "sidebar",
      when: "The account menu in its footer, which opens above the row and drills into submenus on a phone.",
    },
  ],

  sources: [
    "src/components/OverflowMenu/OverflowMenu.jsx (props JSDoc, behaviour)",
    "src/components/OverflowMenu/OverflowMenu.css (sheet padding, height, row selection)",
    "src/components/useMediaQuery.js (the breakpoint)",
    "src/components/Sidebar/Sidebar.jsx:92 (the footer’s `userMenu`, for When not to use)",
    "node_modules/@rc-component/dropdown/lib/hooks/useAccessibility.js (Escape and Tab on wider screens)",
    "Call sites: HomePage.jsx, MatchPropertiesStep.jsx, MoreActions.jsx, matches.jsx, playlists.jsx, datasets.jsx, TagsTable.jsx, TagItemsTable.jsx, codeSets.jsx, files.jsx, CollectionCard.jsx, MediaCard.jsx, Comment.jsx, Tree.jsx",
    "No story.",
  ],
  conflicts: [
    "Comment.jsx:99 leaves out `title` where every other row menu passes one. No rule says a comment’s menu is different; not chosen. Rule `rule/overflow-menu-title` lists it as the exception.",
    "The sheet sets its own Menu tokens (`itemHeight: 48`, `itemMarginBlock: 0`) over the theme’s Menu (38px rows). They are values in OverflowMenu.jsx, not tokens it reads, so they aren’t listed under Tokens.",
  ],
  guessed: [
    "Screen width as a variant axis: it changes how the component looks and behaves, though it isn’t a prop.",
    "The trigger kinds (⋯ or a button with words) as a variant axis: read from call sites, not from the code.",
    "“When not to use” for antd Button and antd Select: judgement from where each is used, not a written rule.",
  ],
  defects: [
    'Wider screens: the button doesn’t say it opens a menu or whether it’s open, as it does on a phone. Smallest fix: in the Dropdown branch, clone the child with `aria-haspopup="menu"` and `aria-expanded={open}`, tracking `open` through `onOpenChange`.',
    "Wider screens: `title` isn’t used, so the menu has no accessible name. Smallest fix: add an `aria-label` to the Dropdown’s `menu`, the same “Actions for <title>” the sheet uses.",
    "Phone: props passed through to `Dropdown` (`disabled`, `trigger`, `arrow`…) are dropped by the sheet, so a disabled Overflow Menu still opens on a phone. No call site passes one yet. Smallest fix: honour `disabled` in the sheet branch.",
  ],
};

export default entry;
