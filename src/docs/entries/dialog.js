import Default from "../examples/dialog/Default";
import Destructive from "../examples/dialog/Destructive";
import WithAnIcon from "../examples/dialog/WithAnIcon";
import LongContent from "../examples/dialog/LongContent";
import TitleOnly from "../examples/dialog/TitleOnly";
import NoCloseButton from "../examples/dialog/NoCloseButton";
import Pending from "../examples/dialog/Pending";

const entry = {
  slug: "dialog",
  name: "Dialog",
  description:
    "Dialog puts a short task in front of the page and ends it in a choice: say yes before a delete, pick how to export, agree to terms. It says what the choice means, and the page waits until it’s made.",
  import: "import { useDialog } from '@/components/Dialog';",
  source: "src/components/Dialog/useDialog.jsx",
  runtime: "client",
  storybook: "ant-design-feedback-modal--confirmation",
  parts: [
    {
      name: "useDialog()",
      job: "Returns `[dialog, holder]`. Call `dialog(config)` to open one; render `holder` once in the component, or nothing shows. `config` is antd’s `ModalFuncProps`. `useConfirm` from `@/components/ConfirmDialog` is the same hook under its old name.",
    },
    {
      name: "DialogBody",
      job: "Wraps `content` (useDialog does it): secondary text that scrolls between the title and the buttons when it’s longer than the dialog allows, with a hairline at the edge that has more behind it.",
    },
  ],

  examples: [
    {
      component: Default,
      file: "dialog/Default.jsx",
      title: "Default",
      caption:
        "A title, one line on what the choice means, then Cancel and the action. The action is the primary colour and focus opens on it, so Enter does it; Cancel, Esc or the close button closes it and nothing happens.",
    },
    {
      component: Destructive,
      file: "dialog/Destructive.jsx",
      title: "Destructive",
      caption:
        "`okButtonProps: { danger: true }` for an action that can’t be undone: red, named for what it does, and focus opens on Cancel.",
      shows: { axis: "okButtonProps.danger", value: "true" },
    },
    {
      component: WithAnIcon,
      file: "dialog/WithAnIcon.jsx",
      title: "With an icon",
      caption:
        "`icon` goes before the title’s words, in its line, coloured for what it means: here a warning.",
      shows: { axis: "icon", value: "set" },
    },
    {
      component: LongContent,
      file: "dialog/LongContent.jsx",
      title: "Long content",
      caption:
        "The dialog is at most 640px tall, so long content scrolls between the title and the buttons, which stay put. A hairline marks the edge with more behind it.",
      shows: { axis: "content", value: "longer than the dialog" },
    },
    {
      component: TitleOnly,
      file: "dialog/TitleOnly.jsx",
      title: "Title only",
      caption: "No `content`: just the title and the buttons.",
      shows: { axis: "content", value: "not set" },
    },
    {
      component: NoCloseButton,
      file: "dialog/NoCloseButton.jsx",
      title: "No close button",
      caption:
        "`closable: false` takes the close button away: Cancel and Esc are the ways out.",
      shows: { axis: "closable", value: "false" },
    },
    {
      component: Pending,
      file: "dialog/Pending.jsx",
      title: "Pending",
      caption:
        "`onOk` returns a promise: the action shows a spinner until it settles, then the dialog closes.",
      shows: { state: "Pending" },
    },
  ],

  // What Prism's theme changes in antd's Modal, which Dialog is built on (antd's Modal page is folded in
  // here). Everything else is antd's own.
  adjustments: [
    {
      what: "Title weight",
      change: "`fontWeightStrong` is `fontWeightNormal`, 500, not 600.",
      why: "Prism’s dialog titles are the normal weight, as the page headings are.",
      source: "theme.js:139–142",
    },
    {
      what: "Header background",
      change:
        "`headerBg` is `transparent`, not Figma’s `#fafafa` (light) and `#151516` (dark).",
      why: "On the white dialog, Figma’s header colour shows as a grey strip; it takes the dialog’s instead.",
      source: "theme.js:139–142",
    },
    {
      what: "Surface (light)",
      change:
        "`contentBg` is `#ffffff`, not Figma’s `#fafafa`. Dark keeps `#151516`.",
      why: "In light mode floating surfaces sit on white, outlined, rather than on Figma’s grey.",
      source: "theme.js:189–191, 209",
    },
    {
      what: "Outline and shadow",
      change:
        "`boxShadow` is a 1px outline (12% black light, 10% white dark), a tight contact shadow and a soft 12px one.",
      why: "Every floating surface shares one outline and shadow, lighter than antd’s three layers. Modal reads a shadow token that non-floating components share, so it’s set on Modal itself.",
      source: "theme.js:155–171, 183–184",
    },
    {
      what: "Button labels",
      change:
        "With no `okText`, Prism’s locale gives “Confirm” (`okText`), and “Done” on `modal.info`, `success`, `warning` and `error` (`justOkText`). antd’s say “OK”.",
      why: "No button is labelled in capitals: each says what it does, in sentence case.",
      source: "theme.js:367–372",
    },
  ],

  variants: [
    {
      axis: "icon",
      values: [
        {
          value: "set",
          job: "An icon before the title’s words, coloured for what it means: a warning, an info.",
        },
        { value: "not set", job: "Just the words. Every app call site." },
      ],
    },
    {
      axis: "closable",
      values: [
        {
          value: "true (default)",
          job: "A close button at the top corner, doing what Cancel and Esc do.",
        },
        {
          value: "false",
          job: "No close button: Cancel and Esc are the ways out.",
        },
      ],
    },
    {
      axis: "okButtonProps.danger",
      values: [
        {
          value: "true",
          job: "The action destroys something: Delete, Discard. Red, and focus opens on Cancel. Every app call site sets it today.",
        },
        {
          value: "not set",
          job: "Any other action (Export, Share), in the primary colour, focused when it opens.",
        },
      ],
    },
    {
      axis: "content",
      values: [
        {
          value: "set",
          job: "What the choice means, in secondary text 4px under the title: what goes with a delete, a choice to make, terms to agree to.",
        },
        {
          value: "longer than the dialog",
          job: "It scrolls inside the dialog, between the title and the buttons; the dialog is at most 640px tall, or 24px short of the screen’s top and bottom when that’s less.",
        },
        {
          value: "not set",
          job: "Just the title and the buttons.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Open",
      does: "Centred over the page, which is blurred and can’t be used. It grows in from its centre, from 96% and transparent, over 200ms, easing out (a fade only with reduced motion); it leaves in 150ms. Cancel or Esc closes it and nothing happens; the action runs `onOk` and closes it. Clicking the blur does nothing.",
    },
    {
      name: "Scrolling",
      does: "Content longer than the room left scrolls on its own, title and buttons fixed. A hairline shows at the top once it’s scrolled and at the bottom until the end. It takes focus from the keyboard when it scrolls.",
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
      description:
        "What the dialog is for, naming the thing: “Delete this file?”, “Publish changes?”.",
    },
    {
      name: "icon",
      type: "ReactNode",
      default: "—",
      description:
        "Shown before the title’s words, in their line, 8px from them. Colour it for what it means (`colorWarning` for a warning); hidden from screen readers.",
    },
    {
      name: "closable",
      type: "boolean",
      default: "true",
      description:
        "The close button at the top corner, named “Close”. It does what Cancel and Esc do; the title stops short of it. `false` takes it away.",
    },
    {
      name: "content",
      type: "ReactNode",
      default: "—",
      description:
        "What the choice means, in `colorTextSecondary`, in DialogBody: what goes with a delete, a choice, terms. Scrolls when it’s long.",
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
      description:
        "`{ danger: true }` for an action that destroys something: red, and focus opens on Cancel.",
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
      name: "width",
      type: "number | string",
      default: "400",
      description: "Wider for content that needs it: a table, a wide form.",
    },
    {
      name: "focusable",
      type: "{ autoFocusButton?: 'ok' | 'cancel' | null }",
      default: "'ok', or 'cancel' when danger",
      description:
        "Which button has focus when it opens. Leave it: the action, unless the action destroys something.",
    },
    {
      name: "className",
      type: "string",
      default: "—",
      description: "Added after `prism-dialog`.",
    },
    {
      name: "styles",
      type: "ModalProps['styles']",
      default: "—",
      description:
        "Merged with useDialog’s own: its `container` keeps the 16px padding and 8px corners unless you set them.",
    },
    {
      name: "…rest",
      type: "ModalFuncProps",
      default: "—",
      description:
        "Passed to antd’s `modal.confirm`. useDialog sets `centered`, `mask: { blur: true }` and its own motion (`transitionName`), and keeps antd’s icon column empty; leave those.",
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
        id: "rule/dialog-render-holder",
        rule: "When a component calls `dialog`, render its `holder` once in that component’s output instead of only calling it, because the dialog renders into the holder, inside the theme, and without it nothing shows.",
        evidence:
          "Every call site renders it: DatasetSettings.jsx:221, MatchSettings.jsx:179, TagTypePage.jsx:153, CodingPage.jsx:837, MatchesTable.jsx:108, PlaylistsTable.jsx:137 (15 in all).",
        dont: "const [dialog] = useDialog();",
        do: "const [dialog, modalHolder] = useDialog(); … {modalHolder}",
      },
      {
        id: "rule/dialog-ask-when-something-is-lost",
        rule: "When nothing would be lost (it’s empty, or nothing was entered), act at once instead of asking, because a question with no cost behind it trains people to press through the ones that matter.",
        evidence:
          "CodeSetsTable.jsx:77, TagsTable.jsx:67, CodingPage.jsx:548, TagFields.jsx:141 (`if (!…) return remove()`), NewDatasetWizard.jsx:85 and NewMatchWizard.jsx:88 (`if (!dirty.current)`).",
        dont: "const remove = () => confirm({ title: `Delete ${set.name}?`, onOk: go });",
        do: "if (!set.codes.length) return go(); confirm({ title: `Delete ${set.name}?`, onOk: go, … });",
      },
      {
        id: "rule/dialog-danger-verb",
        rule: "When the action destroys something, set `okText` to its verb and `okButtonProps: { danger: true }` instead of leaving OK, because the button then says what it does, in red, and left out it reads “Confirm”.",
        evidence:
          "Every call site passes `okText` (Delete or Discard) and `danger: true`: MatchesTable.jsx:66, DatasetSettings.jsx:152, NewDatasetWizard.jsx:86, useDraft.js:46. theme.js:372 makes the default “Confirm”.",
        dont: "confirm({ title: 'Delete Lions vs Sharks?', onOk: remove })",
        do: "confirm({ title: 'Delete Lions vs Sharks?', okText: 'Delete', okButtonProps: { danger: true }, onOk: remove })",
      },
      {
        id: "rule/dialog-name-the-thing",
        rule: "When the dialog is about one thing, put its name in the question instead of a generic “Are you sure?”, because the dialog covers the row or page that said which one it was.",
        evidence:
          "MatchesTable.jsx:66, PlaylistsTable.jsx:75, DatasetSettings.jsx:152, CodeSetEditor.jsx:135: `Delete ${name}?`.",
        dont: "confirm({ title: 'Are you sure?', … })",
        do: "confirm({ title: `Delete ${match.name}?`, … })",
      },
      {
        id: "rule/dialog-say-what-goes",
        rule: "When other things go with it, count them in `content` instead of a bare warning, because how much is lost is what someone weighs before saying yes.",
        evidence:
          "PlaylistsTable.jsx:77 (“Its 12 clips go with it.”), TagFields.jsx:145 (times coded, across how many matches), CodeSetsTable.jsx:80, TagTypePage.jsx:86, CodingPage.jsx:552.",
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
      "400px wide (useDialog) unless `width` says otherwise. A long name wraps the title.",
      "Measured (Playwright, 375×667, dark, the Destructive example): the dialog is 359px wide. The title (16px) wraps at about 39 characters a line, the content (14px) at about 49, in average English words. Content past 640px of dialog (or the screen less 48px, when that’s shorter) scrolls inside it.",
    ],
  },

  accessibility: [
    'Rests on antd’s `Modal.confirm` through `Modal.useModal`: a `div` with `role="dialog"` and `aria-modal="true"`, named by its title (`aria-labelledby`).',
    "Focus moves into the dialog when it opens: onto the action, so Enter does it, or onto Cancel when the action is `danger`, so Enter can’t delete by accident.",
    "The close button is named “Close” and comes first in the Tab order. An `icon` is hidden from screen readers; the title says it.",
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
      slug: "dropdown",
      when: "The ⋯ menu whose Delete usually opens it.",
    },
    {
      slug: "antd-popconfirm",
      when: "A small question pinned to the control. Not used in this app.",
    },
  ],

  sources: [
    "src/components/Dialog/useDialog.jsx (defaults, JSDoc)",
    "src/components/Dialog/DialogBody.jsx (scrolling, edge hairlines)",
    "src/components/Dialog/Dialog.css (gaps, scrolling layout, motion)",
    "src/components/ConfirmDialog/index.js (useConfirm, the old name)",
    "src/stories/Modal.stories.jsx (Confirmation)",
    "src/theme.js:142, :184, :209, :372 (Modal tokens, the “Confirm” default)",
    "node_modules/antd/es/modal/ConfirmDialog.js (autoFocusButton, mask not closable), @rc-component/dialog (role, aria-modal, focus back to the trigger)",
    "src/components/SectionCard/useDraft.js:46 (Discard changes?)",
    "Call sites: CodeSetEditor.jsx, DatasetSettings.jsx, NewDatasetWizard.jsx, MatchSettings.jsx, NewMatchWizard.jsx, TagTypePage.jsx, TagPage.jsx, CodingPage.jsx, TagsTable.jsx, DatasetsTable.jsx, FilesTable.jsx, CodeSetsTable.jsx, TagFields.jsx, MatchesTable.jsx, PlaylistsTable.jsx, TagItemsTable.jsx",
  ],
  conflicts: [
    "The Modal story calls it “the buttons in a footer band”; useDialog and its CSS put Cancel and the action 16px under the content, with no band. Documented as the code does it.",
    "Some contents end in “This can’t be undone.” and some don’t, for the same kind of delete (CodeSetEditor.jsx:136, CodingPage.jsx:552 don’t). No rule settles it; not chosen.",
  ],
  guessed: [
    "Treating `danger` and `content` as variant axes: they change what the dialog looks like; useDialog has no variant prop.",
    "“When not to use” pointing at antd message and Popconfirm: judgement from what the app uses for each, not a written rule.",
  ],
  defects: [
    "The content isn’t the dialog’s description (no `aria-describedby`), so what would be lost may not be read out when it opens. Smallest fix: give DialogBody’s `div` an id (DialogBody.jsx:32–42) and pass it through `modalRender` or `aria-describedby` on the dialog. Not checked with a screen reader.",
    "Measured (axe, dark): a danger text button (`danger`, not solid) is `#d32029` on `#161617`, 3.45:1, under the 4.5:1 its 14px words need. It comes from the dark theme’s `colorError`, so every danger text or link button in dark has it. Smallest fix: a lighter `colorError` (or `colorErrorText`) in the dark tokens.",
  ],
};

export default entry;
