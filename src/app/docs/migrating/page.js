import Link from "next/link";
import { CodeBlock } from "../_components/CodeBlock";
import { Text } from "../_components/Text";
import { Toc } from "../_components/Toc";

export const metadata = {
  title: "Migrating to Prism",
  description:
    "Move an existing app built on plain antd and its own one-off components onto Prism: install it, then move each page onto Prism’s components.",
};

// A guide for teams whose existing app uses plain antd plus components of their own: install Prism (set
// up on /docs/installation, which restyles every antd component they already use), swap the antd imports
// Prism replaces, and replace their one-offs by what each is for. Every snippet is checked against this
// repo: each swap against the component's source, the lint output against the package's ESLint rule.

const SECTIONS = [
  { id: "install", label: "Install Prism" },
  { id: "swaps", label: "Swap antd imports" },
  { id: "one-offs", label: "Replace your one-offs" },
  { id: "lint", label: "Stop new drift" },
  { id: "page-by-page", label: "Work page by page" },
];

const MESSAGE = `// Before: static, outside the ConfigProvider, so it misses the theme
import { message } from "antd";
message.success("Changes saved");

// After: antd's own hook, its holder rendered once in the component
const [toast, holder] = message.useMessage();
toast.success("Changes saved");
`;

const SWAPS = [
  {
    id: "swap-dialog",
    title: "Modal.confirm to Dialog",
    file: "Dialog",
    code: `// Before
import { Modal } from "antd";

Modal.confirm({ title: "Delete this file?", okText: "Delete" });

// After
import { useDialog } from "@mobii/prism";

const [dialog, holder] = useDialog(); // render {holder} once in the component
dialog({
  title: "Delete this file?",
  content: "This can’t be undone.",
  okText: "Delete",
  okButtonProps: { danger: true },
});
`,
    note: "`useDialog` returns `[dialog, holder]`; `dialog(config)` takes antd’s `Modal.confirm` config. A `Modal` that holds a form (create, rename) stays antd’s `Modal`: the theme styles it, and the app passes `centered` and `mask={{ blur: true }}` so it sits like a Dialog.",
  },
  {
    id: "swap-dropdown",
    title: "Dropdown",
    file: "Dropdown",
    code: `// Before
import { Dropdown } from "antd";

// After: the same props, plus the sheet's name on a phone
import { Dropdown } from "@mobii/prism";

<Dropdown
  title="Untitled file"
  menu={{
    items: [
      { key: "edit", label: "Edit" },
      { key: "share", label: "Share" },
      { key: "duplicate", label: "Duplicate" },
      { type: "divider" },
      { key: "delete", label: "Delete", danger: true },
    ],
  }}
>
  <Button icon={<MoreOutlined />} aria-label="More actions for Untitled file" />
</Dropdown>;
`,
    note: "It opens on click by default (antd’s opens on hover). `title` names the sheet “Actions for Untitled file”; use `label` for a menu that isn’t actions on a thing.",
  },
  {
    id: "swap-table",
    title: "Table to Data Table",
    file: "Data Table",
    code: `// Before
import { Table } from "antd";

<Table rowKey="id" columns={columns} dataSource={files} />;

// After: antd Table's props, no pagination; the next batch loads on scroll
import { DataTable, useInfiniteRows } from "@mobii/prism";

const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchFiles, query);
<DataTable
  rowKey="id"
  columns={columns}
  dataSource={rows}
  loading={loading}
  hasMore={hasMore}
  onLoadMore={loadMore}
/>;
`,
    note: "`fetchFiles(offset)` returns a promise of `{ rows, total }`; a new `query` starts the list over. With all the rows already in hand, pass `dataSource` alone: it’s a plain table, without pagination.",
  },
  {
    id: "swap-tooltip",
    title: "Tooltip",
    file: "Tooltip",
    code: `// Before
import { Tooltip } from "antd";

// After: the same <Tooltip title> round one element
import { Tooltip } from "@mobii/prism";

<Tooltip title="Share">
  <Button icon={<ShareAltOutlined />} aria-label="Share" />
</Tooltip>;
`,
    note: "It needs `TooltipLayer` mounted once, which `PrismProvider` does ([Installation](/docs/installation#wrap)). `placement` is `top`, `bottom`, `left` or `right`; antd’s corner placements (`topLeft`) aren’t there.",
  },
  {
    id: "swap-empty",
    title: "Empty to Empty State",
    file: "Empty State",
    code: `// Before
import { Empty } from "antd";

<Empty description="No files" />;

// After
import { EmptyState } from "@mobii/prism";

<EmptyState
  figure="drawer"
  title="No files yet"
  description="Files are what you upload and share, like a video or a PDF."
  action={<Button icon={<PlusOutlined />}>Add file</Button>}
/>;
`,
    note: "`figure` names a drawing (`drawer`, `keypad`, `slots`), copied into `public/hairline/` on install ([Installation](/docs/installation#more)). In a table, pass it as `locale.emptyText`. A small slot in a busy screen keeps antd’s `Empty`.",
  },
  {
    id: "swap-input-field",
    title: "Form.Item to Input Field",
    file: "Input Field",
    code: `// Before
import { Form, Input } from "antd";

<Form.Item label="Email" help="Enter an email address." validateStatus="error">
  <Input placeholder="name@example.com" />
</Form.Item>;

// After
import { Input } from "antd";
import { InputField } from "@mobii/prism";

<InputField
  label="Email"
  htmlFor="email"
  help="Enter an email address."
  validateStatus="error"
>
  <Input id="email" type="email" placeholder="name@example.com" />
</InputField>;
`,
    note: "It takes `Form.Item`’s props and adds `optional`, `required`, `disabled` and a words-only `tooltip` behind an ⓘ. For forms whose state lives in an antd `Form` with named fields and rules, keep `Form.Item`.",
  },
  {
    id: "swap-tag",
    title: "Tag",
    file: "Tag",
    code: `// Before
import { Tag } from "antd";

<Tag color="success">Ready</Tag>;

// After: tone for the colour, variant for filled or outlined
import { Tag } from "@mobii/prism";

<Tag tone="success">Ready</Tag>;
<Tag variant="outlined">Video</Tag>;
`,
    note: "Tones are `success`, `info`, `warning`, `error` and `neutral` (the default): antd’s `processing` is `info`, its `default` is `neutral`. Anything else antd’s Tag takes (`closable`, `onClose`) passes through.",
  },
];

