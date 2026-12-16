import AccountMenu from "../examples/sidebar/AccountMenu";
import BottomItems from "../examples/sidebar/BottomItems";
import Collapsed from "../examples/sidebar/Collapsed";
import Dark from "../examples/sidebar/Dark";
import Default from "../examples/sidebar/Default";
import Resizing from "../examples/sidebar/Resizing";
import ThemeSwitch from "../examples/sidebar/ThemeSwitch";
import WithNotifications from "../examples/sidebar/WithNotifications";

const entry = {
  slug: "sidebar",
  name: "Sidebar",
  description:
    "Sidebar takes people between the app’s pages, and keeps who they are, the dataset they’re in and their notifications one press away at its foot.",
  import:
    "import { Sidebar, switchDatasetItem, datasetFromKey, DatasetAvatar, sidebarTopLine } from '@/components/Sidebar';",
  source: "src/components/Sidebar/Sidebar.jsx",
  runtime: "client",
  storybook: "prism-shell-sidebar--playground",
  parts: [
    {
      name: "switchDatasetItem(datasets, current)",
      job: "The footer menu’s Switch dataset submenu: each dataset with its avatar, the current one ticked. Put it in `userMenu.items`.",
    },
    {
      name: "datasetFromKey(key)",
      job: "In `userMenu.onClick`: the dataset key a click picked, or `null` when it wasn’t a dataset.",
    },
    {
      name: "DatasetAvatar({ dataset, size })",
      job: "A dataset’s round avatar (its colour and logo) at any size.",
    },
    {
      name: "sidebarTopLine(token)",
      job: "The line the logo row centres on (32px down). A page’s own header or top bar centres on it too, so the shell reads as one row across the top.",
    },
    {
      name: "SidebarOverlayContext",
      job: "Set by [App Shell](/docs/app-shell) when the sidebar opens over the page on a phone. Not for pages to set.",
    },
  ],

  examples: [
    {
      component: Default,
      file: "sidebar/Default.jsx",
      title: "Default",
      frame: { width: 760, height: 520 },
      caption:
        "The app’s pages, the current one selected, and who’s signed in at the foot. Pick a page; Collapse sidebar, top right, makes it a rail.",
    },
    {
      component: Collapsed,
      file: "sidebar/Collapsed.jsx",
      title: "Collapsed",
      frame: { width: 760, height: 520 },
      caption:
        "`collapsed`: a 56px rail of icons, each named in a tooltip. The logo is the way back out.",
      shows: { axis: "collapsed", value: "true" },
    },
    {
      component: Dark,
      file: "sidebar/Dark.jsx",
      title: "Dark",
      frame: { width: 760, height: 520 },
      caption:
        "`theme: 'dark'`: dark even on a light page. Its buttons and menus follow the sidebar’s mode.",
      shows: { axis: "theme", value: "'dark'" },
    },
    {
      component: WithNotifications,
      file: "sidebar/WithNotifications.jsx",
      title: "With notifications",
      frame: { width: 760, height: 520 },
      caption:
        "`notifications`: a bell at the footer row’s end, with a green dot while any are unread. Open it and read them.",
      shows: { axis: "notifications", value: "set" },
    },
    {
      component: AccountMenu,
      file: "sidebar/AccountMenu.jsx",
      title: "Account menu",
      frame: { width: 760, height: 520 },
      caption: "`userMenu`: pressing the footer row opens a menu above it.",
      shows: { axis: "userMenu / onThemeChange", value: "userMenu" },
    },
    {
      component: ThemeSwitch,
      file: "sidebar/ThemeSwitch.jsx",
      title: "Theme switch",
      frame: { width: 760, height: 520 },
      caption:
        "`userMenu` and `onThemeChange`: the footer menu gets a Theme row with a Light / Dark switch.",
      shows: {
        axis: "userMenu / onThemeChange",
        value: "userMenu and onThemeChange",
      },
    },
    {
      component: BottomItems,
      file: "sidebar/BottomItems.jsx",
      title: "Bottom items",
      frame: { width: 760, height: 520 },
      caption: "`bottomItems`: Help, kept above the footer and never selected.",
      shows: { axis: "bottomItems", value: "set" },
    },
    {
      component: Resizing,
      file: "sidebar/Resizing.jsx",
      title: "Resizing",
      frame: { width: 760, height: 520 },
      caption:
        "Drag the right edge between 220 and 360px, or Tab to it and use the arrows. `onWidthChange` hears the width when a resize ends.",
      shows: { state: "Resizing" },
    },
  ],

  variants: [
    {
      axis: "collapsed",
      values: [
        {
          value: "false (default)",
          job: "Labels, the logo’s wordmark and the footer’s names show. The document pages keep it as it was left.",
        },
        {
          value: "true",
          job: "A 56px rail of icons. The playlist workspace starts this way, to give the player the room.",
        },
      ],
    },
    {
      axis: "theme",
      values: [
        { value: "'light' (default)", job: "White, for a light page." },
        {
          value: "'dark'",
          job: "A step under a dark page. It can also sit dark on a light page: its buttons and menus follow the sidebar’s mode, not the page’s.",
        },
      ],
    },
    {
      axis: "notifications",
      values: [
        {
          value: "not set",
          job: "No bell; the footer row is just the person and dataset.",
        },
        {
          value: "set",
          job: "A bell at the footer row’s end (on the rail, just above it), with a green dot while any are unread.",
        },
      ],
    },
    {
      axis: "userMenu / onThemeChange",
      values: [
        {
          value: "neither",
          job: "The footer row shows who and where, and does nothing when pressed.",
        },
        {
          value: "userMenu",
          job: "The row opens a menu above itself; over the page on a phone, a sheet from the bottom.",
        },
        {
          value: "userMenu and onThemeChange",
          job: "The menu gets a Theme row, above its last divider, with a Light / Dark switch.",
        },
      ],
    },
    {
      axis: "bottomItems",
      values: [
        { value: "not set", job: "The menu runs down to the footer." },
        {
          value: "set",
          job: "Items kept just above the footer, styled as the menu’s but never selected: Help, which leaves the app.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Expanded",
      does: "Every label shows. Collapse sidebar, top right, makes it a rail.",
    },
    {
      name: "Collapsed",
      does: "Icons only, each with a tooltip; a submenu opens as a flyout. The logo is the Expand sidebar button.",
    },
    {
      name: "Collapsing or expanding",
      does: "The edge moves and clips the rows, so labels are cut rather than rewrapped; then the menu switches layout. Instant under reduced motion.",
    },
    {
      name: "Resizing",
      does: "While dragging, the edge follows the pointer and shows a green line. Past a limit it resists, then settles back to it.",
    },
    {
      name: "Selected item",
      does: "The current page’s item has a filled plate. Collapsed, a submenu holding it looks selected too.",
    },
    {
      name: "Footer menu open",
      does: "The row stays lit and the menu opens above it (beside the rail when collapsed). Picking an item closes it; the Theme row keeps it open. Over the page on a phone, it’s a sheet up from the bottom, the screen’s width, with 48px rows.",
    },
    {
      name: "Footer menu drilled in",
      does: "Opened over the page on a phone: a submenu replaces the list, under a row that leads back out.",
    },
    {
      name: "Notifications open",
      does: "A panel above the bell: Mark all as read, All / Mentions / Unread tabs, notifications under day headings. Picking one opens it and closes the panel. Over the page on a phone, it’s a sheet up from the bottom, min(640px, 85dvh) tall.",
    },
    {
      name: "Unread",
      does: "A green dot on the bell; in the panel, unread ones sit on a fill with a dot. Mark all as read can’t be pressed when none are.",
    },
    {
      name: "Over the page",
      does: "Opened from App Shell’s top bar on a phone: always expanded, not resizable; Close sidebar or picking a page closes it.",
    },
  ],

  props: [
    {
      name: "items",
      type: 'MenuProps["items"]',
      default: "—",
      required: true,
      description:
        "The app’s pages: key, icon, label (a `Link` for a page that exists). Submenus are allowed.",
    },
    {
      name: "theme",
      type: "'light' | 'dark'",
      default: "'light'",
      description: "The sidebar’s own mode. Pass the page’s.",
    },
    {
      name: "collapsed",
      type: "boolean",
      default: "false",
      description: "A rail of icons.",
    },
    {
      name: "onCollapsedChange",
      type: "(collapsed: boolean) => void",
      default: "—",
      description:
        "Its own buttons, the edge and the logo ask to change `collapsed` through this.",
    },
    {
      name: "width",
      type: "number",
      default: "280",
      description:
        "Width when expanded, until it’s resized. Collapsed width is Menu’s `collapsedWidth`.",
    },
    {
      name: "resizable",
      type: "boolean",
      default: "true",
      description:
        "The right edge can be dragged (or arrowed) between `minWidth` and `maxWidth`.",
    },
    {
      name: "minWidth",
      type: "number",
      default: "220",
      description: "Narrowest it’s dragged to.",
    },
    {
      name: "maxWidth",
      type: "number",
      default: "400",
      description: "Widest it’s dragged to.",
    },
    {
      name: "onWidthChange",
      type: "(width: number) => void",
      default: "—",
      description:
        "Called with the new width when a resize ends, e.g. to remember it.",
    },
    {
      name: "datasetLabel",
      type: "string",
      default: "—",
      description:
        "Above the person’s name in the footer; falls back to `tenantName`.",
    },
    {
      name: "tenantName",
      type: "string",
      default: "—",
      required: true,
      description: "The organisation.",
    },
    {
      name: "tenantLogo",
      type: "ReactNode",
      default: "—",
      required: true,
      description: "Inside the footer’s 36px circle, at its own size.",
    },
    {
      name: "tenantColor",
      type: "string",
      default: "—",
      required: true,
      description: "The circle’s colour.",
    },
    {
      name: "userName",
      type: "string",
      default: "—",
      required: true,
      description: "Who’s signed in.",
    },
    {
      name: "userMenu",
      type: 'DropdownProps["menu"]',
      default: "—",
      description:
        "The menu the footer row opens: Account settings, Switch dataset, Log out.",
    },
    {
      name: "onThemeChange",
      type: "(theme: 'light' | 'dark') => void",
      default: "—",
      description: "Adds the Theme row to the footer menu.",
    },
    {
      name: "notifications",
      type: "SidebarNotification[]",
      default: "—",
      description:
        "Adds the bell. Each has `id`, `message`, `meta`, `group`, and optionally `unread`, `mention`, `from`, `icon`, `action`, `href`.",
    },
    {
      name: "onNotificationOpen",
      type: "(notification) => void",
      default: "—",
      description: "One was picked; the panel closes. The app does the going.",
    },
    {
      name: "onMarkAllNotificationsRead",
      type: "() => void",
      default: "—",
      description: "Mark all as read was pressed.",
    },
    {
      name: "menuProps",
      type: "MenuProps (less items, mode, theme, inlineCollapsed)",
      default: "—",
      description:
        "For the menu: `selectedKeys` for the current page, `onClick`, `defaultOpenKeys`.",
    },
    {
      name: "bottomItems",
      type: 'MenuProps["items"]',
      default: "—",
      description: "Kept just above the footer, never selected: Help.",
    },
  ],

  usage: {
    whenToUse: [
      "Every page of the app needs the same way between its sections, and to show which one you’re in.",
      "People need to switch dataset, change the theme or log out from anywhere.",
      "Someone’s been mentioned or an export is ready, and they should see it from any page.",
    ],
    whenNotToUse: [
      {
        text: "Moving between the parts of one page, like a tag type’s Settings and its tags.",
        instead: "antd Tabs",
      },
      {
        text: "A list the page itself picks from, like a code set’s codes.",
        instead: "app-shell",
      },
      {
        text: "A short trail back to where the page came from.",
        instead: "antd Breadcrumb",
      },
    ],
    rules: [
      {
        id: "rule/sidebar-selected-from-path",
        rule: "When you render the Sidebar on a page, pass `menuProps.selectedKeys` worked out from the path instead of `defaultSelectedKeys`, because each page draws its own sidebar and the selected item has to follow the page, a match’s coding page included.",
        evidence:
          "AppFrame.jsx:48 (`navigationKey(pathname)`) and PlaylistWorkspace.jsx:338. Only the stories use `defaultSelectedKeys`.",
        dont: "menuProps={{ defaultSelectedKeys: ['matches'] }}",
        do: "menuProps={{ selectedKeys: [navigationKey(pathname)] }}",
      },
      {
        id: "rule/sidebar-collapsed-controlled",
        rule: "When you render the Sidebar, keep `collapsed` in state above the page and pass `onCollapsedChange`, instead of a fixed `collapsed`, because its collapse button, logo and edge only ask through `onCollapsedChange`, and a page that drops it gets buttons that do nothing.",
        evidence:
          "AppFrame.jsx:39-40 and PlaylistWorkspace.jsx:329-330. Sidebar.jsx:652 and :674.",
        dont: "<Sidebar collapsed={false} … />",
        do: "<Sidebar collapsed={collapsed} onCollapsedChange={setCollapsed} … />",
      },
      {
        id: "rule/sidebar-dataset-switcher",
        rule: "When people can switch dataset, build the submenu with `switchDatasetItem` and read clicks with `datasetFromKey` instead of writing your own, because it draws each dataset’s avatar, ticks the current one and keeps the keys apart from the menu’s other items.",
        evidence: "useAccount.jsx:34 and :39, sidebarDemo.jsx:103 and :108.",
        dont: "{ key: 'dataset', label: 'Switch dataset', children: datasets.map((d) => ({ key: d.key, label: d.name })) }",
        do: "switchDatasetItem(datasets, dataset.key)",
      },
      {
        id: "rule/sidebar-bottom-items",
        rule: "When an item isn’t a page of the app (Help, which opens another site), put it in `bottomItems` instead of `items`, because it’s never shown as selected and sits apart, above the footer.",
        evidence:
          "navigation.jsx:35, passed at AppFrame.jsx:36 and PlaylistWorkspace.jsx:326.",
        dont: "items={[...navigation, { key: 'help', icon: <QuestionCircleOutlined />, label: 'Help' }]}",
        do: "items={navigation} bottomItems={bottomNavigation}",
      },
      {
        id: "rule/sidebar-top-line",
        rule: "When a page draws its own header or top bar beside the sidebar, centre it on `sidebarTopLine(token)` instead of a number, because the logo row moves with the theme’s control height and the page’s header should stay level with it.",
        evidence:
          "CodingPage.jsx:829, CodeSetEditor.jsx:164, PlaylistWorkspace.jsx:185.",
        dont: "style={{ '--coding-top-line': '32px' }}",
        do: "style={{ '--coding-top-line': `${sidebarTopLine(token)}px` }}",
      },
      {
        id: "rule/sidebar-notification-strong",
        rule: "When you write a notification’s `message`, put who and what in `<strong>` instead of plain text, because the panel reads the rest as secondary and the strong parts are what people scan for.",
        evidence:
          "Notifications.jsx:14 (its JSDoc); navigation.jsx:70 and :83; sidebarDemo.jsx:35.",
        dont: "message: 'Jordan M. mentioned you on Kolisi carry, short-side press'",
        do: "message: <><strong>Jordan M.</strong> mentioned you on <strong>Kolisi carry, short-side press</strong></>",
      },
    ],
    content: [
      "Item labels: the page’s plural noun, one or two words: “Matches”, “Playlists”, “Datasets”.",
      "Footer menu: “Account settings”, “Switch dataset”, “Log out” (red, last, after a divider). Theme is added for you.",
      "Notification `message`: a sentence with no full stop, its who and what in `<strong>`: “Amy Clarke shared Defence review with you”.",
      "Notification `meta`: when, then where, joined by “ · ”: “2m · New Playlist”, “Yesterday · Tuesday team meeting”.",
      "Notification `group`: a day heading, “Today”, “Earlier”. Groups keep the order they first appear in.",
    ],
    limits: [
      "Expanded width 220–400px by default; collapsed 56px. Over the page on a phone, at most 400px.",
      "The notifications panel is 384px wide (or the screen less 16px) and its list 400px tall, less on short screens; on a phone it’s a bottom sheet the screen’s width, min(640px, 85dvh) tall.",
      "Measured (Playwright, 1440×900, dark; the app’s sidebar on / taken to 220px with Home on its edge, words swapped in): an item’s label has 154px at 14px before it’s cut with an ellipsis, about 21 characters (“Training sessions and”, 143px). Every current label fits; the longest, “Tenant groups”, is 95px. The footer’s two lines share 68px beside the avatar and ⋯: a user name of about 9 characters at 14px (“Alexandra”) and a dataset name of about 10 at 12px (“Springboks”). The app’s own user, “John McGinn” (87px), is already cut at 220px.",
    ],
  },

  accessibility: [
    "A `nav` named “Main”. The pages are an antd inline `Menu`; collapsed, each item’s name is its tooltip and a submenu opens as a flyout.",
    'Expanded: Collapse sidebar (or Close sidebar, over the page) is a button with `aria-expanded="true"`. Collapsed: it’s hidden and the logo is the Expand sidebar button, `aria-expanded="false"`. The wordmark is an image named “Code”.',
    'The footer row is a native `button` named by its dataset and person (“Demo John McGinn”), with `aria-haspopup="menu"` (`"dialog"` over the page on a phone, where it opens a bottom sheet named “Account”) and `aria-expanded`. Opened with Enter or Space, focus moves into the menu; by pointer it stays put. When the desktop menu closes, focus goes back to the row.',
    "The Theme row’s switch is an antd `Segmented`, its options named Light and Dark.",
    'The bell is named “Notifications” or “Notifications, 2 unread”, with `aria-haspopup="dialog"` and `aria-expanded`. Its panel is a `role="dialog"` named Notifications; opened from the keyboard it takes focus, and Escape closes it and puts focus back on the bell. Each notification is a button; an unread one starts “Unread:” for screen readers.',
    'The edge is a focusable `role="separator"` named “Resize sidebar” with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`. Left and Right arrows move it 16px (64px with Shift), Home and End go to the limits, Enter collapses it.',
    "Under `prefers-reduced-motion: reduce`, the width, padding and drill-in motions stop.",
    "From the code. Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Colour: surface and items",
      items: [
        {
          name: "itemBg",
          kind: "component",
          component: "Menu",
          controls: "The light sidebar’s surface.",
        },
        {
          name: "darkItemBg",
          kind: "component",
          component: "Menu",
          controls: "The dark sidebar’s surface.",
          from: "`colorBgLayout` a quarter of the way to black (theme.js)",
        },
        {
          name: "itemColor",
          kind: "component",
          component: "Menu",
          controls: "Light: items and icon buttons at rest.",
          from: "#737373 in light (theme.js)",
        },
        {
          name: "darkItemColor",
          kind: "component",
          component: "Menu",
          controls: "Dark: items and icon buttons at rest.",
        },
        {
          name: "itemHoverColor",
          kind: "component",
          component: "Menu",
          controls: "Light: items and icon buttons on hover.",
        },
        {
          name: "darkItemHoverColor",
          kind: "component",
          component: "Menu",
          controls: "Dark: items and icon buttons on hover.",
        },
        {
          name: "itemHoverBg",
          kind: "component",
          component: "Menu",
          controls: "Light: the footer row’s and the rail bell’s hover fill.",
        },
        {
          name: "darkItemHoverBg",
          kind: "component",
          component: "Menu",
          controls: "Dark: the footer row’s and the rail bell’s hover fill.",
        },
        {
          name: "itemSelectedBg",
          kind: "component",
          component: "Menu",
          controls: "Light: a collapsed submenu holding the current page.",
        },
        {
          name: "darkItemSelectedBg",
          kind: "component",
          component: "Menu",
          controls: "Dark: a collapsed submenu holding the current page.",
        },
        {
          name: "itemSelectedColor",
          kind: "component",
          component: "Menu",
          controls: "Light: its words.",
        },
        {
          name: "darkItemSelectedColor",
          kind: "component",
          component: "Menu",
          controls: "Dark: its words.",
        },
        {
          name: "textHoverBg",
          kind: "component",
          component: "Button",
          controls: "The ⋮ and bell’s hover fill, in the sidebar’s mode.",
        },
      ],
    },
    {
      group: "Colour: footer and notifications",
      items: [
        {
          name: "footerTextColor",
          kind: "component",
          component: "Menu",
          controls: "Light: the person’s name.",
        },
        {
          name: "darkFooterTextColor",
          kind: "component",
          component: "Menu",
          controls: "Dark: the person’s name.",
        },
        {
          name: "footerSecondaryTextColor",
          kind: "component",
          component: "Menu",
          controls: "Light: the dataset’s name.",
        },
        {
          name: "darkFooterSecondaryTextColor",
          kind: "component",
          component: "Menu",
          controls: "Dark: the dataset’s name.",
        },
        {
          name: "colorSuccess",
          kind: "global",
          controls:
            "The unread dots, on the bell and in the panel; an app notification’s icon.",
        },
        {
          name: "colorSuccessBg",
          kind: "global",
          controls: "Behind an app notification’s icon.",
        },
        {
          name: "colorFillQuaternary",
          kind: "global",
          controls: "An unread notification’s fill.",
        },
        {
          name: "colorFillTertiary",
          kind: "global",
          controls: "A notification’s hover fill.",
        },
        {
          name: "colorText",
          kind: "global",
          controls: "A notification’s strong words.",
        },
        {
          name: "colorTextSecondary",
          kind: "global",
          controls:
            "A notification’s other words, the day headings, the empty message.",
        },
        {
          name: "colorTextHeading",
          kind: "global",
          controls: "The panel’s title.",
        },
        {
          name: "colorTextPlaceholder",
          kind: "global",
          controls: "Behind a person’s initials.",
        },
        {
          name: "colorFill",
          kind: "global",
          controls: "The panel’s scrollbar thumb.",
        },
        {
          name: "colorTextQuaternary",
          kind: "global",
          controls: "The panel’s scrollbar thumb on hover.",
        },
        {
          name: "colorIcon",
          kind: "global",
          controls: "The drill-in chevron over the page.",
        },
        {
          name: "colorPrimaryBorder",
          kind: "global",
          controls: "The focus ring on the footer row and notifications.",
        },
      ],
    },
    {
      group: "Type",
      items: [
        { name: "fontFamily", kind: "global", controls: "Everything in it." },
        {
          name: "fontWeightNormal",
          kind: "global",
          controls: "Labels and names; the panel’s title and headings.",
        },
        {
          name: "fontWeightLight",
          kind: "global",
          controls: "A notification’s secondary words.",
        },
        {
          name: "fontSize",
          kind: "global",
          controls: "The person’s name; the panel’s title.",
        },
        {
          name: "fontSizeSM",
          kind: "global",
          controls:
            "The dataset’s name; a notification’s meta and the day headings.",
        },
        {
          name: "lineHeightSM",
          kind: "global",
          controls: "A notification’s meta and the day headings.",
        },
        {
          name: "fontSizeLG",
          kind: "global",
          controls: "An app notification’s icon.",
        },
        {
          name: "fontSizeIcon",
          kind: "global",
          controls: "The submenu chevrons.",
        },
      ],
    },
    {
      group: "Space and size",
      items: [
        {
          name: "itemPaddingInline",
          kind: "component",
          component: "Menu",
          controls: "An item’s inset; with the icon, where every row lines up.",
        },
        {
          name: "iconSize",
          kind: "component",
          component: "Menu",
          controls:
            "The item icons, and the icon column the logo and avatar centre on.",
        },
        {
          name: "iconMarginInlineEnd",
          kind: "component",
          component: "Menu",
          controls:
            "Between an item’s icon and label; sets the submenu indent.",
        },
        {
          name: "itemBorderRadius",
          kind: "component",
          component: "Menu",
          controls: "The footer row’s and rail bell’s corners.",
        },
        {
          name: "collapsedWidth",
          kind: "component",
          component: "Menu",
          controls: "The rail’s width (56).",
        },
        {
          name: "activeBarBorderWidth",
          kind: "component",
          component: "Menu",
          controls: "The edge line’s width, taken off the rows.",
        },
        {
          name: "trackPadding",
          kind: "component",
          component: "Segmented",
          controls: "How far the Theme switch bleeds past the row’s end.",
        },
        {
          name: "controlHeight",
          kind: "global",
          controls:
            "The logo button and the icon buttons (32); the top line is half of it below 16px.",
        },
        {
          name: "marginXS",
          kind: "global",
          controls: "The rows’ inset from the sidebar’s sides.",
        },
        {
          name: "marginXXS",
          kind: "global",
          controls: "Between the ⋮ and the bell.",
        },
        {
          name: "paddingXS",
          kind: "global",
          controls: "Under the logo row; around the footer avatar.",
        },
        {
          name: "paddingXXS",
          kind: "global",
          controls: "The collapsed footer row’s padding.",
        },
        {
          name: "padding",
          kind: "global",
          controls: "The panel’s title and tabs inset.",
        },
        {
          name: "paddingSM",
          kind: "global",
          controls: "Above the panel’s title.",
        },
        {
          name: "marginSM",
          kind: "global",
          controls: "Between a notification’s avatar and its words.",
        },
        {
          name: "borderRadiusLG",
          kind: "global",
          controls: "A notification’s corners.",
        },
        {
          name: "lineWidth",
          kind: "global",
          controls: "The line under the logo row.",
        },
        {
          name: "lineWidthFocus",
          kind: "global",
          controls: "The focus ring’s width.",
        },
      ],
    },
    {
      group: "Motion",
      items: [
        {
          name: "motionDurationMid",
          kind: "global",
          controls: "Collapsing and expanding; the ⋮ and bell lighting up.",
        },
        {
          name: "motionDurationFast",
          kind: "global",
          controls: "The chevrons leaving, and the logo’s crossfade.",
        },
        {
          name: "motionDurationSlow",
          kind: "global",
          controls: "The footer row’s hover fill.",
        },
        {
          name: "motionEaseOutQuint",
          kind: "global",
          controls: "The edge’s ease as it collapses.",
        },
        {
          name: "motionEaseOut",
          kind: "global",
          controls: "Labels fading as the edge passes.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "app-shell",
      when: "The frame the Sidebar goes in; on a phone it opens the Sidebar over the page.",
    },
    {
      slug: "dropdown",
      when: "A row’s own actions, rather than the person’s.",
    },
  ],

  sources: [
    "src/components/Sidebar/Sidebar.jsx (props JSDoc, behaviour, tokens)",
    "src/components/Sidebar/Notifications.jsx (SidebarNotification, the panel)",
    "src/components/Sidebar/DatasetSwitcher.jsx (switchDatasetItem, datasetFromKey, DatasetAvatar)",
    "src/components/Sidebar/Sidebar.css (motion, edge, focus, panel size)",
    "src/theme.js (Menu itemColor, itemHeight, darkItemBg)",
    "src/stories/Sidebar.stories.jsx and src/stories/sidebarDemo.jsx (Playground, All variants)",
    "Call sites: AppFrame.jsx, PlaylistWorkspace.jsx, useAccount.jsx, navigation.jsx, CodingPage.jsx, CodeSetEditor.jsx",
  ],
  conflicts: [
    "The edge’s colours are written in Sidebar.jsx:306-307 (`rgba(0, 0, 0, 0.08)`, `#4ade80` and their dark pair), and again in theme.js (Playlist `panelBorderColor`) and PlaylistWorkspace.jsx. They aren’t tokens, so they aren’t listed under Tokens.",
    "The footer avatar is 36px by a value in the code (Sidebar.jsx:266: “no token sits at 36”), not a token.",
  ],
  guessed: [
    "Grouping `collapsed`, `theme`, `notifications`, `userMenu`/`onThemeChange` and `bottomItems` as variant axes: they change what it looks like and does; there’s no `variant` prop.",
    "The examples follow the docs page’s colour mode through `useMode`, as AppFrame does; Theme switch’s Theme row switches its own frame’s mode.",
    "“When not to use” for antd Tabs and antd Breadcrumb: judgement, not a written rule.",
  ],
  defects: [
    "The resize edge’s only focus cue is a 2px green line (`outline: none`); on the light sidebar it’s `#4ade80` on white, about 1.7:1, under the 3:1 WCAG 1.4.11 asks for. Smallest fix: give `.sidebar-resize:focus-visible` the `--sidebar-focus-ring` outline the footer row uses.",
    'In Switch dataset, the current dataset is marked only by a check icon, which antd names “check”, so a screen reader hears “Demo check” rather than that it’s current. Smallest fix: `<CheckOutlined aria-label="Current dataset" />` in DatasetSwitcher.jsx:45.',
  ],
};

export default entry;
