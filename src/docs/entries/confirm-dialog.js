import DeletePlaylist from "../examples/confirm-dialog/DeletePlaylist";
import DiscardChanges from "../examples/confirm-dialog/DiscardChanges";
import OnlyWhenNeeded from "../examples/confirm-dialog/OnlyWhenNeeded";

const entry = {
  slug: "confirm-dialog",
  name: "Confirm Dialog",
  description:
    "Confirm Dialog asks someone to say yes before something that can’t be undone, like deleting a record or discarding what they’ve entered, and says what they’d lose.",
  import: "import { useConfirm } from '@/components/ConfirmDialog';",
  source: "src/components/ConfirmDialog/useConfirm.jsx",
  runtime: "client",
  storybook: "ant-design-feedback-modal--confirmation",
  parts: [
    {
      name: "useConfirm()",
      job: "Returns `[confirm, holder]`. Call `confirm(config)` to ask; render `holder` once in the component, or nothing shows. `config` is antd’s `ModalFuncProps`.",
    },
  ],

  examples: [
    {
      component: DeletePlaylist,
      file: "confirm-dialog/DeletePlaylist.jsx",
      title: "Deleting",
      caption:
        "Delete a playlist: the dialog names it in the question, says what goes with it, and Delete is red. Cancel or Esc keeps it; Delete removes it and a message confirms.",
    },
    {
      component: DiscardChanges,
      file: "confirm-dialog/DiscardChanges.jsx",
      title: "Discarding what’s entered",
      caption:
        "Close the wizard before typing and it just closes. Type a name first and it asks before throwing it away.",
    },
    {
      component: OnlyWhenNeeded,
      file: "confirm-dialog/OnlyWhenNeeded.jsx",
      title: "Asking only when there’s something to lose",
      caption:
        "The empty code set goes straight away. The ones with codes ask, saying how many go with them.",
    },
  ],

  variants: [
    {
      axis: "okButtonProps.danger",
      values: [
        {
          value: "true",
          job: "The action destroys something: Delete, Discard. Every call site sets it.",
        },
        {
          value: "not set",
          job: "The action is the primary colour. No call site leaves it off.",
        },
      ],
    },
    {
      axis: "content",
      values: [
        {
          value: "set",
          job: "What goes with it, in secondary text 4px under the question. Every call site sets it.",
        },
        {
          value: "not set",
          job: "Just the question. In the code; no call site leaves it off.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Open",
      does: "Centred over the page, which is blurred and can’t be used. Cancel or Esc closes it and nothing happens; the action runs `onOk` and closes it. Clicking the blur does nothing.",
    },
    {
      name: "Pending",
      does: "If `onOk` returns a promise, the action shows a spinner until it settles, then the dialog closes (antd’s confirm). No call site returns one.",
    },
    {
      name: "Closed",
      does: "Nothing on screen. Focus is back on what opened it.",
    },
  ],

  props: [
    {
      name: "title",
      type: "ReactNode",
      default: "—",
      required: true,
      description: "The question, naming the thing: “Delete Defence review?”.",
    },
    {
      name: "content",
      type: "ReactNode",
      default: "—",
      description:
        "What follows from it, in `colorTextSecondary`: what goes with it, and whether it can be undone.",
    },
    {
      name: "okText",
      type: "ReactNode",
      default: "'Confirm'",
      description:
        "The action’s verb. The app’s locale makes it “Confirm” when left out; every call site names it.",
    },
    {
      name: "okButtonProps",
      type: "ButtonProps",
      default: "—",
      description: "`{ danger: true }` for an action that destroys something.",
    },
    {
      name: "onOk",
      type: "() => void | Promise",
      default: "—",
      description:
        "Runs on the action. A promise keeps the dialog open, the action spinning, until it settles.",
    },
    {
      name: "cancelText",
      type: "ReactNode",
      default: "'Cancel'",
      description: "Left as Cancel at every call site.",
    },
    {
      name: "centered, icon, width, mask",
      type: "—",
      default: "true, null, 400, { blur: true }",
      description:
        "Set by useConfirm for Prism’s look. Any other `ModalFuncProps` passes through to antd.",
    },
    {
      name: "className, styles",
      type: "string, object",
      default: "—",
      description:
        "Joined with useConfirm’s own (`prism-confirm`, the container’s padding and radius), not replacing them.",
    },
  ],

  usage: {
    whenToUse: [
      "Someone is about to delete something that can’t be brought back, and other things go with it: the items inside a collection, the records filed under a type.",
      "Someone is closing a wizard or leaving a page with something entered that isn’t saved.",
      "The action is one tap away (a row’s menu, a page’s Delete) where it could be pressed by mistake.",
    ],
    whenNotToUse: [
      {
        text: "There’s nothing to lose: an empty collection, a wizard nobody typed in. Just do it.",
        instead: "antd message",
      },
      {
        text: "The change can be undone, or is saved and shown at once, like a setting being changed.",
        instead: "section-card",
      },
      {
        text: "You’re telling someone something happened, rather than asking.",
        instead: "antd message",
      },
      {
        text: "The question needs to sit by the control that asked it, with no blur over the page.",
        instead: "antd-popconfirm",
      },
    ],
    rules: [
      {
        id: "rule/confirm-dialog-render-holder",
        rule: "When a component calls `confirm`, render its `holder` once in that component’s output instead of only calling it, because the dialog renders into the holder, inside the theme, and without it nothing shows.",
        evidence:
          "Every call site renders it: DatasetSettings.jsx:221, MatchSettings.jsx:179, TagTypePage.jsx:153, CodingPage.jsx:794, MatchesTable.jsx:108, PlaylistsTable.jsx:137 (15 in all).",
        dont: "const [confirm] = useConfirm();",
        do: "const [confirm, modalHolder] = useConfirm(); … {modalHolder}",
      },
      {
        id: "rule/confirm-dialog-ask-when-something-is-lost",
        rule: "When nothing would be lost (it’s empty, or nothing was entered), act at once instead of asking, because a question with no cost behind it trains people to press through the ones that matter.",
        evidence:
          "CodeSetsTable.jsx:77, TagsTable.jsx:67, CodingPage.jsx:513, TagFields.jsx:141 (`if (!…) return remove()`), NewDatasetWizard.jsx:85 and NewMatchWizard.jsx:88 (`if (!dirty.current)`).",
        dont: "const remove = () => confirm({ title: `Delete ${set.name}?`, onOk: go });",
        do: "if (!set.codes.length) return go(); confirm({ title: `Delete ${set.name}?`, onOk: go, … });",
      },
      {
        id: "rule/confirm-dialog-danger-verb",
        rule: "When the action destroys something, set `okText` to its verb and `okButtonProps: { danger: true }` instead of leaving OK, because the button then says what it does, in red, and left out it reads “Confirm”.",
        evidence:
          "Every call site passes `okText` (Delete or Discard) and `danger: true`: MatchesTable.jsx:66, DatasetSettings.jsx:152, NewDatasetWizard.jsx:86, useDraft.js:46. theme.js:346 makes the default “Confirm”.",
        dont: "confirm({ title: 'Delete Lions vs Sharks?', onOk: remove })",
        do: "confirm({ title: 'Delete Lions vs Sharks?', okText: 'Delete', okButtonProps: { danger: true }, onOk: remove })",
      },
      {
        id: "rule/confirm-dialog-name-the-thing",
        rule: "When the dialog is about one thing, put its name in the question instead of a generic “Are you sure?”, because the dialog covers the row or page that said which one it was.",
        evidence:
          "MatchesTable.jsx:66, PlaylistsTable.jsx:75, DatasetSettings.jsx:152, CodeSetEditor.jsx:135: `Delete ${name}?`.",
        dont: "confirm({ title: 'Are you sure?', … })",
        do: "confirm({ title: `Delete ${match.name}?`, … })",
      },
      {
        id: "rule/confirm-dialog-say-what-goes",
        rule: "When other things go with it, count them in `content` instead of a bare warning, because how much is lost is what someone weighs before saying yes.",
        evidence:
          "PlaylistsTable.jsx:77 (“Its 12 clips go with it.”), TagFields.jsx:145 (times coded, across how many matches), CodeSetsTable.jsx:80, TagTypePage.jsx:86, CodingPage.jsx:517.",
        dont: "content: 'This will delete data.'",
        do: "content: `Its ${n} ${n === 1 ? 'clip goes' : 'clips go'} with it. This can’t be undone.`",
      },
    ],
    content: [
      "Title: a question in sentence case, the verb then the thing’s name, ending in “?”: “Delete Defence review?”, “Discard this dataset?”, “Discard changes?”. No “Are you sure”.",
      "Content: one or two sentences, each ending in a full stop. First what goes with it, counted and pluralised (“Its 3 blocks go with it.”); then “This can’t be undone.” when it can’t. A wizard says what isn’t saved: “What you’ve set up so far isn’t saved.”",
      "Action: the verb from the title, one word: “Delete”, “Discard”. Cancel stays “Cancel”.",
      "Afterwards, a message names what happened: “Defence review deleted” (PlaylistsTable.jsx:84). The dialog itself doesn’t.",
    ],
    limits: [
      "400px wide (useConfirm). A long name wraps the title.",
      "Measured (Playwright, 375×667, dark, the Deleting example): the dialog is 359px wide. The title (16px) wraps at about 39 characters a line, the content (14px) at about 49, in average English words. It scrolls only past about 21 title lines (850 characters) with a one-line content, or 24 content lines (1,119 characters) with a one-line title. Real copy is one or two lines of each.",
    ],
  },

  accessibility: [
    'Rests on antd’s `Modal.confirm` through `Modal.useModal`: a `div` with `role="dialog"` and `aria-modal="true"`, named by its title (`aria-labelledby`).',
    "Focus moves into the dialog when it opens, onto the action button (antd’s `autoFocusButton` default, `'ok'`), so Enter straight away runs Delete. See Defects below.",
    "Tab stays inside the dialog while it’s open. Esc closes it as Cancel does. Clicking the blurred page does nothing.",
    "Closed, focus goes back to what opened it. If that’s gone (the row was deleted), focus falls to the page.",
    "The content isn’t tied to the dialog as its description, so a screen reader may read only the title and the focused button on opening. Not checked with a screen reader.",
    "From the code and the rendered page.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorTextSecondary",
          kind: "global",
          controls: "The content’s text.",
        },
        {
          name: "contentBg",
          kind: "component",
          component: "Modal",
          controls:
            "The dialog’s surface in light mode (white, not Figma’s grey).",
          from: "`colorBgContainer` (theme.js), light mode only",
        },
        {
          name: "boxShadow",
          kind: "component",
          component: "Modal",
          controls: "Its outline and shadow, as every floating surface has.",
          from: "the floating shadow (theme.js)",
        },
      ],
    },
    {
      group: "Type",
      items: [
        {
          name: "fontWeightStrong",
          kind: "component",
          component: "Modal",
          controls:
            "The title’s weight: the normal weight, as page headings are.",
          from: "`fontWeightNormal` (theme.js)",
        },
      ],
    },
    {
      group: "Space and shape",
      items: [
        {
          name: "padding",
          kind: "global",
          controls:
            "The dialog’s inset on every side, and the gap above the buttons.",
        },
        {
          name: "marginXXS",
          kind: "global",
          controls: "The gap between the title and the content.",
        },
        { name: "borderRadiusLG", kind: "global", controls: "Its corners." },
      ],
    },
  ],

  related: [
    {
      slug: "section-card",
      when: "Its `useUnsavedChanges` asks “Discard changes?” through this, before leaving a page with unsaved cards.",
    },
    {
      slug: "overflow-menu",
      when: "The ⋯ menu whose Delete usually opens it.",
    },
    {
      slug: "antd-popconfirm",
      when: "A small question pinned to the control. Not used in this app.",
    },
    {
      slug: "antd-modal",
      when: "A dialog that holds a form or more than a question.",
    },
  ],

  sources: [
    "src/components/ConfirmDialog/useConfirm.jsx (defaults, JSDoc)",
    "src/components/ConfirmDialog/ConfirmDialog.css (gaps)",
    "src/stories/Modal.stories.jsx (Confirmation)",
    "src/theme.js:126, :160, :183, :346 (Modal tokens, the “Confirm” default)",
    "node_modules/antd/es/modal/ConfirmDialog.js (autoFocusButton, mask not closable), @rc-component/dialog (role, aria-modal, focus back to the trigger)",
    "src/components/SectionCard/useDraft.js:46 (Discard changes?)",
    "Call sites: CodeSetEditor.jsx, DatasetSettings.jsx, NewDatasetWizard.jsx, MatchSettings.jsx, NewMatchWizard.jsx, TagTypePage.jsx, TagPage.jsx, CodingPage.jsx, TagsTable.jsx, DatasetsTable.jsx, FilesTable.jsx, CodeSetsTable.jsx, TagFields.jsx, MatchesTable.jsx, PlaylistsTable.jsx, TagItemsTable.jsx",
  ],
  conflicts: [
    "The Modal story calls it “the buttons in a footer band”; useConfirm and its CSS put Cancel and the action 16px under the content, with no band. Documented as the code does it.",
    "Some contents end in “This can’t be undone.” and some don’t, for the same kind of delete (CodeSetEditor.jsx:136, CodingPage.jsx:517 don’t). No rule settles it; not chosen.",
  ],
  guessed: [
    "Treating `danger` and `content` as variant axes: they change what the dialog looks like; useConfirm has no variant prop.",
    "“When not to use” pointing at antd message and Popconfirm: judgement from what the app uses for each, not a written rule.",
  ],
  defects: [
    "Focus opens on the destructive button (antd’s `autoFocusButton` is `'ok'` by default, and useConfirm doesn’t change it), so Enter or Space pressed just after opening deletes. Smallest fix: `autoFocusButton: 'cancel'` in useConfirm’s defaults.",
    "The content isn’t the dialog’s description (no `aria-describedby`), so what would be lost may not be read out when it opens. Smallest fix: give the content span an id and pass it through `modalRender` or `aria-describedby` on the dialog. Not checked with a screen reader.",
    "Measured (axe, dark): a danger text button (`danger`, not solid) is `#d32029` on `#161617`, 3.45:1, under the 4.5:1 its 14px words need. It comes from the dark theme’s `colorError`, so every danger text or link button in dark has it. Smallest fix: a lighter `colorError` (or `colorErrorText`) in the dark tokens.",
  ],
};

export default entry;
