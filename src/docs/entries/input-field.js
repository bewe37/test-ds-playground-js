import Basic from "../examples/input-field/Basic";
import WithNote from "../examples/input-field/WithNote";
import LabelledBy from "../examples/input-field/LabelledBy";
import InACard from "../examples/input-field/InACard";
import Search from "../examples/input-field/Search";
import Sizes from "../examples/input-field/Sizes";

const entry = {
  slug: "input-field",
  name: "Input Field",
  description:
    "Input Field gives one control in a form its name, says whether it’s optional and what it’s for, and ties its error or note to the control, so it reads and sounds the same in every form.",
  import: "import { InputField } from '@/components/InputField';",
  source: "src/components/InputField/InputField.jsx",
  runtime: "client",
  storybook: "prism-data-entry-input-field--default",

  examples: [
    {
      component: Basic,
      file: "input-field/Basic.jsx",
      title: "Required, optional and a tooltip",
      caption:
        "Empty the dataset name: the error shows under the control, the control turns red and is marked invalid. Description says (Optional). Hover or Tab to the ⓘ to read what the layout is for.",
    },
    {
      component: WithNote,
      file: "input-field/WithNote.jsx",
      title: "A note",
      caption:
        "`extra` answers what’s entered, under the control, and changes with it. The control is described by it.",
    },
    {
      component: LabelledBy,
      file: "input-field/LabelledBy.jsx",
      title: "A control a label can’t point at",
      caption:
        "A Segmented has no element a `<label for>` can name, so the field takes `labelId` and labels the control by it.",
    },
    {
      component: InACard,
      file: "input-field/InACard.jsx",
      title: "In a Section Card",
      caption:
        "Fields in `.section-form-fields`, inside the card: two to a row once the form is 720px wide; in this stage they stack. The disabled Dataset’s tooltip says why it can’t change.",
    },
    {
      component: Search,
      file: "input-field/Search.jsx",
      title: "Search",
      caption:
        "Outlined over a list, filled in the playlist panel, and small in a coding page’s head. In light mode the filled one takes Prism’s firmer 5% grey.",
    },
    {
      component: Sizes,
      file: "input-field/Sizes.jsx",
      title: "Sizes",
      caption:
        "Small, middle (the default) and large. Middle and large lose the 1px border from their side padding; small keeps antd’s 7px.",
    },
  ],

  adjustments: [
    {
      what: "Side padding",
      change:
        "`paddingInline` and `paddingInlineLG` are 11: Figma’s 12, less the 1px border. `paddingInlineSM` stays antd’s 7.",
      why: "Figma measures padding from the outer edge, with the stroke inside; antd adds it inside the border. Small is still antd’s own value, already measured inside the border, so it’s left alone.",
      source: "theme.js:87–88, 92–96",
    },
    {
      what: "Field ground (dark)",
      change:
        "`colorBgContainer` is `#161617`, down from Figma’s `#181819`. Input’s `hoverBg` and `activeBg` keep `#181819` (see Defects).",
      why: "Cards, tables and fields sit a step closer to the page (`#101012`), so they sit in it rather than on it.",
      source: "theme.js:223–233",
    },
    {
      what: "Filled ground (light)",
      change:
        "`colorFillTertiary`, a filled input’s ground, is 5% black (`#f2f2f2` on white), up from Figma’s 4%. Its hover stays `colorFillSecondary`, 6%.",
      why: "Greys at 4% faded into white. 5% reads, and stays a step under the 6% hover, so the pair stays apart.",
      source: "theme.js:202–211",
    },
    {
      what: "Focus ring",
      change:
        "`controlOutline` is the primary colour at 10% (light) or 15% (dark): `rgba(21, 21, 21, 0.1)` and `rgba(238, 238, 238, 0.15)`, a 2px ring round the focused field.",
      why: "Figma exports the ring as a reference to another variable. The theme reads that variable as the primary colour.",
      source: "theme.js:14–19",
    },
    {
      what: "Text size on iPhone and iPad (shared)",
      change:
        "Where `-webkit-touch-callout` is supported (iOS Safari only), inputs and text areas are 16px. Everywhere else they keep the theme’s 14px.",
      why: "iOS zooms into a field whose text is under 16px, and doesn’t zoom back out.",
      source: "globals.css:44–59",
    },
    {
      what: "Selected text (shared)",
      change:
        "Selected text is black on white in dark mode, and white on the text colour (`#151515`) in light. The app’s rename fields select their whole name on focus.",
      why: "So a selection reads as a block of light (or of ink) rather than the browser’s blue.",
      source: "selection.css:1–7, providers.jsx:87–89",
    },
  ],

  variants: [
    {
      axis: "htmlFor / labelId",
      values: [
        {
          value: "htmlFor",
          job: "The name is antd’s `<label>` for the control’s id: inputs, selects, date pickers, switches. Almost every call site.",
        },
        {
          value: "labelId (no htmlFor)",
          job: "For a control a label can’t point at (a Segmented, a group of controls): the name’s words get that id, and the control is labelled by it.",
        },
      ],
    },
    {
      axis: "optional",
      values: [
        {
          value: "false (default)",
          job: "Required, with no mark: a form’s fields are required unless they say otherwise.",
        },
        {
          value: "true",
          job: "“(Optional)” after the name, small and secondary, and part of the control’s name.",
        },
      ],
    },
    {
      axis: "tooltip",
      values: [
        { value: "not set", job: "The name says enough." },
        {
          value: "set",
          job: "An ⓘ after the name; its tooltip says what the setting is for. The control is described by the same words.",
        },
      ],
    },
    {
      axis: "help + validateStatus / extra",
      values: [
        {
          value: "help with validateStatus 'error'",
          job: "What’s wrong with what’s entered, in the error colour, 4px under the control; the control turns red and is marked invalid.",
        },
        {
          value: "extra",
          job: "A note that answers what’s entered (“A press at 0:30 starts the clip at 0:27.”), secondary, 4px under the control.",
        },
      ],
    },
    {
      axis: "children",
      values: [
        { value: "one control", job: "The control right under the name." },
        {
          value: "a control and more",
          job: "The control and what goes with it (a preview) stacked 8px apart. The control must come first: only the first element is wired.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Default",
      does: "The control can be used. The name sits 8px above it.",
    },
    {
      name: "Tooltip shown",
      does: "Hovering the ⓘ, or reaching it with Tab, opens its tooltip; the ⓘ turns from secondary to the text colour.",
    },
    {
      name: "Focus (ⓘ)",
      does: "From the keyboard only (`:focus-visible`): a 2px ring in `colorPrimaryBorder` round the ⓘ, and its tooltip opens.",
    },
    {
      name: "Error",
      does: '`validateStatus="error"` with `help`: the words show under the control in the error colour, the control takes antd’s error border, and it gets `aria-invalid` and is described by the words.',
    },
    {
      name: "Note",
      does: "`extra` is set: a secondary line under the control. Call sites show the note or the error, not both (NewMatchWizard.jsx:238–240).",
    },
    {
      name: "Disabled",
      does: "The field has no disabled state of its own; the control is disabled, and the tooltip says why (MatchSettings.jsx:150: “Its page comes from this dataset…”).",
    },
  ],

  props: [
    {
      name: "label",
      type: "ReactNode",
      default: "—",
      required: true,
      description:
        "The control’s name (Form.Item’s). Its words, with “(Optional)”, become the control’s accessible name.",
    },
    {
      name: "htmlFor",
      type: "string",
      default: "—",
      description:
        "The control’s id (Form.Item’s): the name is a `<label>` for it, so a click on it focuses the control. Leave it out only with `labelId`.",
    },
    {
      name: "labelId",
      type: "string",
      default: "—",
      description:
        "Prism’s. The name’s id, for a control a `<label>` can’t point at (a Segmented): give it no `htmlFor`, and the control is labelled by this id.",
    },
    {
      name: "optional",
      type: "boolean",
      default: "false",
      description:
        "Prism’s. Says “(Optional)” after the name, and in the control’s name.",
    },
    {
      name: "tooltip",
      type: "string",
      default: "—",
      description:
        "What the setting is for, behind the ⓘ (Form.Item’s, narrowed to words only). Also describes the control.",
    },
    {
      name: "help",
      type: "ReactNode",
      default: "—",
      description:
        'An error, with `validateStatus="error"` (Form.Item’s). Shown under the control; describes it.',
    },
    {
      name: "validateStatus",
      type: "'success' | 'warning' | 'error' | 'validating' | ''",
      default: "—",
      description:
        "Form.Item’s. `'error'` turns the control red; with `help`, it also marks the control `aria-invalid`.",
    },
    {
      name: "extra",
      type: "ReactNode",
      default: "—",
      description:
        "A note that answers what’s entered, under the control (Form.Item’s). Describes it.",
    },
    {
      name: "children",
      type: "ReactNode",
      default: "—",
      required: true,
      description:
        "The control first, then anything that goes with it (a preview). Only the first element child is named and described.",
    },
    {
      name: "className",
      type: "string",
      default: "—",
      description:
        "Added after `input-field`, as the wizard does (`wizard-field`).",
    },
    {
      name: "…rest",
      type: "FormItemProps",
      default: "—",
      description:
        "Passed to antd’s `Form.Item`: `style` for a width or `flex` in a row of fields (MatchPropertiesStep.jsx:305, :308), and the rest. It always lays out vertically.",
    },
  ],

  usage: {
    whenToUse: [
      "You’re putting one control into a form, a section of settings or a step of a flow: a name, a select, a date, a switch.",
      "A setting needs a line on what it’s for that most people won’t need every time, behind an ⓘ.",
      "What someone enters needs an answer under it: an error to fix, or a note on what their choice does.",
    ],
    whenNotToUse: [
      {
        text: "You’re grouping several settings under a name, with Save and Cancel.",
        instead: "section-card",
      },
      {
        text: "The control needs no visible name, because what’s around it names it: a cell in a table row, one of a list’s inputs. Give it an `aria-label`.",
        instead: "data-table",
      },
      {
        text: "It’s a search box in a page’s toolbar, named by its placeholder and its icon.",
        instead: "antd Input",
      },
      {
        text: "The form keeps its state in antd’s Form, with named fields and rules.",
        instead: "antd Form",
      },
    ],
    rules: [
      {
        id: "rule/input-field-html-for",
        rule: "When the control can take an id, pass that id as `htmlFor` (made with `useId`) and as the control’s `id`, instead of leaving the name loose, because only then is the name a `<label>` for it, so a click on the name focuses the control.",
        evidence:
          "BasicsStep.jsx:25, MatchSettings.jsx:138, NewMatchWizard.jsx:184, CodeSetEditor.jsx:316: every field with an input passes an `htmlFor` built from `useId`.",
        dont: '<InputField label="Dataset name"><Input value={name} /></InputField>',
        do: '<InputField label="Dataset name" htmlFor={`${id}-name`}><Input id={`${id}-name`} value={name} /></InputField>',
      },
      {
        id: "rule/input-field-labelled-by",
        rule: "When the control is one a label can’t point at (a Segmented, a group), pass `labelId` instead of `htmlFor`, and leave the control’s `aria-labelledby` to the field, because a `<label for>` names nothing there, and a control’s own `aria-labelledby` replaces the field’s, “(Optional)” and all.",
        evidence:
          "InputField.jsx:73 (the control’s own `aria-labelledby` wins). labelId call sites: CodeSetEditor.jsx:539, :587, :611; MatchTagEditor.jsx:112.",
        dont: '<InputField label="Coders pick" htmlFor={id}><Segmented options={options} /></InputField>',
        do: '<InputField label="Coders pick" labelId={id}><Segmented options={options} /></InputField>',
      },
      {
        id: "rule/input-field-error",
        rule: 'When what’s entered is wrong, pass the words as `help` with `validateStatus="error"`, instead of `help` alone, because the field marks the control invalid only when both are set, and the red border comes from `validateStatus`.',
        evidence:
          "InputField.jsx:40 (`invalid` needs both) and :75; antd Form.Item passes `validateStatus` to the control’s `status`. Call sites: BasicsStep.jsx:25, :36; CodeSetEditor.jsx:316; NewMatchWizard.jsx:188–189, :239–240; MatchSettings.jsx:138.",
        dont: '<InputField label="Dataset name" htmlFor={id} help={missing && "Give the dataset a name to continue."}>',
        do: '<InputField label="Dataset name" htmlFor={id} validateStatus={missing ? "error" : undefined} help={missing ? "Give the dataset a name to continue." : undefined}>',
      },
      {
        id: "rule/input-field-tooltip-or-extra",
        rule: "When the line says what the setting is for, put it in `tooltip`; when it answers what’s been entered, put it in `extra`, because the tooltip waits behind the ⓘ so the form scans by its names, and a note has to stay in view while the choice changes.",
        evidence:
          "InputField.jsx:9–11. Tooltips: BasicsStep.jsx:59, AdvancedStep.jsx:19, NewMatchWizard.jsx:187, :222. Notes that answer the choice: CodeSetEditor.jsx:588, :612; MatchTagEditor.jsx:102; NewMatchWizard.jsx:238.",
        dont: '<InputField label="Field position layout" extra="The field a Location section draws on.">',
        do: '<InputField label="Field position layout" tooltip="The field a Location section draws on.">',
      },
      {
        id: "rule/input-field-control-first",
        rule: "When the field holds more than the control, put the control first instead of a preview or wrapper first, because only the first element child is named and described.",
        evidence:
          "InputField.jsx:65–77. BasicsStep.jsx:61–74: the Select, then its field preview.",
        dont: '<InputField label="Field position layout" htmlFor={id}><FieldPreview layout={field} /><Select id={id} /></InputField>',
        do: '<InputField label="Field position layout" htmlFor={id}><Select id={id} /><FieldPreview layout={field} /></InputField>',
      },
      {
        id: "rule/input-field-mark-optional",
        rule: "When a setting can be left empty, pass `optional` instead of marking the required ones (an asterisk, or Form.Item’s `required`), because a form’s fields are required unless they say otherwise.",
        evidence:
          "BasicsStep.jsx:46, :58; NewMatchWizard.jsx:210, :222; MatchSettings.jsx:165; AdvancedStep.jsx:19; CodeSetEditor.jsx:328. No call site marks a required field.",
        dont: '<InputField label="Dataset name *" htmlFor={id}>',
        do: '<InputField label="Description" htmlFor={id} optional>',
      },
    ],
    content: [
      "Label: a noun phrase in sentence case, one to three words, no colon or asterisk: “Dataset name”, “Session name”, “Date and time”, “Before the press”.",
      "Tooltip: one or two sentences on what the setting is for, ending in a full stop: “The field a Location section draws on. Leave empty if sessions don’t code positions.” For a disabled control, say why: “Its page comes from this dataset, so it stays with the one it was created in.”",
      "Error (`help`): what to do, starting with a verb, ending in a full stop, naming the thing: “Give the dataset a name to continue.”, “Choose a dataset to continue.”",
      "Note (`extra`): a full sentence answering the current value: “Picking another swaps it, like the player who took a shot.”",
      "“(Optional)” is fixed. Don’t write “optional” in the label.",
    ],
    limits: [
      "Measured (Playwright, 1440×900, dark, the Basic example’s field set to 180px, as the wizard’s Type field, MatchPropertiesStep.jsx:308): with its ⓘ (12px) and “(Optional)” (56px), the label’s words get about 104px, 14 characters of average English words. “Possession” fits; “Field position layout” wraps, and the ⓘ and “(Optional)” drop to a second line. The Type field itself has neither.",
      "Measured (Playwright, 1440×900 and 375×667, dark): the tooltip wraps at 280px, about 34 characters a line, 22px each. The longest in use (CodeSetEditor.jsx:542) is 235 characters: 7 lines, 166px tall. Nothing cuts it short; at 375×667 about 600 characters (16 lines) no longer fit above the ⓘ and cover it. Taking “readable” as 4 lines or fewer, read at a glance, that’s about 120 characters.",
    ],
  },

  accessibility: [
    "Rests on antd’s `Form.Item`, laid out vertically, used without an antd `Form`. What Form.Item only wires inside a Form with named fields, the field wires itself on the first element child (InputField.jsx:65–77).",
    "Name: the control’s `aria-labelledby` points at the label’s words and, when set, “(Optional)”, so it’s named “Field position layout (Optional)” and the ⓘ isn’t part of the name. With `htmlFor`, the name is also a `<label for>`, so a click on it focuses the control. A control’s own `aria-labelledby` is kept instead.",
    "Description: the tooltip’s words (a visually hidden copy), `help` and `extra` are added to the control’s `aria-describedby`, kept with any it already has, so they’re read with it without opening the tooltip.",
    'Error: `validateStatus="error"` with `help` sets `aria-invalid` on the control (unless it sets its own). Checked in Chromium on the new-dataset flow: after Continue with an empty name, the textbox is named exactly “Dataset name”, is invalid, and is described by “Give the dataset a name to continue.”',
    'The ⓘ is a `span` with `tabIndex={0}`, `role="img"` and the tooltip as its name (antd’s own is `tabIndex={-1}`). Tab reaches it just before its control; its tooltip opens on keyboard focus and on hover. See Defects below.',
    "Neither the error nor the note is a live region: a screen reader hears an error when it returns to the control, not as it appears.",
    "The ⓘ’s colour change is a 120ms transition; antd’s error words grow in with its own show-help motion.",
    "Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorText",
          kind: "global",
          controls: "The name, and the ⓘ while it’s hovered or focused.",
        },
        {
          name: "colorTextSecondary",
          kind: "global",
          controls: "“(Optional)”, the note, and the ⓘ at rest.",
        },
        { name: "colorError", kind: "global", controls: "The error (antd’s)." },
        {
          name: "colorPrimaryBorder",
          kind: "global",
          controls: "The ⓘ’s focus ring.",
        },
      ],
    },
    {
      group: "Type",
      items: [
        {
          name: "fontSize",
          kind: "global",
          controls: "The name (14), on a line of `lineHeight`.",
        },
        {
          name: "fontSizeSM",
          kind: "global",
          controls:
            "“(Optional)”, the error, the note (12, on a 20px line) and the ⓘ.",
        },
      ],
    },
    {
      group: "Space",
      items: [
        {
          name: "marginXXS",
          kind: "global",
          controls:
            "The gap between the name’s parts, and from the control to its error or note (4).",
        },
        {
          name: "marginXS",
          kind: "global",
          controls:
            "From the name to the control, and between a control and its preview (8).",
        },
      ],
    },
  ],

  related: [
    {
      slug: "section-card",
      when: "The section the fields sit in: its name, and Save and Cancel for its changes.",
    },
    {
      slug: "tooltip",
      when: "The tooltip the ⓘ opens; use it on its own for an icon button’s name.",
    },
    {
      slug: "color-picker",
      when: "A colour setting, inside a field like any other control.",
    },
    {
      name: "antd Form.Item",
      when: "Inside an antd `Form` with named fields and rules, which wires the name and errors itself.",
    },
  ],

  sources: [
    "src/components/InputField/InputField.jsx (header comment, props JSDoc, wiring)",
    "src/components/InputField/InputField.css (label line, ⓘ, focus, spacing, hidden tooltip copy)",
    "src/stories/InputField.stories.jsx (Default, Optional, With a tooltip, With an error, With a note, Labelled by, In a section card)",
    "node_modules/antd/es/form (FormItemLabel: tooltip tabIndex -1; ErrorList: no live region; ItemHolder: status to the control)",
    "src/components/SectionCard/SectionCard.css (.section-form, .section-form-fields)",
    "src/components/AppShell/PageToolbar.jsx (the toolbar search, named by aria-label)",
    "Call sites: BasicsStep.jsx, AdvancedStep.jsx, MatchTagEditor.jsx, MatchPropertiesStep.jsx, TagTypesStep.jsx, NewMatchWizard.jsx, MatchSettings.jsx, CodeSetEditor.jsx",
    "Browser check (Chromium, /datasets/new): accessible name, aria-invalid and description of the name and layout fields; Tab to the ⓘ",
  ],
  conflicts: [
    "Call sites that show an error still set the control’s `status` and `aria-invalid` themselves (BasicsStep.jsx:31–32, MatchSettings.jsx:142–143, CodeSetEditor.jsx:322–323), which the field now does from `validateStatus` and `help`. Harmless, since the control’s own `aria-invalid` wins; the examples leave them out.",
  ],
  guessed: [
    "Grouping `htmlFor`/`labelId`, `tooltip` and `help`/`extra` as variant axes: they change what the field shows and how it’s named; the code has no `variant` prop.",
    "“When not to use” for a table row’s or list’s input and the toolbar search: judgement from where fields aren’t used (MatchTagEditor.jsx:160, PageToolbar.jsx:26 name theirs with `aria-label`), not a written rule.",
  ],
  defects: [
    'The ⓘ is a focusable `role="img"` (InputField.jsx:48): a screen reader lands on a graphic it can’t act on, and hears the tooltip there and again as the control’s description. Its antd icon keeps its own `role="img"` “info-circle” inside it (Chromium’s accessibility tree on this page). Smallest fix: make it a `button type="button"` named “More about {label}”, or drop `tabIndex` and rely on `aria-describedby`, keeping the tooltip for pointer users. Not checked with a screen reader.',
  ],
};

export default entry;
