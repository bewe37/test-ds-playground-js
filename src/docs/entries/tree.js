import Default from "../examples/tree/Default";
import MoreMenu from "../examples/tree/MoreMenu";
import Pending from "../examples/tree/Pending";
import Selected from "../examples/tree/Selected";
import WithMeta from "../examples/tree/WithMeta";

const entry = {
  slug: "tree",
  name: "Tree",
  description:
    "Tree shows items nested inside other items under one root, so people can see how they belong together, pick one to work on, and act on it from its More menu.",
  import: "import { Tree } from '@/components/Tree';",
  source: "src/components/Tree/Tree.jsx",
  runtime: "client",
  storybook: null,

  examples: [
    {
      component: Default,
      file: "tree/Default.jsx",
      title: "Default",
      caption:
        "A root and the items under it, each nested a step in and joined to its parent by lines.",
    },
    {
      component: WithMeta,
      file: "tree/WithMeta.jsx",
      title: "With meta",
      caption:
        "`meta`: quieter text after the label, a short fact about the item.",
      shows: { axis: "item.meta", value: "set" },
    },
    {
      component: MoreMenu,
      file: "tree/MoreMenu.jsx",
      title: "More menu",
      caption:
        "`menuItems`: a ⋯ at each row’s end, named for the row by its `name`. Delete takes the items under it too.",
      shows: { axis: "menuItems", value: "set" },
    },
    {
      component: Pending,
      file: "tree/Pending.jsx",
      title: "Pending",
      caption: "`pending`: being added. Outlined, and it can’t be opened yet.",
      shows: { axis: "item.pending", value: "true" },
    },
    {
      component: Selected,
      file: "tree/Selected.jsx",
      title: "Selected",
      caption: "`selectedId` and `onSelect`: pick a row and it’s outlined.",
      shows: { state: "Selected" },
    },
  ],

  variants: [
    {
      axis: "menuItems",
      values: [
        {
          value: "set",
          job: "Each row has a More (⋯) button at its end, opening those items. The one call site passes Delete.",
        },
        { value: "not set", job: "No More buttons. No page leaves it out." },
      ],
    },
    {
      axis: "item.meta",
      values: [
        {
          value: "set",
          job: "Quieter text after the label, in tabular figures: a short fact about the item (on the one call site, the tag’s rule: “Up to 15 per team”).",
        },
        { value: "not set", job: "Just the label." },
      ],
    },
    {
      axis: "item.pending",
      values: [
        { value: "false (default)", job: "A normal row." },
        {
          value: "true",
          job: "Being added: outlined like the selected row, can’t be opened, no More button. No call site sets it yet.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Default",
      does: "The row can be clicked, or reached with Tab and pressed with Enter or Space, to select it (`onSelect`). Its More button opens its menu.",
    },
    {
      name: "Selected",
      does: "The row whose id is `selectedId`: outlined in `colorText`, its button `aria-pressed`. Pressing it again keeps it selected.",
    },
    {
      name: "Focus",
      does: "From the keyboard only: a 2px `colorPrimaryBorder` ring round the whole row, 1px out. The More button has antd’s own focus.",
    },
    {
      name: "Pending",
      does: "Outlined, its button disabled (can’t be clicked or reached by Tab), no More button.",
    },
    {
      name: "Menu open",
      does: "antd’s dropdown beside the ⋯ on wider screens; a sheet from the bottom on a phone (Dropdown).",
    },
  ],

  props: [
    {
      name: "rootLabel",
      type: "ReactNode",
      default: "—",
      required: true,
      description:
        "The top row: what every item belongs to (on the one call site, the session’s name, “Match”).",
    },
    {
      name: "items",
      type: "{ id, parentId, label, name?, meta?, pending? }[]",
      default: "—",
      required: true,
      description:
        "In order among their siblings. `parentId: null` (or a parent not in the list) puts it under the root. `name` is the label as text, for its More button.",
    },
    {
      name: "selectedId",
      type: "string | null",
      default: "—",
      description: "The selected row.",
    },
    {
      name: "onSelect",
      type: "(id: string) => void",
      default: "—",
      description: "Called when a row is clicked or pressed.",
    },
    {
      name: "menuItems",
      type: "(item) => MenuProps['items']",
      default: "—",
      description:
        "Each row’s More menu. Without it, rows have no More button.",
    },
    {
      name: "onMenuClick",
      type: "(key: string, item) => void",
      default: "—",
      description: "Called with the menu item’s key and the row’s item.",
    },
    {
      name: "label",
      type: "string",
      default: "'Structure'",
      description:
        "Names the tree for screen readers. Say what it holds: “Match tags”.",
    },
  ],

  usage: {
    whenToUse: [
      "Items belong to other items, and people need to see and change how they nest (in this app, players and coaches under their team, all under the match).",
      "People pick one item from a hierarchy to work on it in an editor beside it.",
      "Each item in a hierarchy needs a few actions of its own, like Delete.",
    ],
    whenNotToUse: [
      {
        text: "A flat list of records to search, sort and open.",
        instead: "data-table",
      },
      {
        text: "A short flat list of things each opened in place to edit, with nothing nested.",
        instead: "section-card",
      },
    ],
    rules: [
      {
        id: "rule/tree-item-name",
        rule: "When rows have a More menu, give every item a `name` (its label as text) instead of only a `label`, because its More button is named “More actions for {name}” and its menu’s sheet takes the name; without it every button is just “More actions”.",
        evidence:
          "Tree.jsx:62 and :69. MatchPropertiesStep.jsx:101–102 passes `name` with `label`. The app’s other More buttons all name their row (MoreActions.jsx:22, datasets.jsx:90).",
        dont: "{ id: 'm-player', parentId: 'm-team', label: 'Player' }",
        do: "{ id: 'm-player', parentId: 'm-team', label: 'Player', name: 'Player' }",
      },
      {
        id: "rule/tree-label",
        rule: "When you place a tree, pass `label` naming what it holds instead of leaving the default “Structure”, because the tree is a named region and screen reader users move between regions by name.",
        evidence:
          'Tree.jsx:85 (`role="region"`, `aria-label={label}`); MatchPropertiesStep.jsx:142 (`label={`${session.title} tags`}`).',
        dont: '<Tree rootLabel="Match" items={items} />',
        do: '<Tree label="Match tags" rootLabel="Match" items={items} />',
      },
      {
        id: "rule/tree-delete-with-children",
        rule: "When an item is deleted, delete the items under it too, ask first when there are some and the change is saved, and select another item if the selected one went, instead of removing only that item, because an item whose parent is gone moves up under the root and silently changes what it’s linked to.",
        evidence:
          "MatchPropertiesStep.jsx:74–91 (deletes `descendantsOf`, asks through `confirmDelete` on Settings, selects `rest[0]`); Tree.jsx:37 (an item whose parent isn’t in the list sits under the root).",
        dont: "onMenuClick={(key, item) => setTags(tags.filter((t) => t.id !== item.id))}",
        do: "onMenuClick={(key, item) => key === 'delete' && removeWithTagsUnder(item.id)}",
      },
      {
        id: "rule/tree-delete-item",
        rule: "When the More menu offers Delete, use the shared delete item (icon, “Delete”, `danger`) as the last item, instead of a menu of its own wording, because every More menu in the app ends the same way.",
        evidence:
          "MatchPropertiesStep.jsx:240 (`treeMenu = () => [deleteItem]`), MoreActions.jsx:12 (`deleteItem`); the tables’ menus (datasets.jsx:23, matches.jsx:110).",
        dont: "menuItems={() => [{ key: 'remove', label: 'Remove tag' }]}",
        do: "menuItems={() => [{ key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true }]}",
      },
    ],
    content: [
      "Root: what every item belongs to, one word. On the one call site, the session’s name: “Match”, “Game”, “Race”.",
      "Label: the item’s name, singular: “Team”, “Player”.",
      "Meta: a short fact about the item. On the one call site, the tag’s rule from `ruleSummary` (“Exactly 2”, “Up to 15”, “Any number”), with “per {parent}” in lower case for a nested one: “Exactly 1 per team”.",
    ],
    limits: [
      "Rows are 48px tall, 12px apart, and each level is 32px further in (Tree.css). Label and meta are cut with an ellipsis; meta doesn’t shrink, so the label gives way first.",
      "Measured (Playwright, dark; the Match properties step of /datasets/new, the “Coach” row (43px label, “Exactly 1 per team” meta at 125px) copied deeper): the label gets the row’s width less 203px, and each level takes 32px. At 1440 wide the tree column is 710px: the label is cut from level 15 and gone at 16. At 1024 (606px): cut from 12, gone at 13. At 760 (342px, near the switch to one column): cut from 4, gone at 5. At 375 (one column, 293px) “Coach” is already cut at level 2 and gone at 3.",
    ],
  },

  accessibility: [
    'A `div` with `role="region"` named by `label`. The root is a plain `div`; the items are nested `ul`/`li` lists, so a screen reader hears each level as a list inside a list.',
    "Each row’s label is a native `button` stretched over the whole row, with `aria-pressed` saying whether it’s selected. Enter or Space selects it. See Defects below.",
    "It isn’t an ARIA tree: there are no arrow keys. Tab moves row button, then its More button, then the next row: two stops a row.",
    "The More button is an antd text `Button` named “More actions for {name}” (“More actions” without `name`), with a “More actions” tooltip; the menu is a Dropdown titled with the item’s name.",
    "A pending row’s button is `disabled`, so it’s skipped by Tab and read as unavailable.",
    "The lines between rows are CSS borders on pseudo-elements: not read.",
    "From the code. Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorFillQuaternary",
          kind: "global",
          controls: "A row’s fill.",
        },
        {
          name: "colorFillTertiary",
          kind: "global",
          controls: "The root’s fill, a step stronger than its rows.",
        },
        {
          name: "colorBorder",
          kind: "global",
          controls:
            "A row’s border, and the lines joining rows to their parent.",
        },
        {
          name: "colorText",
          kind: "global",
          controls:
            "The root’s text, and the selected (or pending) row’s outline.",
        },
        {
          name: "colorTextSecondary",
          kind: "global",
          controls: "The meta after a label.",
        },
        {
          name: "colorPrimaryBorder",
          kind: "global",
          controls: "The keyboard focus ring round a row.",
        },
      ],
    },
    {
      group: "Shape",
      items: [
        {
          name: "borderRadiusLG",
          kind: "global",
          controls: "The root’s and each row’s corners.",
        },
      ],
    },
  ],

  related: [
    { slug: "dropdown", when: "The More menu on each row." },
    { slug: "input-field", when: "The fields in the editor beside it." },
  ],

  sources: [
    "src/components/Tree/Tree.jsx (props JSDoc, nesting, menu, ARIA)",
    "src/components/Tree/Tree.css (row size, lines, selected, focus)",
    "Call site: src/app/(code)/datasets/new/MatchPropertiesStep.jsx:141 (in the new-dataset flow, NewDatasetWizard.jsx:153, and on a dataset’s Settings, DatasetSettings.jsx:175)",
    "src/app/(code)/datasets/new/MoreActions.jsx (deleteItem), wizardData.js (ruleSummary), wizard.css (.wizard-structure)",
    "src/data/datasetsSeed.js (the sample match tags)",
    "No story.",
  ],
  conflicts: [],
  guessed: [
    "One call site, rendered in two places (the flow and Settings). Rules rest on it and the component’s code; a second use may show other needs.",
    "`pending` and leaving out `menuItems` are in the code but no page uses them; written as such. Their examples show the code’s behaviour, not a page’s.",
    "“When not to use” for Section Card and antd Tree: judgement. In MatchPropertiesStep.jsx, stream tags and fields are rows that open in place (its own `Row`, :271), not tree items; Section Card’s `collapsible` is the system’s nearest component for that.",
  ],
  defects: [
    'Selection is marked with `aria-pressed` (Tree.jsx:50), so each row reads as a toggle that can be turned off, but pressing the selected one again doesn’t unselect it. Smallest fix: `aria-current="true"` on the selected row’s button instead of `aria-pressed`.',
    "The root row isn’t the lists’ parent in the markup (the first `ul` is its sibling, Tree.jsx:99–100), so a screen reader doesn’t hear the items as inside the match. Smallest fix: render the root and its `ul` inside one `li` of an outer list, or name the first `ul` with `aria-label={rootLabel}` text.",
    "An item that is its own parent renders itself without end and crashes the page; items whose parents form a loop vanish (Tree.jsx:37–39, 75). Smallest fix: skip ids already rendered on the way down in `renderLevel`.",
  ],
};

export default entry;