// antd today, Prism instead, and why: one row per swap, checked against each component's source.
const SWAP_ROWS = [
  {
    antd: "`Modal.confirm()`, or a `Modal` that asks yes or no",
    prism: "[Dialog](/docs/dialog): `useDialog()`",
    why: "Centred, blurred behind, 400px wide; focus opens on Cancel when the action destroys. It renders through a holder, so it takes the theme.",
  },
  {
    antd: "`Dropdown`, or a `Menu` in a popup (a ⋯ More menu)",
    prism: "[Dropdown](/docs/dropdown)",
    why: "antd’s props as they are, and a sheet from the bottom of the screen on a phone.",
  },
  {
    antd: "`Table` listing records",
    prism: "[Data Table](/docs/data-table): `DataTable`",
    why: "antd Table’s props; no pagination, the next batch loads as people scroll.",
  },
  {
    antd: "`Tooltip`",
    prism: "[Tooltip](/docs/tooltip)",
    why: "One tooltip for the page that slides between elements; disabled buttons still get theirs.",
  },
  {
    antd: "`Empty` filling a page or list",
    prism: "[Empty State](/docs/empty-state): `EmptyState`",
    why: "Says what’s missing, what it’s for, and gives the way to add the first.",
  },
  {
    antd: "`Form.Item` with `label` and `help`",
    prism: "[Input Field](/docs/input-field): `InputField`",
    why: "The name, (Optional), an ⓘ and the error, all tied to the control for screen readers.",
  },
  {
    antd: "`Tag` with `color`",
    prism: "[Tag](/docs/tag)",
    why: "Filled for a state, outlined for what a thing is; words that read at 4.5:1 in both modes.",
  },
];

