import Default from "../examples/data-table/Default";
import Empty from "../examples/data-table/Empty";
import LoadMore from "../examples/data-table/LoadMore";
import MoreMenu from "../examples/data-table/MoreMenu";
import Small from "../examples/data-table/Small";

const entry = {
  slug: "data-table",
  name: "Data Table",
  description:
    "Data Table lists a long run of records of one kind for people to find, sort and open, loading the next batch as they scroll instead of paging.",
  import:
    "import { CellMeta, DataTable, useInfiniteRows } from '@/components/DataTable';",
  source: "src/components/DataTable/DataTable.jsx",
  runtime: "client",
  storybook: null,
  parts: [
    {
      name: "useInfiniteRows(fetchPage, key)",
      job: "Fetches rows a batch at a time from `fetchPage(offset)` (which resolves `{ rows, total }`) and returns `rows`, `total`, `loading`, `hasMore` and `loadMore`. A new `key` (a search, a filter, a sort) drops what’s loaded and starts over; a batch for an old key is thrown away.",
    },
    {
      name: "CellMeta({ parts })",
      job: "The hidden columns’ values as one grey line under the name, joined with “ · ”, shown only below 768px (table.css). Empty parts are left out.",
    },
    {
      name: "LoadMoreMarker({ hasMore, loading, onLoadMore, spinner })",
      job: "The marker under the rows that asks for the next batch; use it on its own under a grid (PlaylistsGrid.jsx:66).",
    },
  ],

  examples: [
    {
      component: Default,
      file: "data-table/Default.jsx",
      title: "Default",
      caption:
        "A few rows, all there at once: the name first, a count in a 120px column in tabular figures, the description last, cut to one line and hidden below 768px.",
    },
    {
      component: LoadMore,
      file: "data-table/LoadMore.jsx",
      title: "Load more",
      caption:
        "`hasMore` and `onLoadMore` from `useInfiniteRows`: scroll it and the next batch of 12 loads before the end comes into view.",
      shows: { axis: "hasMore", value: "true" },
    },
    {
      component: MoreMenu,
      file: "data-table/MoreMenu.jsx",
      title: "More menu",
      caption:
        "Each row’s actions in a ⋯ menu, in a last 56px `table-actions` column with a hidden title. Delete takes the row away.",
      shows: { axis: "actions column", value: "`className: 'table-actions'`" },
    },
    {
      component: Small,
      file: "data-table/Small.jsx",
      title: "Small",
      caption: '`size="small"`: tighter cells, for a table inside another.',
      shows: { axis: "size", value: "'small'" },
    },
    {
      component: Empty,
      file: "data-table/Empty.jsx",
      title: "Empty",
      caption:
        "No rows and nothing more to load: `locale.emptyText` shows an Empty State and the way to add the first.",
      shows: { state: "Empty" },
    },
  ],

  variants: [
    {
      axis: "hasMore",
      values: [
        {
          value: "false (default)",
          job: "A plain table of the rows it’s given, all at once: a short set, like an export’s files.",
        },
        {
          value: "true",
          job: "Loads the next batch as it’s scrolled (`useInfiniteRows`): the marker under the last row asks for it and holds a spinner while it loads. Every list page.",
        },
      ],
    },
    {
      axis: "actions column",
      values: [
        { value: "none", job: "Rows only show, or open on click." },
        {
          value: "`className: 'table-actions'`",
          job: "A last 56px column holding each row’s More (⋯) menu, with no line before it, so it reads as the end of the column before. Every list page.",
        },
      ],
    },
    {
      axis: "size",
      values: [
        {
          value: "not set (default)",
          job: "antd’s full-size cells. Every list page.",
        },
        {
          value: "'small'",
          job: "Tighter cells, passed through to antd’s `Table`. The app’s one small table is an export’s files inside its expanded row (FilesTable.jsx:208, a plain Table).",
        },
      ],
    },
  ],

  states: [
    {
      name: "First load",
      does: "No rows yet and more to come: antd’s loading spinner over an empty body as tall as `placeholderRows` rows, never “No data”. The rows arrive in that room.",
    },
    {
      name: "Loading more",
      does: "A small spinner, named “Loading more”, in the marker under the last row. The marker keeps its room while there’s more, so the page doesn’t jump.",
    },
    {
      name: "All loaded",
      does: "`hasMore` is false: the marker goes and nothing more is asked for.",
    },
    {
      name: "Empty",
      does: "No rows and nothing more: `locale.emptyText` shows: an [Empty State](/docs/empty-state) when there are none, a plain line when a search finds none.",
    },
    {
      name: "Row hover",
      does: "antd’s row hover fill; the call site makes the row a pointer and opens it on click (`onRow`).",
    },
    {
      name: "Focus",
      does: "Tab reaches the name’s link (`.table-link`), which underlines on keyboard focus only, and then the row’s More button.",
    },
    {
      name: "Narrow (below 768px)",
      does: "Columns marked `responsive: ['md']` hide; the name keeps a CellMeta line with their values, and the More column stays.",
    },
  ],

  props: [
    {
      name: "hasMore",
      type: "boolean",
      default: "false",
      description:
        "More rows to load, from `useInfiniteRows`. Leave it out for a short set that’s all there at once: then it’s a plain table.",
    },
    {
      name: "onLoadMore",
      type: "() => void",
      default: "—",
      description:
        "Asks for the next batch. From `useInfiniteRows` (`loadMore`). Needed with `hasMore`.",
    },
    {
      name: "loading",
      type: "boolean",
      default: "false",
      description: "A batch is on its way: shows the marker’s spinner.",
    },
    {
      name: "placeholderRows",
      type: "number",
      default: "12",
      description:
        "How many rows tall the first load is. Match it to a batch (every call site fetches 12).",
    },
    {
      name: "dataSource",
      type: "object[]",
      default: "—",
      description:
        "The rows loaded so far, as they are now (call sites drop deleted ones).",
    },
    {
      name: "locale",
      type: "TableLocale",
      default: "—",
      description: "antd’s; its `emptyText` is replaced during the first load.",
    },
    {
      name: "…rest",
      type: "TableProps",
      default: "—",
      description:
        "Passed to antd’s `Table`: `columns`, `rowKey`, `bordered`, `onRow`, `onChange`, `expandable`. `pagination` is always `false`.",
    },
  ],

  usage: {
    whenToUse: [
      "A page lists every record of one kind for people to search, sort and open (in this app: datasets, code sets, tag types, tags, matches, playlists and exports).",
      "There can be more records than fit in one fetch, and people scan down the list rather than jump to a page number.",
      "An overview shows a few recent records and should read like the full list (Home’s Recent matches, HomePage.jsx:220, follows these rules with a plain Table).",
    ],
    whenNotToUse: [
      {
        text: "Records people recognise by their picture, like playlists shown as cards.",
        instead: "collection-card",
      },
      {
        text: "One thing’s settings, edited and saved together.",
        instead: "section-card",
      },
      {
        text: "Items nested inside other items, which people arrange as a hierarchy (in this app, the tags under a match).",
        instead: "tree",
      },
    ],
    rules: [
      {
        id: "rule/data-table-toolbar-above",
        rule: "When the table is a page’s list, put one line above it, the search then the page’s action, in `PageToolbar`, instead of a search inside the table or an action under it, because every list page reads the same way.",
        evidence:
          "DatasetsTable.jsx:79, MatchesTable.jsx:85, TagsTable.jsx:166; DataTable.jsx:12.",
        dont: "<DataTable title={() => <Input.Search />} … />",
        do: '<PageToolbar search={{ placeholder: "Search matches", value: query, onChange }} actions={<Button type="primary" icon={<PlusOutlined />}>Create match</Button>} />',
      },
      {
        id: "rule/data-table-name-first",
        rule: "When you lay out the columns, put the name first, as a `.table-link` to the record around a Truncated Text, and never give it a filter, instead of a plain name or a name filter, because the row’s click is mouse-only and the link is how the keyboard and new tabs open it; the search already finds by name.",
        evidence:
          "datasets.jsx:38–52, matches.jsx:129–142, TagsTable.jsx:99, codeSets.jsx:307, playlists.jsx:129; DataTable.jsx:14.",
        dont: "{ title: 'Name', dataIndex: 'name', filters: nameFilters }",
        do: "{ title: 'Name', dataIndex: 'name', ellipsis: { showTitle: false }, render: (name, r) => <Link href={href(r)} className=\"table-link\" onClick={(e) => e.stopPropagation()}><TruncatedText>{name}</TruncatedText></Link> }",
      },
      {
        id: "rule/data-table-count-column",
        rule: "When a column is a count or a number, give it 120px and tabular figures instead of letting it size itself, because the figures then line up from row to row and the column doesn’t shift as rows load.",
        evidence:
          "TagsTable.jsx:108–113, codeSets.jsx:318–320, playlists.jsx:155–157, files.jsx:317–319, matches.jsx:165–171, HomePage.jsx:249; DataTable.jsx:16.",
        dont: "{ title: 'Clips', dataIndex: 'clips' }",
        do: "{ title: 'Clips', dataIndex: 'clips', width: 120, responsive: ['md'], render: (n) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{n}</span> }",
      },
      {
        id: "rule/data-table-more-last",
        rule: "When rows have actions, put them in one More (⋯) menu in a last 56px column with class `table-actions` and a visually hidden “Actions” title, instead of buttons in the row or a visible header, because table.css joins it to the column before, and each button is named for its row.",
        evidence:
          "datasets.jsx:76–94, matches.jsx:204–222, TagsTable.jsx:132–160, codeSets.jsx:330–338, playlists.jsx:160–168, files.jsx:335–342; table.css:20–24.",
        dont: "{ title: 'Actions', key: 'actions', render: (_, r) => <><Button>Edit</Button><Button danger>Delete</Button></> }",
        do: "{ key: 'actions', title: <span style={visuallyHidden}>Actions</span>, width: 56, align: 'center', className: 'table-actions', onCell: () => ({ style: { paddingBlock: 0 }, onClick: (e) => e.stopPropagation() }), render }",
      },
      {
        id: "rule/data-table-delete-last",
        rule: "When the More menu can delete, put Delete last, after a divider, red (`danger`), and ask first only when other things go with it, instead of always or never asking, because a confirm on every delete teaches people to click through it.",
        evidence:
          "datasets.jsx:18–23 with DatasetsTable.jsx:56–67; matches.jsx:102–110; TagsTable.jsx:62–76 and CodeSetsTable.jsx:71–80 delete at once when nothing goes with it; DataTable.jsx:18–19.",
        dont: "items: [{ key: 'delete', label: 'Delete' }, { key: 'edit', label: 'Edit' }]",
        do: "items: [{ key: 'edit', icon: <EditOutlined />, label: 'Edit' }, { type: 'divider' }, { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true }]",
      },
      {
        id: "rule/data-table-header-over-actions",
        rule: "When the last data column has a header filter (a Date range), let its header span the More column with `colSpan: 2` and `table-header-over-actions` on wide screens only, instead of a header for each, because the filter icon then sits over the More buttons; under md that column is hidden and the More column needs its own.",
        evidence:
          "matches.jsx:180–181 and :208 with MatchesTable.jsx:27; HomePage.jsx:255–262 and :268; table.css:102–112.",
        dont: "{ title: 'Date', colSpan: 2, onHeaderCell: () => ({ className: 'table-header-over-actions' }) }",
        do: "{ title: 'Date', colSpan: wide ? 2 : 1, onHeaderCell: () => ({ className: wide ? 'table-header-over-actions' : undefined }) }",
      },
      {
        id: "rule/data-table-narrow-cellmeta",
        rule: "When a column isn’t the name or the More menu, mark it `responsive: ['md']` and put its value in the name’s CellMeta, instead of keeping it on a phone, because below 768px only the name and the menu fit.",
        evidence:
          "datasets.jsx:49–72, matches.jsx:139–177, playlists.jsx:132–159, codeSets.jsx:310–326, files.jsx:301–334, HomePage.jsx:235–257; table.css:114–130. Exception: TagsTable.jsx:115 (see Conflicts).",
        dont: "{ title: 'Type', dataIndex: 'type' }",
        do: "{ title: 'Type', dataIndex: 'type', responsive: ['md'] } … <CellMeta parts={[record.type, date]} />",
      },
      {
        id: "rule/data-table-key-restarts",
        rule: "When a search, filter or sort changes which rows exist, pass it in `useInfiniteRows`’ key and apply it in `fetchPage`, instead of antd’s `onFilter` or `sorter` function, because the rows loaded so far are only some of them.",
        evidence:
          "MatchesTable.jsx:40 (search, range, sort), PlaylistsTable.jsx:51, FilesTable.jsx:44, TagItemsTable.jsx:46; matches.jsx:167 (“Sorted by the server, across every match, not just those loaded”).",
        dont: "{ title: 'Round', sorter: (a, b) => a.round - b.round }",
        do: "useInfiniteRows(fetchPage, `${query}\\u0000${sortKey}`)",
      },
      {
        id: "rule/data-table-empty-vs-none-found",
        rule: "When there are no rows, show an Empty State only when there are none at all, and a plain “No datasets match “…”” line when a search finds none, instead of one message for both, because they’re different absences with different ways out.",
        evidence:
          "DatasetsTable.jsx:121–138; the same split in PlaylistPanel.jsx:788–803.",
        dont: 'locale={{ emptyText: <EmptyState figure="drawer" title="No datasets yet" … /> }}',
        do: 'locale={{ emptyText: query.trim() ? <p>No datasets match “{query.trim()}”</p> : <EmptyState figure="drawer" title="No datasets yet" … /> }}',
      },
    ],
    content: [
      "Column titles: sentence case or the page’s Title Case as shipped (“Last Updated” on Datasets, “Last edited” on Playlists); a noun, one or two words. The name column is named for the record (“Match”) or “Name”.",
      "The More button: “More actions for {name}”; its tooltip: “More actions”. Menu items: one verb each (Open, Edit, Duplicate, Delete).",
      "Delete’s confirm: title “Delete {name}?”, then what goes with it and “This can’t be undone.” OK reads Delete.",
      "No match: “No {records} match “{query}””, with curly quotes and no full stop.",
      "CellMeta: the hidden columns’ values in their order, short forms (“Round 4”, “Aug 22, 2026”), joined by the component.",
    ],
    limits: [
      "Batches of 12 at every call site (`fetch…(…, limit = 12)`), asked for 400px before the end comes into view (`prefetch`, DataTable.jsx:23).",
      "Measured (Playwright, 1440×900, the Matches page on the dev server, React’s development build, M1 Pro; rows put into its state): there’s no virtualisation, so every loaded row stays in the page, about 18 elements each. Scrolling stays smooth up to 2,000 rows (no frame over 19ms). What slows is each new batch, since the whole table renders again, freezing the page: about 110ms at 36 rows, 210ms at 250, 440ms at 500, 790ms at 1,000 and 1.8s at 2,000. Past about 250 rows a batch freezes it for over 0.2s. Matches’ Teams filter, which runs over the loaded rows, takes about 90ms at 36 rows, 200ms at 250, 270ms at 500, 380ms at 1,000 and 700ms at 2,000. A new search clears the rows in under 30ms, though at 2,000 it blocks for 280ms. A production build is faster, but the cost still grows with every loaded row.",
    ],
  },

  accessibility: [
    "Rests on antd’s `Table`: a native `<table>` with `<th>` column headers. The More column’s header is a visually hidden “Actions”.",
    "A row’s click (`onRow`) is mouse-only. The keyboard opens a record through the name’s link, which underlines on `:focus-visible` (table.css:36–39), and reaches its actions through the More button, named “More actions for {name}”.",
    "Where Date’s header spans the More column (Matches, Home), that column has no header of its own, so its cells sit under “Date”. See Defects below.",
    'The load-more spinner is antd’s `Spin` (`aria-live="polite"`, `aria-busy`), labelled “Loading more” on an element with no role, so the label isn’t read (see Defects); it’s mounted only while a batch loads. Rows arriving aren’t otherwise announced.',
    "CellMeta is hidden with `display: none` above 767px, so it’s read only on narrow screens, where its columns are gone.",
    "From the code. Not checked with a screen reader.",
  ],

  adjustments: [
    {
      what: "Header weight",
      change:
        "Header text is `fontWeightNormal` (500), not antd’s `fontWeightStrong` (600).",
      why: "Figma’s table header is the normal weight.",
      source: "theme.js:134–135",
    },
    {
      what: "Header fill (light)",
      change:
        "`headerBg` is the tertiary fill, 5% black (`#f2f2f2` on white). Figma’s export gives 2% black (`#fafafa`). Dark keeps Figma’s 4% white.",
      why: "Light’s 2% header was the very colour of the page behind it, so it vanished into it. 5% sits under the page’s `#fafafa` and over the white rows.",
      source: "theme.js:228–237, 282–290",
    },
    {
      what: "Lines (light)",
      change:
        "`borderColor` and `headerSplitColor` are `#ebebeb`, up from Figma’s `#f4f4f4`. Dark keeps `#27272a`.",
      why: "`#f4f4f4` barely showed. `#ebebeb` shows, and stays short of the inputs’ `#d9d9d9`, which would grid the table.",
      source: "theme.js:282–290",
    },
    {
      what: "Rows (dark)",
      change:
        "The table’s ground, `colorBgContainer`, is `#161617`, down from Figma’s `#181819`. The header is a tint over it, so it darkens with it.",
      why: "Closer to the page (`#101012`), so tables sit in it rather than on it, as cards and inputs do.",
      source: "theme.js:249–259",
    },
    {
      what: "Selected row",
      change:
        "`rowSelectedHoverBg` (and `controlItemBgActiveHover`) take the selected fill, `#f4f4f4` light and `#29292e` dark, instead of Figma’s blue (`#bae0ff`, `#112545`). Dark’s `rowSelectedBg` is `#29292e`, down from `#303036`.",
      why: "The blue is antd’s default, left in Figma for hover states; Prism has no blue. Dark’s `#303036` read too light, near a hover.",
      source: "theme.js:125–135, 329–337",
    },
    {
      what: "Filter button’s word",
      change:
        "The filter dropdown’s confirm button says “Apply”, not antd’s “OK”, through the `locale` Prism passes to `ConfigProvider`.",
      why: "No button is labelled in capitals: each says what it does, in sentence case.",
      source: "theme.js:367–371",
    },
    {
      what: "Filter dropdown",
      change:
        "At least 160px wide, not antd’s 120px. Its button row is 8px above and below and 12px at the sides; Reset (a link) has no side padding, so its word lines up with the checkboxes; both buttons are 28px tall, not 24px. It floats with the 1px outline and faint shadow every floating surface has (`boxShadowSecondary`).",
      why: "At 120px, short choices (Datasets’ sports) pulled Reset and Apply together until they read as one control. 12px is every menu’s inset (4px around the list, 8px in each item). At 24px a 14px label had 1px to the button’s edge.",
      source: "table.css:41–63; theme.js:173–176",
    },
    {
      what: "Rounded bottom corners",
      change:
        "The bottom corners round like the header’s (`headerBorderRadius`, 8px), and so do the last row’s end cells, so their borders and hover follow the curve. Square when the table has a footer.",
      why: "antd rounds only the header.",
      source: "table.css:4–18",
    },
    {
      what: "Actions column",
      change:
        "A column with `className: 'table-actions'` (the row’s More button) has no line before it, in the header or the rows.",
      why: "It reads as the end of the column before it.",
      source: "table.css:20–24",
    },
    {
      what: "Name link",
      change:
        'A link with `className="table-link"` in a cell keeps the cell’s colour and has no underline, until it’s reached with the keyboard.',
      why: "The whole row opens the record and its hover says so; the underline on focus shows where the keyboard is.",
      source: "table.css:26–39",
    },
    {
      what: "Tag in a cell",
      change:
        "A tag alone in a cell is aligned to the top of the line, not its baseline.",
      why: "On the baseline it pushed the row a pixel taller than a row of plain text.",
      source: "table.css:59–63",
    },
    {
      what: "Date range filter, header over actions, narrow meta",
      change:
        "Three classes for the app’s own columns: `table-date-range-filter` puts a range picker’s calendar in the filter dropdown’s one surface; `table-header-over-actions` keeps a header spanning the actions column at the start, its filter icon over the More buttons; `table-cell-meta` shows the hidden columns as a grey line under the name below 768px.",
      why: "Matches’ Date filter, Matches’ Date header and Data Table’s narrow layout.",
      source: "table.css:65–124",
    },
  ],

  tokens: [
    {
      group: "Table (antd component tokens)",
      items: [
        {
          name: "headerBg",
          kind: "component",
          component: "Table",
          controls: "The header row’s fill.",
          from: "light: `colorFillTertiary` (theme.js:289)",
        },
        {
          name: "borderColor",
          kind: "component",
          component: "Table",
          controls: "The table’s lines.",
          from: "light: #ebebeb (theme.js:289)",
        },
        {
          name: "headerSplitColor",
          kind: "component",
          component: "Table",
          controls: "The lines between header cells.",
          from: "light: #ebebeb (theme.js:289)",
        },
        {
          name: "fontWeightStrong",
          kind: "component",
          component: "Table",
          controls: "The header’s weight: the normal weight, not antd’s 600.",
          from: "`fontWeightNormal` (theme.js:135)",
        },
        {
          name: "headerBorderRadius",
          kind: "component",
          component: "Table",
          controls:
            "The corners, top and bottom (table.css rounds the bottom to match).",
        },
      ],
    },
    {
      group: "Colour",
      items: [
        {
          name: "colorTextSecondary",
          kind: "global",
          controls: "CellMeta’s line under the name.",
        },
      ],
    },
    {
      group: "Space and size",
      items: [
        {
          name: "fontSize",
          kind: "global",
          controls:
            "With `lineHeight`, a row’s text height, for the first load’s room.",
        },
        {
          name: "lineHeight",
          kind: "global",
          controls: "A row’s line, for the first load’s room.",
        },
        {
          name: "padding",
          kind: "global",
          controls:
            "A cell’s padding above and below, for the first load’s room; the marker’s padding.",
        },
        {
          name: "lineWidth",
          kind: "global",
          controls: "The line under each row, for the first load’s room.",
        },
        {
          name: "controlHeightLG",
          kind: "global",
          controls:
            "With `padding` above and below, the load-more marker’s height.",
        },
      ],
    },
  ],

  related: [
    { slug: "dropdown", when: "The More menu at each row’s end." },
    { slug: "empty-state", when: "The body when there are no records yet." },
    { slug: "tag", when: "A Status column’s values." },
  ],

  sources: [
    "src/components/DataTable/DataTable.jsx (DataTable, useInfiniteRows, LoadMoreMarker, the list-table rules comment)",
    "src/components/DataTable/CellMeta.jsx",
    "src/table.css (corners, actions column, link focus, header over actions, CellMeta below 768px)",
    "src/narrowActions.css (the toolbar’s action on a phone)",
    "src/theme.js:135, :289 (Table tokens)",
    "Call sites: src/data/DatasetsTable.jsx, MatchesTable.jsx, TagsTable.jsx, TagItemsTable.jsx, PlaylistsTable.jsx, CodeSetsTable.jsx, FilesTable.jsx, PlaylistsGrid.jsx; columns in datasets.jsx, matches.jsx, playlists.jsx, codeSets.jsx, files.jsx; HomePage.jsx (Recent matches)",
    "No story of its own; AppShell.stories.jsx renders it inside the shell.",
  ],
  conflicts: [
    "DataTable.jsx:20 says only the name and the menu stay on narrow screens, but Tags’ Plural name column (TagsTable.jsx:115) has no `responsive`, so it stays too. No rule settles it; not chosen. The rule is written from the comment and the other six tables.",
    "Matches’ Teams filter runs in the browser over the rows loaded so far (`onFilter`, matches.jsx:150), where Playlists, Files and Tag items send their filters to the server through the key (PlaylistsTable.jsx:51, FilesTable.jsx:44, TagItemsTable.jsx:46). No rule settles it; the key rule follows the majority and matches.jsx:167’s own comment for sorting.",
  ],
  guessed: [
    "`bordered` isn’t a variant: every call site passes it, so it isn’t a choice anyone makes here.",
    "The actions column as a variant axis: a column pattern read from the call sites and table.css, not a prop. `size` is antd’s own prop, passed through; no call site sets it on a Data Table.",
    "“When not to use” for Tree and Collection Card: judgement from what each page shows, not a written rule.",
    "The Table component tokens listed are the ones theme.js sets or table.css reads by name; antd reads many more.",
    "The reason given for asking before a delete only when other things go with it (confirms on every delete get clicked through) is a named principle, not written in the code, which states only the rule (DataTable.jsx:18–19).",
  ],
  defects: [
    "If `fetchPage` rejects, `useInfiniteRows` leaves `loading` true for good (DataTable.jsx:55–59 has no catch): the spinner stays, nothing more is asked for, and nothing says why. Smallest fix: catch it, set `loading: false`, and return an `error` the page can show with a Retry.",
    "Where Date’s header spans the More column (`colSpan: 0` on actions, matches.jsx:208, HomePage.jsx:268), the More buttons’ cells sit under the Date header, so a screen reader reads them as dates’ cells. Each button’s own name still says what it is. Smallest fix: keep the actions column’s own visually hidden header and move the filter icon over it with CSS.",
    'Measured (axe): the load-more spinner’s `aria-label="Loading more"` is on antd Spin’s `div`, which has no role, so the name isn’t read (DataTable.jsx:132). Smallest fix: `role="status"` on a wrapper with the words as hidden text.',
  ],
};

export default entry;
