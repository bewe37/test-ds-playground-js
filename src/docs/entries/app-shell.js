import Bleed from "../examples/app-shell/Bleed";
import Default from "../examples/app-shell/Default";
import WithActions from "../examples/app-shell/WithActions";
import WithAside from "../examples/app-shell/WithAside";
import WithBack from "../examples/app-shell/WithBack";
import WithDescription from "../examples/app-shell/WithDescription";
import WithToolbar from "../examples/app-shell/WithToolbar";

const entry = {
  slug: "app-shell",
  name: "App Shell",
  description:
    "App Shell frames every page of the app: the sidebar beside the page, the page’s title and its own actions on one line, and its content under them, with a top bar that opens the sidebar on a phone.",
  import:
    "import { AppShell, PageHeader, PageToolbar } from '@/components/AppShell';",
  source: "src/components/AppShell/AppShell.jsx",
  runtime: "client",
  storybook: "prism-shell-app-shell--playground",
  parts: [
    {
      name: "PageToolbar({ search, actions })",
      job: "The row above a list page’s table: a search box taking the width, the page’s actions at its end, 8px apart. Put it first among the shell’s children. On a phone, a button with an icon shows just its icon.",
    },
    {
      name: "PageHeader({ onBack, title, description, actions })",
      job: "The shell’s own Back and title, on its lines. Used on its own where a phone shows a list as the page (CodeSetEditor.jsx:171, in the aside).",
    },
  ],

  examples: [
    {
      component: Default,
      file: "app-shell/Default.jsx",
      title: "Default",
      frame: { width: 960, height: 560 },
      caption:
        "The sidebar beside the page, and the page’s title on the sidebar’s logo line. The sidebar’s collapse button narrows it to a rail.",
    },
    {
      component: WithDescription,
      file: "app-shell/WithDescription.jsx",
      title: "With description",
      frame: { width: 960, height: 560 },
      caption:
        "`description`: one line under the title on what the page holds.",
      shows: { axis: "header", value: "description" },
    },
    {
      component: WithBack,
      file: "app-shell/WithBack.jsx",
      title: "With back",
      frame: { width: 960, height: 560 },
      caption: "`onBack`: a Back button above the title.",
      shows: { axis: "header", value: "onBack" },
    },
    {
      component: WithActions,
      file: "app-shell/WithActions.jsx",
      title: "With actions",
      frame: { width: 960, height: 560 },
      caption: "`actions`: the page’s own, at the end of the title’s line.",
      shows: { axis: "header", value: "actions" },
    },
    {
      component: WithToolbar,
      file: "app-shell/WithToolbar.jsx",
      title: "With toolbar",
      frame: { width: 960, height: 560 },
      caption:
        "A `PageToolbar` first among the children: the search, then the page’s one action.",
      shows: { axis: "PageToolbar", value: "first among the children" },
    },
    {
      component: WithAside,
      file: "app-shell/WithAside.jsx",
      title: "With aside",
      frame: { width: 960, height: 560 },
      caption:
        "`aside`: the page’s own 280px panel between the sidebar and the page. Pick a code to show it.",
      shows: { axis: "aside", value: "set" },
    },
    {
      component: Bleed,
      file: "app-shell/Bleed.jsx",
      title: "Bleed",
      frame: { width: 960, height: 560 },
      caption:
        "`bleed`: a workspace. No header, padding or max width; the content fills the room and scrolls itself.",
      shows: { axis: "bleed", value: "true" },
    },
    {
      component: Default,
      file: "app-shell/Default.jsx",
      title: "On a phone",
      frame: { width: 390, height: 640 },
      caption:
        "Default at 390px wide. Below 768px the sidebar leaves the page for a drawer, opened from the top bar’s button.",
      shows: { axis: "screen width (not a prop)", value: "below 768px" },
    },
  ],

  variants: [
    {
      axis: "bleed",
      values: [
        {
          value: "false (default)",
          job: "A document: header, 16 or 24px gutters, centred up to `maxWidth`, and the page scrolls. Every list and settings page.",
        },
        {
          value: "true",
          job: "A workspace: the content fills everything beside the sidebar, edge to edge, with no header, padding or max width, and scrolls itself. The coding page and the playlist workspace.",
        },
      ],
    },
    {
      axis: "aside",
      values: [
        { value: "not set", job: "Sidebar, then the page." },
        {
          value: "set",
          job: "A 280px panel of the page’s own between the sidebar and the page, with a line after it; the page’s gutter widens to 24px. On a phone it sits above the page.",
        },
      ],
    },
    {
      axis: "header",
      values: [
        {
          value: "title",
          job: "The page’s name, its `h1`, centred on the sidebar’s logo line. Every list and settings page.",
        },
        {
          value: "description",
          job: "One line under the title on what the page holds, shown only with a `title`. The list pages.",
        },
        {
          value: "onBack",
          job: "A Back button above the title; on a phone, its arrow at the start of the title’s line. A thing’s own settings page.",
        },
        {
          value: "actions",
          job: "The page’s own actions at the end of the title’s line, shown only with a `title`; on a phone, a button with an icon shows just its icon. Delete on a settings page.",
        },
      ],
    },
    {
      axis: "PageToolbar",
      values: [
        { value: "not set", job: "The content starts under the header." },
        {
          value: "first among the children",
          job: "A list page’s search and its action on one line above the list; on a phone, the action shows just its icon.",
        },
      ],
    },
    {
      axis: "narrowShows",
      values: [
        {
          value: "not set",
          job: "On a phone, the aside stacks above the page and both scroll together.",
        },
        {
          value: "'aside'",
          job: "On a phone, only the list shows, the whole screen under the top bar.",
        },
        {
          value: "'page'",
          job: "On a phone, only the item picked from the list shows.",
        },
      ],
    },
    {
      axis: "screen width (not a prop)",
      values: [
        { value: "768px and up", job: "The sidebar sits beside the page." },
        {
          value: "below 768px",
          job: "A top bar with Open sidebar; the sidebar opens over the page as a drawer, leaving a rail’s width of the page to tap back to. Back becomes its arrow at the start of the title’s line.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Wide",
      does: "The sidebar is beside the page and can be collapsed or resized. Only the page scrolls; its scrollbar’s room is always kept, so it doesn’t shift sideways.",
    },
    {
      name: "Narrow",
      does: "Below 768px: the top bar holds Open sidebar. Chosen by CSS, so the first paint is already right before any script runs.",
    },
    {
      name: "Sidebar open (narrow)",
      does: "The sidebar is a drawer over the page, at most 400px wide. Close sidebar, picking a page, a tap on the page or Escape closes it.",
    },
    {
      name: "Skip link shown",
      does: "The first Tab on the page shows “Skip to content” at the top left; Enter moves focus to the page, past the sidebar.",
    },
  ],

  props: [
    {
      name: "sidebar",
      type: "ReactNode",
      default: "—",
      required: true,
      description:
        "Usually a [Sidebar](/docs/sidebar). It keeps its own width; the page takes the rest.",
    },
    {
      name: "title",
      type: "ReactNode",
      default: "—",
      description: "The page’s name, its `h1`, on the sidebar’s logo line.",
    },
    {
      name: "description",
      type: "ReactNode",
      default: "—",
      description:
        "One line under the title on what the page holds. Shown only with a `title`.",
    },
    {
      name: "onBack",
      type: "() => void",
      default: "—",
      description:
        "Shows a Back button above the title (on a phone, its arrow before the title).",
    },
    {
      name: "actions",
      type: "ReactNode",
      default: "—",
      description:
        "The page’s own actions (Delete match), at the end of the title’s line. Shown only with a `title`.",
    },
    {
      name: "maxWidth",
      type: "number",
      default: "1650",
      description:
        "Widest the page gets, header included; centred past it. Settings pages pass 1040.",
    },
    {
      name: "bleed",
      type: "boolean",
      default: "false",
      description:
        "A workspace rather than a document: no header, padding or max width; the content scrolls itself.",
    },
    {
      name: "aside",
      type: "ReactNode",
      default: "—",
      description:
        "A 280px panel of the page’s own beside the sidebar, full height, scrolling on its own.",
    },
    {
      name: "narrowShows",
      type: "'aside' | 'page'",
      default: "—",
      description:
        "With `aside`: which one a phone shows, one at a time. The page switches it as the person goes into an item and back.",
    },
    {
      name: "children",
      type: "ReactNode",
      default: "—",
      description: "The page’s content, 16px apart.",
    },
  ],

  usage: {
    whenToUse: [
      "You’re adding a page to the app: a list of things, a thing’s settings, or the home page.",
      "A page is a workspace (a player, a coding board) that needs every pixel beside the sidebar.",
      "A page is a list and the item picked from it, side by side, like a code set’s codes.",
    ],
    whenNotToUse: [
      { text: "A panel of settings inside a page.", instead: "section-card" },
      {
        text: "A task that should keep the page under it, like creating a tag type.",
        instead: "dialog",
      },
      {
        text: "Only the navigation, without a page beside it.",
        instead: "sidebar",
      },
    ],
    rules: [
      {
        id: "rule/app-shell-through-app-frame",
        rule: "When a page in the app needs the shell, use `AppFrame` with the page’s props instead of building an `AppShell` and `Sidebar` yourself, because it brings the shared navigation, the current page selected, the collapsed state, the dataset and notifications kept between pages.",
        evidence:
          "Every document page: MatchesPage.jsx:10, DatasetsPage.jsx:9, MatchSettings.jsx:118, TagPage.jsx:68, CodingPage.jsx:816. PlaylistWorkspace.jsx:321 is the exception: its own theme state.",
        dont: '<AppShell title="Matches" sidebar={<Sidebar items={navigation} … />}>',
        do: '<AppFrame title="Matches" description="Every match you’ve recorded, with its teams and round.">',
      },
      {
        id: "rule/app-shell-title-prop",
        rule: "When the page has a name, pass it as `title` instead of putting a heading in the content, because the shell makes it the page’s one `h1` and centres it on the sidebar’s logo line.",
        evidence:
          "Every list and settings page passes `title`: MatchesPage.jsx:10, PlaylistsPage.jsx:11, DatasetSettings.jsx:190, TagTypePage.jsx:95. AppShell.jsx:208–218 (the h1) and :67 (centred on the logo line).",
        dont: "<AppShell sidebar={sidebar}><h1>Matches</h1>…</AppShell>",
        do: '<AppShell sidebar={sidebar} title="Matches">…</AppShell>',
      },
      {
        id: "rule/app-shell-delete-in-actions",
        rule: "When a settings page can delete its thing, put Delete in `actions` as a primary danger button with `DeleteOutlined`, instead of in the content, because every settings page has it at the end of the title’s line and on a phone it becomes its icon so the title keeps the line.",
        evidence:
          "DatasetSettings.jsx:195, MatchSettings.jsx:124, TagPage.jsx:74, CodeSetEditor.jsx:212. narrowActions.css.",
        dont: '<AppShell title="Settings" …><Button danger onClick={remove}>Delete</Button></AppShell>',
        do: '<AppShell title="Settings" actions={<Button type="primary" danger icon={<DeleteOutlined />} onClick={remove}>Delete match</Button>} …>',
      },
      {
        id: "rule/app-shell-settings-width",
        rule: "When the page is a form of settings, pass `maxWidth={SETTINGS_WIDTH}` (1040) instead of the default, because a form’s fields shouldn’t stretch across a wide screen, and two columns of fields still fit.",
        evidence:
          "DatasetSettings.jsx:192, MatchSettings.jsx:121, TagTypePage.jsx:99, TagPage.jsx:71, CodeSetEditor.jsx:217. AppFrame.jsx:17.",
        dont: '<AppFrame title="Settings" onBack={back}>',
        do: '<AppFrame title="Settings" onBack={back} maxWidth={SETTINGS_WIDTH}>',
      },
      {
        id: "rule/app-shell-bleed-workspace",
        rule: "When the page is a workspace (a player, a board), pass `bleed` and leave out `title` instead of a document page with a header, because the shell then gives it the whole height and lets it scroll its own parts.",
        evidence: "CodingPage.jsx:816 and PlaylistWorkspace.jsx:321.",
        dont: '<AppShell title="Coding" sidebar={sidebar}><Player /></AppShell>',
        do: "<AppShell bleed sidebar={sidebar}><Player /></AppShell>",
      },
      {
        id: "rule/app-shell-toolbar-first",
        rule: "When a list page has search or a primary action, put a `PageToolbar` first among the children, with a “Search <things>” placeholder and an icon on the action, instead of laying them out yourself, because every list page lines them up the same and on a phone the action shrinks to its icon.",
        evidence:
          "MatchesTable.jsx:85, TagsTable.jsx:166, CodeSetsTable.jsx:92, PlaylistsTable.jsx:96, FilesTable.jsx:113.",
        dont: '<Flex><Input placeholder="Search" /><Button type="primary">Create match</Button></Flex>',
        do: "<PageToolbar search={{ placeholder: 'Search matches', value, onChange }} actions={<Button type=\"primary\" icon={<PlusOutlined />}>Create match</Button>} />",
      },
    ],
    content: [
      "Title: the page’s noun, in sentence case: “Matches”, “Code sets”, “Settings”; or the thing’s own name on its page (a tag’s, a code’s).",
      "Description: one sentence ending in a full stop, saying what the page holds: “Clips gathered for review, yours and those shared with you.” Leave it out on a thing’s own settings page.",
      "Actions: a verb and the thing: “Delete dataset”, “Delete match”, “Delete code”.",
      "Page Toolbar: search placeholder “Search <things>”, lower case after Search (“Search playlists”); action “Create <thing>” or “Add <thing>”, in sentence case.",
    ],
    limits: [
      "The narrow layout starts below 768px (`screenSMMax` 767). The sidebar opened over the page is at most 400px, and leaves 56px of the page showing.",
      "Measured (Playwright, 768×900, dark, sidebar expanded at 280px, a match’s Settings): beside “Delete match” the title gets about 298px, so 34 characters of average English words (269px) stay on one line; beside “Delete tag type”, 34 too. Longer, the title wraps. The actions never wrap or shrink, but they centre on the whole title block, so from the second line they sit between the title’s lines, not on its first. A description gets about 43 characters a line, but with one the actions centre across title and description, below the title’s line; no page sets both today.",
    ],
  },

  accessibility: [
    "An antd `Layout` (`div`). The page is `Layout.Content`, a `main` with `tabIndex={-1}`, so the skip link can move focus to it.",
    "“Skip to content” is the first thing on the page, hidden until focused from the keyboard.",
    "The title is the page’s `h1`. A page that leaves out `title` (`bleed`, or a code set with no code picked) has no `h1` from the shell.",
    "Back is a button with the word Back; on a phone the word is visually hidden but stays its name.",
    "Narrow: the top bar is a `header` with Open sidebar (`aria-expanded`, `aria-controls`). The sidebar opens in an antd `Drawer` (a dialog) named “Sidebar”, focus held in it; Escape closes it.",
    "The aside is an `aside` landmark; name what’s in it (the code set’s list is a `nav` labelled “Codes”).",
    "From the code. Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "bodyBg",
          kind: "component",
          component: "Layout",
          controls: "The ground behind the page (antd Layout).",
          from: "`neutral2` light, `colorBgLayout` dark (theme.js)",
        },
        { name: "colorTextHeading", kind: "global", controls: "The title." },
        {
          name: "colorSplit",
          kind: "global",
          controls: "The line after the aside.",
        },
        {
          name: "colorFill",
          kind: "global",
          controls: "The aside’s scrollbar thumb.",
        },
        {
          name: "colorTextQuaternary",
          kind: "global",
          controls: "The aside’s scrollbar thumb on hover.",
        },
        {
          name: "colorBgElevated",
          kind: "global",
          controls: "The skip link’s surface.",
        },
        {
          name: "colorText",
          kind: "global",
          controls: "The skip link’s words.",
        },
        {
          name: "colorPrimaryBorder",
          kind: "global",
          controls: "The skip link’s outline.",
        },
        {
          name: "colorTextPlaceholder",
          kind: "global",
          controls: "Page Toolbar’s search icon.",
        },
      ],
    },
    {
      group: "Type",
      items: [
        {
          name: "fontSizeHeading5",
          kind: "global",
          controls: "The title’s size, on a line of `lineHeightHeading5`.",
        },
        {
          name: "lineHeightHeading5",
          kind: "global",
          controls:
            "The title’s line, which also sets where it sits on the logo line.",
        },
        {
          name: "fontWeightNormal",
          kind: "global",
          controls: "The title’s weight.",
        },
      ],
    },
    {
      group: "Space",
      items: [
        {
          name: "paddingMD",
          kind: "global",
          controls: "The page’s side gutter on wide screens.",
        },
        {
          name: "paddingLG",
          kind: "global",
          controls: "The gutter beside an aside.",
        },
        {
          name: "padding",
          kind: "global",
          controls:
            "The gutter on a phone, and the gap between the page’s children.",
        },
        {
          name: "paddingXS",
          kind: "global",
          controls: "The top bar’s padding, and the title’s top on a phone.",
        },
        {
          name: "paddingXL",
          kind: "global",
          controls: "Below the page’s content.",
        },
        {
          name: "margin",
          kind: "global",
          controls: "Between the title and its actions.",
        },
        {
          name: "marginXS",
          kind: "global",
          controls: "Between actions, in the header and in Page Toolbar.",
        },
        {
          name: "marginXXS",
          kind: "global",
          controls: "Between the title and its description.",
        },
        {
          name: "marginSM",
          kind: "global",
          controls: "Between Page Toolbar’s search and its actions.",
        },
        {
          name: "paddingInline",
          kind: "component",
          component: "Button",
          controls:
            "Back’s padding, taken off its inset so its arrow lines up with the title.",
        },
      ],
    },
    {
      group: "Size",
      items: [
        {
          name: "controlHeight",
          kind: "global",
          controls:
            "The title line’s least height, so it doesn’t move as actions come and go; Back’s place on the logo line.",
        },
        {
          name: "collapsedWidth",
          kind: "component",
          component: "Menu",
          controls:
            "How much of the page stays showing beside the sidebar opened on a phone.",
        },
        {
          name: "lineWidth",
          kind: "global",
          controls: "The line after the aside.",
        },
      ],
    },
    {
      group: "Breakpoint",
      items: [
        {
          name: "screenSMMax",
          kind: "global",
          controls:
            "At and below it, the narrow shell with the top bar and drawer.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "sidebar",
      when: "What goes in `sidebar`: the app’s navigation and account.",
    },
    {
      slug: "section-card",
      when: "The sections of a settings page’s content.",
    },
    { slug: "data-table", when: "The list under a Page Toolbar." },
  ],

  sources: [
    "src/components/AppShell/AppShell.jsx (props JSDoc, PageHeader)",
    "src/components/AppShell/PageToolbar.jsx",
    "src/components/AppShell/AppShell.css (narrow layout, skip link, aside)",
    "src/narrowActions.css (actions as icons on a phone)",
    "src/theme.js (Layout bodyBg)",
    "src/stories/AppShell.stories.jsx (Playground, All variants, With table)",
    "Call sites: AppFrame.jsx, PlaylistWorkspace.jsx, CodingPage.jsx, CodeSetEditor.jsx, DatasetSettings.jsx, MatchSettings.jsx, TagTypePage.jsx, TagPage.jsx, HomePage.jsx, the list pages, and the tables in src/data/",
  ],
  conflicts: [],
  guessed: [
    "Screen width as a variant axis: it changes the layout, though it isn’t a prop.",
    "`header` and `PageToolbar` as variant axes: `title`, `description`, `onBack` and `actions` are separate props that each add to the header (AppShell.jsx JSDoc, PageHeader), and PageToolbar is a part put first among the children (PageToolbar.jsx), not a prop.",
    "`narrowShows` has no example: it shows only at a phone’s width, and only makes sense as the page switching between the list and the item picked from it.",
    "The examples follow the docs page’s colour mode through `useMode`, as AppFrame does.",
    "“When not to use” for Section Card and Dialog: judgement, not a written rule.",
  ],
  defects: [
    "Narrow: Open sidebar’s `aria-controls` points at the drawer’s id, but antd doesn’t render the drawer until it first opens, so it points at nothing until then. Smallest fix: `forceRender` on the Drawer, or set `aria-controls` only while it’s open.",
  ],
};

export default entry;
