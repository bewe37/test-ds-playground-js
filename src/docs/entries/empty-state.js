import CodeSet from "../examples/empty-state/CodeSet";
import InATable from "../examples/empty-state/InATable";
import NoAction from "../examples/empty-state/NoAction";

const entry = {
  slug: "empty-state",
  name: "Empty State",
  description:
    "Empty State fills a page or list that has nothing in it yet: it says what’s missing, what those things are for, and gives the way to add the first.",
  import: "import { EmptyState } from '@/components/EmptyState';",
  source: "src/components/EmptyState/EmptyState.jsx",
  runtime: "client",
  storybook: null,
  parts: [
    {
      name: "HairlineFigure({ name, width, value, plate })",
      job: "The isometric line drawing on its own: loads `/hairline/kernel.js` once, then `/hairline/<name>.js`, and mounts it in the app’s colours. It answers the pointer. `width` defaults to 200; `value` is the figure’s own slider number.",
    },
  ],

  examples: [
    {
      component: CodeSet,
      file: "empty-state/CodeSet.jsx",
      title: "A new code set",
      caption:
        "A keypad with its key wells empty, on the page’s ground. Move the pointer over it; then add a code and the empty state gives way to the list.",
    },
    {
      component: InATable,
      file: "empty-state/InATable.jsx",
      title: "In a table’s body",
      caption:
        "No datasets at all: the header stays and the body holds an empty index drawer. The toolbar above has the primary button, so this one is a default one.",
    },
    {
      component: NoAction,
      file: "empty-state/NoAction.jsx",
      title: "No action here",
      caption:
        "An empty playlist: clips are added under the video, so there’s no button, and the description says where.",
    },
  ],

  variants: [
    {
      axis: "figure",
      values: [
        {
          value: "'drawer'",
          job: "An open card-index drawer with dividers and no cards: a list of datasets (DatasetsTable.jsx:87).",
        },
        {
          value: "'keypad'",
          job: "A coding pad with its key wells empty: a code set with no codes (CodeSetEditor.jsx:255).",
        },
        {
          value: "'slots'",
          job: "A card tray with bare grooves and a dashed card where the first goes: a playlist with no clips (PlaylistPanel.jsx:798).",
        },
      ],
    },
    {
      axis: "action",
      values: [
        {
          value: "set",
          job: "The way to add the first, 16px under the words.",
        },
        {
          value: "not set",
          job: "The way to add is elsewhere on the screen; the description says where.",
        },
      ],
    },
    {
      axis: "plate",
      values: [
        {
          value: "not set",
          job: "The figure’s solids are filled with `colorBgContainer`: for a card, a table’s body, a panel of that colour.",
        },
        {
          value: "a colour",
          job: "The surface it sits on, when that isn’t `colorBgContainer` (the page’s ground, a panel’s own colour).",
        },
      ],
    },
  ],

  states: [
    {
      name: "At rest",
      does: "The figure holds its resting pose; the title, description and action read as one centred column.",
    },
    {
      name: "Pointer over the figure",
      does: "The drawing answers it: the divider under the pointer stands up (drawer), the wells nearest it deepen (keypad), the dashed card slides to the groove under it (slots). It does nothing else.",
    },
    {
      name: "Reduced motion",
      does: "Under `prefers-reduced-motion: reduce`, the kernel lands its springs and tweens at once.",
    },
    {
      name: "Loading the figure",
      does: "Until its scripts load, the figure’s box is empty; the words and action are already there. If they fail, it stays empty.",
    },
  ],

  props: [
    {
      name: "figure",
      type: "string",
      default: "—",
      required: true,
      description:
        "A Hairline figure’s name, a file in public/hairline: `drawer`, `keypad` or `slots`.",
    },
    {
      name: "title",
      type: "ReactNode",
      default: "—",
      required: true,
      description: "What’s missing.",
    },
    {
      name: "description",
      type: "ReactNode",
      default: "—",
      description:
        "What those things are for, or where they’re added. Up to 360px wide.",
    },
    {
      name: "action",
      type: "ReactNode",
      default: "—",
      description: "The way to add the first: a button.",
    },
    {
      name: "plate",
      type: "string",
      default: "`colorBgContainer`",
      description:
        "The colour of the surface behind it, which the figure’s solids are filled with.",
    },
  ],

  usage: {
    whenToUse: [
      "A list page has no records at all yet (no datasets), and the table’s body would otherwise say “No data”.",
      "A thing someone just made is empty and the page has nothing else to show (a new code set with no codes).",
      "A panel’s list is empty and people need telling how its first item gets there (a playlist with no clips).",
    ],
    whenNotToUse: [
      {
        text: "A search or filter finds nothing among things that exist: say only that, in a line (“No datasets match “…””).",
        instead: "data-table",
      },
      {
        text: "Something failed to load, or the person can’t see it.",
        instead: "antd Result",
      },
      {
        text: "A small slot inside a busier screen, like an empty column in a form, where a 200px drawing would crowd it.",
        instead: "antd Empty",
      },
    ],
    rules: [
      {
        id: "rule/empty-state-figure-is-the-container",
        rule: "When you pick the figure, choose the one that draws what holds these things, empty, instead of any figure that looks nice, because the drawing is what the page would look like with nothing in it.",
        evidence:
          "Each figure’s file says what it’s the empty state of (public/hairline/drawer.js, keypad.js, slots.js), and each is used for exactly that: DatasetsTable.jsx:87, CodeSetEditor.jsx:255, PlaylistPanel.jsx:798.",
        dont: '<EmptyState figure="drawer" title="No clips yet" … />',
        do: '<EmptyState figure="slots" title="No clips yet" … />',
      },
      {
        id: "rule/empty-state-plate",
        rule: "When it sits on anything but `colorBgContainer`, pass that surface’s colour as `plate` instead of leaving the default, because the figure’s solids are filled with the plate and show as patches on any other ground.",
        evidence:
          "CodeSetEditor.jsx:256 (`token.colorBgLayout`, on the page), PlaylistPanel.jsx:799 (`pl.panelBg`); HairlineFigure.jsx:88–90.",
        dont: '<EmptyState figure="keypad" title="No codes yet" … /> /* on the page’s layout ground */',
        do: '<EmptyState figure="keypad" plate={token.colorBgLayout} title="No codes yet" … />',
      },
      {
        id: "rule/empty-state-none-at-all",
        rule: "When a search or filter finds nothing, show a plain line instead of the Empty State, and keep the Empty State for when there are none at all, because they’re different absences: one needs a first thing, the other a different search.",
        evidence:
          "DatasetsTable.jsx:83–96 and PlaylistPanel.jsx:788–803 both split them this way.",
        dont: 'emptyText: <EmptyState figure="drawer" title="No datasets yet" … />',
        do: 'emptyText: query.trim() ? <p>No datasets match “{query.trim()}”</p> : <EmptyState figure="drawer" title="No datasets yet" … />',
      },
      {
        id: "rule/empty-state-action-repeats-the-page",
        rule: "When the page has its own way to add one, repeat it as `action` with the same words and icon; when the way is elsewhere on the screen, leave `action` out and say where in the description, instead of inventing a second way to add.",
        evidence:
          "DatasetsTable.jsx:66 and :91 (Add New Dataset, both with `PlusOutlined`); CodeSetEditor.jsx:260 (Add code); PlaylistPanel.jsx:801 (“press Clip under the video”, no action).",
        dont: "action={<Button>Create your first dataset</Button>}",
        do: "action={<Button icon={<PlusOutlined />} onClick={add}>Add New Dataset</Button>}",
      },
      {
        id: "rule/empty-state-one-primary",
        rule: "When the page’s toolbar already shows the primary add button, make the Empty State’s button a default one; make it primary only when it’s the page’s one way to add, because a page has one primary action.",
        evidence:
          "DatasetsTable.jsx:66 (primary in the toolbar) with :91 (default in the Empty State); CodeSetEditor.jsx:260 (primary: the code set page has no toolbar button for it).",
        dont: '<PageToolbar actions={<Button type="primary">Add New Dataset</Button>} /> … action={<Button type="primary">Add New Dataset</Button>}',
        do: '<PageToolbar actions={<Button type="primary">Add New Dataset</Button>} /> … action={<Button icon={<PlusOutlined />}>Add New Dataset</Button>}',
      },
    ],
    content: [
      "Title: “No {things} yet”, sentence case, no full stop: “No datasets yet”, “No codes yet”, “No clips yet”.",
      "Description: one sentence on what the things are, or how the first one gets here, with an example after “like”: “Codes are the events coders tag with this set, like a shot or a foul.” Ends with a full stop.",
      "Action: the page’s own words for adding one, as on its toolbar: “Add New Dataset”, “Add code”.",
    ],
    limits: [
      "The description wraps at 360px (EmptyState.jsx:44), balanced; the figure is a fixed 200px and doesn’t shrink, so it spills out of a room under 200px.",
      "Measured (Playwright, 1440×900, dark, the code set example in rooms from 400px down): it reads well down to 232px, the 200px figure plus 16px each side. There the code set’s description takes 3 lines and the datasets’ (97 characters) 4. Narrower, the figure doesn’t shrink: at 200px it meets the edges, and below that it spills out. Criterion: the whole figure inside the room and the description in 4 lines or fewer.",
    ],
  },

  accessibility: [
    "A plain `div` with no role. The title and description are `<p>`s, read in order; the title isn’t a heading.",
    "The figure is `aria-hidden` (its stage and its `svg`), so it’s skipped; its pointer read-out is thrown away, because the words say what’s missing.",
    "The action is whatever is passed (an antd `Button`), in the tab order after the words.",
    "It isn’t a live region: when a list empties (the last item deleted), nothing is announced.",
    "Motion: the kernel reads `prefers-reduced-motion` and lands its springs at once (public/hairline/kernel.js).",
    "From the code. Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        { name: "colorText", kind: "global", controls: "The title." },
        {
          name: "colorTextSecondary",
          kind: "global",
          controls: "The description, and the figure’s one bright stroke.",
        },
        {
          name: "colorTextQuaternary",
          kind: "global",
          controls: "The figure’s edges.",
        },
        {
          name: "colorBorder",
          kind: "global",
          controls: "The figure’s middle lines.",
        },
        {
          name: "colorBorderSecondary",
          kind: "global",
          controls: "The figure’s faintest lines.",
        },
        {
          name: "colorBgContainer",
          kind: "global",
          controls: "The figure’s plates, unless `plate` is set.",
        },
      ],
    },
    {
      group: "Type",
      items: [
        {
          name: "fontSize",
          kind: "global",
          controls: "The title (at weight 500) and the description.",
        },
        { name: "lineHeight", kind: "global", controls: "Their line height." },
      ],
    },
    {
      group: "Space",
      items: [
        { name: "paddingLG", kind: "global", controls: "Room above it." },
        { name: "paddingXL", kind: "global", controls: "Room below it." },
        { name: "padding", kind: "global", controls: "Room at its sides." },
        {
          name: "marginMD",
          kind: "global",
          controls: "How far the figure is drawn up into the room above it.",
        },
        {
          name: "marginLG",
          kind: "global",
          controls: "How far the title is drawn up under the figure.",
        },
        {
          name: "marginXS",
          kind: "global",
          controls: "From the figure to the title.",
        },
        {
          name: "marginXXS",
          kind: "global",
          controls: "From the title to the description.",
        },
        {
          name: "margin",
          kind: "global",
          controls: "From the words to the action.",
        },
      ],
    },
  ],

  related: [
    {
      name: "antd Empty",
      when: "A small empty slot inside a busier screen, with antd’s own picture.",
    },
    {
      slug: "data-table",
      when: "The list it usually sits in, as the table’s `locale.emptyText`.",
    },
    {
      name: "antd Result",
      when: "Something went wrong, or the person can’t see it.",
    },
  ],

  sources: [
    "src/components/EmptyState/EmptyState.jsx (props JSDoc, layout)",
    "src/components/EmptyState/HairlineFigure.jsx (loading, colours, aria-hidden)",
    "public/hairline/drawer.js, keypad.js, slots.js (what each figure is the empty state of; what it does under the pointer)",
    "public/hairline/kernel.js (prefers-reduced-motion)",
    "Call sites: src/data/DatasetsTable.jsx:86, src/app/(code)/code-sets/[id]/CodeSetEditor.jsx:254, src/components/PlaylistPanel/PlaylistPanel.jsx:797 (the playlist panel has no docs page of its own)",
    "No story: src/stories/Empty.stories.jsx is antd’s Empty, not this.",
  ],
  conflicts: [],
  guessed: [
    "States “Pointer over the figure” and “Loading the figure”: from the figure files’ comments and HairlineFigure.jsx’s load and catch, not seen in a story.",
    "“When not to use” for antd Result and antd Empty: judgement, not a written rule; no call site uses either for this.",
  ],
  defects: [
    "A figure that fails to load stays failed until the page reloads: the rejected promise is kept in `loading` (HairlineFigure.jsx:18–30, 33–46), and the error is swallowed (`.catch(() => {})`). Smallest fix: delete the key from `loading` when its promise rejects.",
  ],
};

export default entry;