// Every custom component, by what it's for: from each entry's description and usage (src/docs/entries),
// since usage is hidden on the component pages for now.
const ONE_OFFS = [
  {
    job: "frames a page: your sidebar beside it, the page’s title and actions on one line, its content under them, and a top bar with a menu on a phone",
    slug: "app-shell",
    name: "App Shell",
    not: "A panel inside a page: [Section Card](/docs/section-card). A task over the page: [Dialog](/docs/dialog).",
  },
  {
    job: "is a card that opens a collection (a playlist, a folder, an album) in a grid, shown by its first item’s picture, its name and how many things it holds",
    slug: "collection-card",
    name: "Collection Card",
    not: "Collections in a narrow column, or the items inside one: [Media Card](/docs/media-card). Sorting by owner or date: [Data Table](/docs/data-table).",
  },
  {
    job: "picks one colour from a short fixed set of swatches, such as the colour a drawing or a mark is made in",
    slug: "color-picker",
    name: "Color Picker",
    not: "Any colour, typed as hex or RGB: antd ColorPicker. Named states, not colours: [Select](/docs/antd-select).",
  },
  {
    job: "lists records of one kind for people to search, sort and open, with its own table markup or a Load more button",
    slug: "data-table",
    name: "Data Table",
    not: "Records people know by their picture: [Collection Card](/docs/collection-card). Nested items: [Tree](/docs/tree).",
  },
  {
    job: "asks “Are you sure?” before a delete or before leaving unsaved work, and ends in Cancel and the action",
    slug: "dialog",
    name: "Dialog",
    not: "Nothing to lose, or telling rather than asking: [Message](/docs/antd-message). The question belongs by its button: [Popconfirm](/docs/antd-popconfirm).",
  },
  {
    job: "is a ⋯ More menu, an overflow menu or an actions menu on a row, a card or a tree item",
    slug: "dropdown",
    name: "Dropdown",
    not: "One action: a [Button](/docs/antd-button). A value that stays shown in a field: [Select](/docs/antd-select).",
  },
  {
    job: "fills a page or list that has nothing in it yet, says what’s missing and has an Add button",
    slug: "empty-state",
    name: "Empty State",
    not: "A search that found nothing: one line in the [Data Table](/docs/data-table). Failed to load: antd Result. A small slot: antd Empty.",
  },
  {
    job: "is a form row: a label over a control, an (Optional) mark or an ⓘ, an error or a note under it",
    slug: "input-field",
    name: "Input Field",
    not: "Several settings saved together: [Section Card](/docs/section-card). State kept in antd Form, with named fields and rules: antd Form.",
  },
  {
    job: "is a row or card for one video, clip or recording: a picture and a title, played or opened with one press, selected for a bulk action",
    slug: "media-card",
    name: "Media Card",
    not: "Collections in a grid: [Collection Card](/docs/collection-card). Rows with no picture: antd List.",
  },
  {
    job: "groups one thing’s settings under a name, with Save and Cancel, and warns before unsaved changes are lost",
    slug: "section-card",
    name: "Section Card",
    not: "One control’s label and error: [Input Field](/docs/input-field). A step of a wizard: the flow’s own panel.",
  },
  {
    job: "is the app’s navigation between pages, with the account, the theme and notifications at its foot",
    slug: "sidebar",
    name: "Sidebar",
    not: "Parts of one page: antd Tabs. A trail back to where the page came from: antd Breadcrumb.",
  },
  {
    job: "is a status pill or a label chip: a state (Ready, Failed, Draft) or what a thing is (its type, its team)",
    slug: "tag",
    name: "Tag",
    not: "Something just happened: [Message](/docs/antd-message). A dot or count on something else: [Badge](/docs/antd-badge).",
  },
  {
    job: "names an icon-only button on hover or keyboard focus, or says why a control is off",
    slug: "tooltip",
    name: "Tooltip",
    not: "What opens holds links or buttons: [Popover](/docs/antd-popover). Words someone needs to fill in a field: [Input Field](/docs/input-field).",
  },
  {
    job: "shows items nested under other items under one root, picks one to edit beside it, each with its own actions",
    slug: "tree",
    name: "Tree",
    not: "A flat list to search, sort and open: [Data Table](/docs/data-table).",
  },
];

