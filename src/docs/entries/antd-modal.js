import CreatePlaylist from "../examples/antd-modal/CreatePlaylist";
import DefaultLabels from "../examples/antd-modal/DefaultLabels";

const entry = {
  slug: "antd-modal",
  name: "Modal",
  description:
    "Asks for something the page can’t go on without, such as a new playlist’s name, in a dialog over the page.",
  import: "import { Modal } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-feedback-modal--playground",
  antd: { url: "https://ant.design/components/modal" },
  hide: ["usage"],

  examples: [
    {
      component: CreatePlaylist,
      file: "antd-modal/CreatePlaylist.jsx",
      title: "Create something",
      caption:
        "As the app’s create dialogs: centred, the page blurred behind, an action that says what it does, off until there’s a name. The title is the normal weight, with no grey strip behind it.",
    },
    {
      component: DefaultLabels,
      file: "antd-modal/DefaultLabels.jsx",
      title: "Default labels",
      caption:
        "With no `okText`, a dialog that asks says Confirm, and one that only tells (`modal.info`) says Done. antd’s say OK.",
    },
  ],

  adjustments: [
    {
      what: "Title weight",
      change: "`fontWeightStrong` is `fontWeightNormal`, 500, not 600.",
      why: "Prism’s dialog titles are the normal weight, as the page headings are.",
      source: "theme.js:123–126",
    },
    {
      what: "Header background",
      change:
        "`headerBg` is `transparent`, not Figma’s `#fafafa` (light) and `#151516` (dark).",
      why: "On the white dialog, Figma’s header colour shows as a grey strip; it takes the dialog’s instead.",
      source: "theme.js:123–126",
    },
    {
      what: "Surface (light)",
      change:
        "`contentBg` is `#ffffff`, not Figma’s `#fafafa`. Dark keeps `#151516`.",
      why: "In light mode floating surfaces sit on white, outlined, rather than on Figma’s grey.",
      source: "theme.js:163–165, 183",
    },
    {
      what: "Outline and shadow",
      change:
        "`boxShadow` is a 1px outline (12% black light, 10% white dark), a tight contact shadow and a soft 12px one.",
      why: "Every floating surface shares one outline and shadow, lighter than antd’s three layers. Modal reads a shadow token that non-floating components share, so it’s set on Modal itself.",
      source: "theme.js:131–147, 159–160",
    },
    {
      what: "Button labels",
      change:
        "With no `okText`, Prism’s locale gives “Confirm” (`okText`), and “Done” on `modal.info`, `success`, `warning` and `error` (`justOkText`). antd’s say “OK”.",
      why: "No button is labelled in capitals: each says what it does, in sentence case.",
      source: "theme.js:341–346",
    },
  ],

  variants: [
    {
      axis: "centered",
      values: [
        {
          value: "true",
          job: "In the middle of the screen: 5 of the 6 `<Modal` call sites, and every [Confirm Dialog](/docs/confirm-dialog). Renaming a clip (PlaylistWorkspace.jsx:528) keeps antd’s place near the top.",
        },
      ],
    },
    {
      axis: "mask",
      values: [
        {
          value: "{ blur: true }",
          job: "The page blurs behind the dialog: the same 5 call sites, and every Confirm Dialog.",
        },
      ],
    },
    {
      axis: "footer",
      values: [
        {
          value: "null",
          job: "No buttons, for a preview to look at (NewDatasetWizard.jsx:184). 1 call site.",
        },
      ],
    },
    {
      axis: "width",
      values: [
        { value: "400", job: "One field: Rename clip. Also Confirm Dialog’s." },
        { value: "520 or 560", job: "A create form: 4 call sites." },
        { value: "1120", job: "A page preview (NewDatasetWizard.jsx:184)." },
      ],
    },
  ],

  states: [
    {
      name: "Open",
      does: "The page behind can’t be used. Focus moves into the dialog; Escape, Cancel, the close button or a click on the mask closes it.",
    },
    {
      name: "Not ready",
      does: "The action is off until the form has what it needs (`okButtonProps={{ disabled }}`): 5 call sites.",
    },
  ],

  props: [
    {
      name: "okText",
      type: "ReactNode",
      default: "Confirm",
      description:
        "From Prism’s locale (antd’s is OK). Every call site in the app names its action instead: “Create playlist”, “Save”.",
    },
    {
      name: "okText (modal.info, success, warning, error)",
      type: "ReactNode",
      default: "Done",
      description:
        "From Prism’s locale (`justOkText`; antd’s is OK). No call site uses these.",
    },
  ],

  accessibility: [
    'A `role="dialog"` with `aria-modal="true"`, named by its title (`aria-labelledby`).',
    "Measured: focus moves into the dialog when it opens (to the field with `autoFocus`), Tab stays inside it, and Escape closes it with focus back on the button that opened it. `modal.info` puts focus on Done.",
    "The close button is named “Close”. Each action names what it does (“Create playlist”); with no `okText`, Prism’s locale gives “Confirm” or “Done” rather than “OK”.",
    "axe, open, light and dark: no failures.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "contentBg",
          kind: "component",
          component: "Modal",
          controls: "The dialog’s background.",
          from: "colorBgContainer in light",
        },
        {
          name: "headerBg",
          kind: "component",
          component: "Modal",
          controls: "Behind the title: none, so the dialog’s own.",
        },
        {
          name: "boxShadow",
          kind: "component",
          component: "Modal",
          controls: "The dialog’s outline and shadow.",
          from: "the floating surfaces’ shadow",
        },
        {
          name: "colorBgMask",
          kind: "global",
          controls: "The veil over the page. Not adjusted.",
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
          controls: "The title’s weight.",
          from: "fontWeightNormal",
        },
      ],
    },
  ],

  related: [
    {
      slug: "confirm-dialog",
      when: "Asking before something can’t be undone, like a delete. It wraps `Modal.useModal`’s confirm with Prism’s look; use it rather than `Modal.confirm`.",
    },
    {
      slug: "antd-popconfirm",
      when: "A small yes-or-no by the button. The app uses none.",
    },
    {
      slug: "antd-message",
      when: "Saying it’s done once the dialog closes.",
    },
  ],

  sources: [
    "src/theme.js (applyFixes, applyFloatingSurfaces, locale)",
    "src/app/providers.jsx:143 (ConfigProvider gets locale)",
    "tokens/light.json, tokens/dark.json (Figma’s Modal values)",
    "src/stories/Modal.stories.jsx",
    "src/components/ConfirmDialog/useConfirm.jsx",
    "Call sites: PlaylistWorkspace.jsx:528, NewDatasetWizard.jsx:184, TagsTable.jsx:230, TagItemsTable.jsx:203, CodeSetsTable.jsx:141, PlaylistsTable.jsx:159",
  ],
  conflicts: [],
  guessed: [],
  defects: [],
};

export default entry;
