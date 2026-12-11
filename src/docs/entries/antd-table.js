import Matches from "../examples/antd-table/Matches";
import ExportFiles from "../examples/antd-table/ExportFiles";

const entry = {
  slug: "antd-table",
  name: "Table",
  description:
    "Lays out records in rows and columns, so people can compare, sort and filter them and open one.",
  import: "import { Table } from 'antd';",
  source: "antd (themed in src/theme.js and src/table.css)",
  runtime: "client",
  storybook: "ant-design-data-display-table--playground",
  antd: { url: "https://ant.design/components/table" },
  hide: ["usage"],

  examples: [
    {
      component: Matches,
      file: "antd-table/Matches.jsx",
      title: "Bordered, as the app’s lists are",
      caption:
        "The name links to the match, Teams filters with checkboxes and an Apply button, a tag sits alone in its cell, and the More menu has no line before it. The bottom corners round like the top ones.",
    },
    {
      component: ExportFiles,
      file: "antd-table/ExportFiles.jsx",
      title: "Small",
      caption:
        "Tighter cells, for a table inside an expanded row (the Files page’s exports).",
    },
  ],

  adjustments: [
    {
      what: "Header weight",
      change:
        "Header text is `fontWeightNormal` (500), not antd’s `fontWeightStrong` (600).",
      why: "Figma’s table header is the normal weight.",
      source: "theme.js:118–119",
    },
    {
      what: "Header fill (light)",
      change:
        "`headerBg` is the tertiary fill, 5% black (`#f2f2f2` on white). Figma’s export gives 2% black (`#fafafa`). Dark keeps Figma’s 4% white.",
      why: "Light’s 2% header was the very colour of the page behind it, so it vanished into it. 5% sits under the page’s `#fafafa` and over the white rows.",
      source: "theme.js:202–211, 256–264",
    },
    {
      what: "Lines (light)",
      change:
        "`borderColor` and `headerSplitColor` are `#ebebeb`, up from Figma’s `#f4f4f4`. Dark keeps `#27272a`.",
      why: "`#f4f4f4` barely showed. `#ebebeb` shows, and stays short of the inputs’ `#d9d9d9`, which would grid the table.",
      source: "theme.js:256–264",
    },
    {
      what: "Rows (dark)",
      change:
        "The table’s ground, `colorBgContainer`, is `#161617`, down from Figma’s `#181819`. The header is a tint over it, so it darkens with it.",
      why: "Closer to the page (`#101012`), so tables sit in it rather than on it, as cards and inputs do.",
      source: "theme.js:223–233",
    },
    {
      what: "Selected row",
      change:
        "`rowSelectedHoverBg` (and `controlItemBgActiveHover`) take the selected fill, `#f4f4f4` light and `#29292e` dark, instead of Figma’s blue (`#bae0ff`, `#112545`). Dark’s `rowSelectedBg` is `#29292e`, down from `#303036`.",
      why: "The blue is antd’s default, left in Figma for hover states; Prism has no blue. Dark’s `#303036` read too light, near a hover.",
      source: "theme.js:109–119, 303–311",
    },
    {
      what: "Filter button’s word",
      change:
        "The filter dropdown’s confirm button says “Apply”, not antd’s “OK”, through the `locale` Prism passes to `ConfigProvider`.",
      why: "No button is labelled in capitals: each says what it does, in sentence case.",
      source: "theme.js:341–345",
    },
    {
      what: "Filter dropdown",
      change:
        "Its button row is 8px above and below and 12px at the sides; Reset (a link) has no side padding, so its word lines up with the checkboxes; both buttons are 28px tall, not 24px. It floats with the 1px outline and faint shadow every floating surface has (`boxShadowSecondary`).",
      why: "12px is every menu’s inset (4px around the list, 8px in each item). At 24px a 14px label had 1px to the button’s edge.",
      source: "table.css:41–57; theme.js:149–152",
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

  variants: [
    {
      axis: "bordered",
      values: [
        {
          value: "true",
          job: "Every list page’s table and Home’s recent matches: lines between the columns. 8 call sites (7 through Data Table).",
        },
      ],
    },
    {
      axis: "expandable",
      values: [
        {
          value: "expandRowByClick",
          job: "Files: a click on the row opens its exports under it (FilesTable.jsx:127). 1 call site.",
        },
      ],
    },
    {
      axis: "size",
      values: [
        {
          value: "small",
          job: "A table inside an expanded row (FilesTable.jsx:208). 1 call site.",
        },
        { value: "large", job: "The default, everywhere else." },
      ],
    },
  ],

  states: [
    {
      name: "Row hover",
      does: "The row takes `rowHoverBg`. In 7 of the app’s tables a click on the row opens its record; in Files’ it expands the row (FilesTable.jsx:127).",
    },
    {
      name: "Filtered",
      does: "The column’s filter icon is filled; Reset clears it. 5 columns filter with checkboxes, 1 (Matches’ Date) with a date range.",
    },
    {
      name: "Sorted",
      does: "The header shows the sort direction. 1 column sorts (Matches’ Date, matches.jsx:168).",
    },
    {
      name: "Loading",
      does: "A spinner over the table. Data Table shows it only before the first batch, at the height of the rows to come.",
    },
    {
      name: "Empty",
      does: "antd’s “No data”, or the page’s own `locale.emptyText` (Datasets’ no-results message, DatasetsTable.jsx:83).",
    },
  ],

  props: [
    {
      name: "locale.filterConfirm",
      type: "string",
      default: "'Apply'",
      description:
        "Set through `ConfigProvider`’s `locale` (theme.js:345), not on the Table. antd’s English default is “OK”.",
    },
  ],

  accessibility: [
    "A native `table`: header cells are `th` in a `thead`, so screen readers read each cell with its column’s name.",
    "The row’s click opens the record, but only the name link reaches it from the keyboard: put a `table-link` link in the first column, as every list in the app does.",
    "An actions column has no visible heading: give it a visually hidden title (“Actions”), as every list in the app does, or axe flags an empty header. Its button needs an `aria-label` that names the row (“More actions for Springboks vs New Zealand”).",
    "Light’s header words are `#151515` on `#f2f2f2` (16.3:1); dark’s rows are `#eeeeee` on `#161617` (15.6:1).",
    'A column’s filter icon is a `span` with `role="button"` and `tabindex="-1"` (antd’s own): Tab passes it on this page, so a filter can’t be opened from the keyboard.',
    "axe on this page, both modes: no failures in the examples.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "headerBg",
          kind: "component",
          component: "Table",
          controls: "The header’s fill.",
          from: "colorFillTertiary in light",
        },
        {
          name: "borderColor",
          kind: "component",
          component: "Table",
          controls: "Lines between rows and, bordered, between columns.",
        },
        {
          name: "headerSplitColor",
          kind: "component",
          component: "Table",
          controls: "The lines between header cells.",
        },
        {
          name: "colorBgContainer",
          kind: "component",
          component: "Table",
          controls: "The rows’ ground.",
        },
        {
          name: "rowHoverBg",
          kind: "component",
          component: "Table",
          controls: "A hovered row.",
        },
        {
          name: "rowSelectedBg",
          kind: "component",
          component: "Table",
          controls: "A selected row.",
        },
        {
          name: "rowSelectedHoverBg",
          kind: "component",
          component: "Table",
          controls: "A selected row, hovered.",
          from: "controlItemBgActive",
        },
        {
          name: "colorFillTertiary",
          kind: "global",
          controls: "The light header’s fill, shared with other grey fills.",
        },
        {
          name: "colorBgContainer",
          kind: "global",
          controls: "Cards, inputs and tables, `#161617` in dark.",
        },
      ],
    },
    {
      group: "Type and shape",
      items: [
        {
          name: "fontWeightStrong",
          kind: "component",
          component: "Table",
          controls: "The header’s weight.",
          from: "fontWeightNormal",
        },
        {
          name: "headerBorderRadius",
          kind: "component",
          component: "Table",
          controls: "All four corners (table.css rounds the bottom two too).",
        },
      ],
    },
  ],

  related: [
    {
      slug: "data-table",
      when: "Every list page (Datasets, Matches, Playlists, Tags, Code sets, Files): it wraps Table, loads more as it’s scrolled and sets the list rules. Use it for a list of records; use Table itself only for a short, fixed set (Home’s recent matches, an expanded row’s files).",
    },
    {
      slug: "overflow-menu",
      when: "The More button in a row’s actions column.",
    },
    {
      slug: "tag",
      when: "A status or kind in a cell.",
    },
    {
      slug: "empty-state",
      when: "What the table says when there’s nothing to show.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, applyAdjustments, toneDownSelected, locale)",
    "src/table.css",
    "tokens/light.json, tokens/dark.json (Figma’s Table values)",
    "node_modules/antd/es/table/style (which tokens the table reads)",
    "src/stories/Table.stories.jsx",
    "src/components/DataTable/DataTable.jsx, src/app/(code)/HomePage.jsx, src/data/*Table.jsx",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [
    "Dark’s filter dropdown keeps Figma’s `#181819` (`filterDropdownBg`), the old container colour, while the rows are `#161617`: the copy has its own name, so the dark container change (theme.js:223–233) misses it.",
  ],
  guessed: [],
  defects: [],
};

export default entry;