const ESLINT_OUTPUT = `$ npx eslint src/app/files/DeleteFile.jsx

src/app/files/DeleteFile.jsx
  3:18  warning  'Modal' import from 'antd' is restricted. Prism replaces antd's Modal: use useDialog from @mobii/prism. See node_modules/@mobii/prism/docs/dialog.md or https://prism-docs.example.com/docs/dialog      no-restricted-imports
  3:25  warning  'Tooltip' import from 'antd' is restricted. Prism replaces antd's Tooltip: use Tooltip from @mobii/prism. See node_modules/@mobii/prism/docs/tooltip.md or https://prism-docs.example.com/docs/tooltip  no-restricted-imports

✖ 2 problems (0 errors, 2 warnings)
`;

function Section({ id, title, children }) {
  return (
    <section className="docs-section" aria-labelledby={id}>
      <h2 id={id} className="docs-h2">
        <a href={`#${id}`} className="docs-anchor">
          {title}
        </a>
      </h2>
      {children}
    </section>
  );
}

function Sub({ id, title, children }) {
  return (
    <div className="docs-sub">
      <h3 id={id} className="docs-h3">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Body({ children }) {
  return (
    <p className="docs-body">
      <Text>{children}</Text>
    </p>
  );
}

function List({ items, ordered = false }) {
  const Element = ordered ? "ol" : "ul";
  return (
    <Element className="docs-list docs-guide-list">
      {items.map((item) => (
        <li key={item}>
          <Text>{item}</Text>
        </li>
      ))}
    </Element>
  );
}

export default function MigratingPage() {
  return (
    <div className="docs-page">
      <article className="docs-article docs-guide">
        <header className="docs-header">
          <h1 className="docs-h1">Migrating to Prism</h1>
          <p className="docs-lede">
            For an existing app built on plain antd plus components of its own:
            install Prism, then move its screens onto Prism’s components, in
            place of the antd ones Prism replaces and of your own one-offs.
          </p>
          <p className="docs-body">
            <Text>
              A new project can skip this page:
              [Installation](/docs/installation) is all it needs, and its
              AGENTS.md block and ESLint rule keep new code on Prism from the
              start.
            </Text>
          </p>
        </header>

        <Section id="install" title="Install Prism">
          <Body>
            Install `@mobii/prism` and wrap the app in `PrismProvider`, as
            [Installation](/docs/installation) says, in one change of its own.
            Every antd component you already use takes Prism’s look, with no
            other change. Prism is built on antd 6 and React 19: upgrade an
            older antd first, since the theme and the components use antd 6’s
            props.
          </Body>
          <Sub title="Your own ConfigProvider">
            <Body>
              {
                "An app that already wraps itself in antd’s `ConfigProvider` with a `theme` of its own: move what it sets onto `PrismProvider`, which merges `theme` into Prism’s (token by token, component by component) and passes the other props through. A `ConfigProvider` with a `theme` that stays, rendered on the server, keeps the first mode’s styles in the page after a switch: key it on the mode, or give it a `cssVar: { key }` with the mode in it."
              }
            </Body>
          </Sub>
          <Sub title="Messages and notifications">
            <Body>
              antd’s static `message.success()` and `notification.open()` render
              outside the `ConfigProvider`, so they miss the theme. Call them
              through antd’s hooks, as Prism’s app does:
            </Body>
            <CodeBlock file="Message" code={MESSAGE} />
          </Sub>
          <Sub title="Only the values">
            <Body>
              Teams that want Prism’s values without the package (for a surface
              that isn’t antd, or to compare against their own) can download
              them from [Tokens](/docs/tokens#export): an antd theme config with
              light and dark (`prism-theme.json`), and CSS variables named
              `--prism-…` (`prism-tokens.css`). The values alone don’t bring the
              CSS fixes, the floating outlines or the components.
            </Body>
          </Sub>
        </Section>

        <Section id="swaps" title="Swap the antd imports Prism replaces">
          <Body>
            These are antd components with a Prism component in their place.
            Most are a change of import; the rest change a prop or two.
          </Body>
          <div
            className="docs-table-wrap"
            tabIndex={0}
            role="region"
            aria-label="antd components and the Prism ones that replace them"
          >
            <table className="docs-table docs-guide-table">
              <thead>
                <tr>
                  <th scope="col">antd today</th>
                  <th scope="col">Prism instead</th>
                  <th scope="col">Why</th>
                </tr>
              </thead>
              <tbody>
                {SWAP_ROWS.map((row) => (
                  <tr key={row.antd}>
                    <th scope="row">
                      <Text>{row.antd}</Text>
                    </th>
                    <td>
                      <Text>{row.prism}</Text>
                    </td>
                    <td>
                      <Text>{row.why}</Text>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {SWAPS.map((swap) => (
            <Sub key={swap.id} id={swap.id} title={swap.title}>
              <CodeBlock file={swap.file} code={swap.code} />
              <Body>{swap.note}</Body>
            </Sub>
          ))}
        </Section>

        <Section id="one-offs" title="Replace your one-off components">
          <Body>
            Match each of your own components to Prism’s by what it’s for, not
            by its name or how it looks. Where yours does something Prism’s
            doesn’t, check the third column before bending Prism’s to fit.
          </Body>
          <div
            className="docs-table-wrap"
            tabIndex={0}
            role="region"
            aria-label="Custom components and the Prism component for each"
          >
            <table className="docs-table docs-guide-table">
              <thead>
                <tr>
                  <th scope="col">If your component…</th>
                  <th scope="col">Use</th>
                  <th scope="col">Not when</th>
                </tr>
              </thead>
              <tbody>
                {ONE_OFFS.map((row) => (
                  <tr key={row.slug}>
                    <td>{row.job}</td>
                    <th scope="row">
                      <Link href={`/docs/${row.slug}`} className="docs-link">
                        {row.name}
                      </Link>
                    </th>
                    <td>
                      <Text>{row.not}</Text>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="lint" title="Stop new drift">
          <Body>
            {
              'Add the package’s ESLint rule: `init` adds it, or copy `node_modules/@mobii/prism/eslint.snippet.mjs` ([Installation](/docs/installation#more)). It ships at `"warn"`, so in an app that’s moving it lists what’s left without failing the build. A file that still imports `Modal` and `Tooltip` from antd:'
            }
          </Body>
          <CodeBlock file="Terminal" code={ESLINT_OUTPUT} />
          <Body>
            `Empty` isn’t in the list, because antd’s Empty is still right in a
            small slot. A `Modal` that holds a form is still antd’s: mark it
            with `// eslint-disable-next-line no-restricted-imports -- form in a
            modal`. `Form.Item` can’t be caught by import, since `Form` stays.
          </Body>
        </Section>

        <Section id="page-by-page" title="Work page by page">
          <List
            ordered
            items={[
              "Install Prism and wrap the app ([Installation](/docs/installation)) on its own, in one change. Every antd component restyles and nothing breaks. Look through the app in light and dark.",
              'Add the lint rule at `"warn"`, as it ships: its warnings are the list of what’s left. Make it `"error"` when the list is empty.',
              "Take one page. Swap its antd imports first: mostly a change of import.",
              "Then replace that page’s one-offs, by what each is for (the table above). Delete a one-off once nothing uses it.",
              "Check the page in light, in dark, and at a phone’s width (390px): menus open as sheets from the bottom, and the sidebar moves behind the top bar’s menu button.",
              "Move on to the next page.",
            ]}
          />
          <Body>
            Each component page has a Copy page button: the whole page as
            Markdown, with its props, every example’s code, its accessibility
            notes and its tokens. The same pages are in
            `node_modules/@mobii/prism/docs/`, where the AGENTS.md block points
            a coding agent, so it works from Prism’s real API.
          </Body>
        </Section>
      </article>
      <aside className="docs-aside">
        <Toc items={SECTIONS} />
      </aside>
    </div>
  );
}
