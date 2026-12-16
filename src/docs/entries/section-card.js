import ActionInTheHead from "../examples/section-card/ActionInTheHead";
import Collapsible from "../examples/section-card/Collapsible";
import Default from "../examples/section-card/Default";
import WithSave from "../examples/section-card/WithSave";

const entry = {
  slug: "section-card",
  name: "Section Card",
  description:
    "Section Card groups the settings of one part of a thing (its basics, its details) under a name, and keeps their changes until they’re saved.",
  import: "import { SectionCard, useDraft } from '@/components/SectionCard';",
  source: "src/components/SectionCard/SectionCard.jsx",
  runtime: "client",
  storybook: "prism-layout-section-card--playground",
  parts: [
    {
      name: "useDraft(saved)",
      job: "Holds a card’s changes apart from what’s saved: `value`, `dirty`, `set`, `reset`. Pass its `dirty` and `reset` to `save`.",
    },
    {
      name: "useUnsavedChanges(cards, { confirm, router })",
      job: "Across a page’s cards: Ctrl/⌘+S saves every card with changes, and leaving the page asks first, naming the cards that would lose theirs.",
    },
  ],

  examples: [
    {
      component: Default,
      file: "section-card/Default.jsx",
      title: "Default",
      caption:
        "A title and a line on what the section is for in the head, its settings in the body.",
    },
    {
      component: WithSave,
      file: "section-card/WithSave.jsx",
      title: "With save",
      caption:
        "Edit the name: a dot marks unsaved changes, Cancel appears, and Save says Saved once they’re kept. Empty the name and Save can’t be pressed.",
      shows: { axis: "save", value: "{ dirty, onSave, onCancel, invalid? }" },
    },
    {
      component: ActionInTheHead,
      file: "section-card/ActionInTheHead.jsx",
      title: "Action in the head",
      caption:
        "`extra`: one action at the head’s end, level with the title. Below 768px it becomes an icon button.",
      shows: { axis: "extra", value: "set" },
    },
    {
      component: Collapsible,
      file: "section-card/Collapsible.jsx",
      title: "Collapsible",
      caption:
        "The whole head opens and closes the body. Closed, the body can’t be reached by Tab or a screen reader.",
      shows: { axis: "collapsible", value: "true" },
    },
  ],

  variants: [
    {
      axis: "save",
      values: [
        {
          value: "not set",
          job: "Nothing to confirm: what’s in the card acts at once, or there’s nothing to change (an overview page’s blocks).",
        },
        {
          value: "{ dirty, onSave, onCancel, invalid? }",
          job: "Its changes wait for Save: a dot by the title while there are any, Cancel and Save at the foot.",
        },
      ],
    },
    {
      axis: "extra",
      values: [
        {
          value: "not set (default)",
          job: "The head is the title and description alone.",
        },
        {
          value: "set",
          job: "One action at the head’s end, level with the title: something that adds to the section, or a link to everything of its kind. Below 768px a button with an icon shows only its icon (SectionCard.jsx:95, narrowActions.css).",
        },
      ],
    },
    {
      axis: "collapsible",
      values: [
        {
          value: "false (default)",
          job: "Always open: the sections people come to the page to change.",
        },
        {
          value: "true",
          job: "Folded behind its head, closed unless `defaultOpen`: settings most people never need. Only in the story so far; no page uses it.",
        },
      ],
    },
    {
      axis: "children",
      values: [
        { value: "set", job: "The section’s settings, in the body." },
        {
          value: "not set",
          job: "Just the head: a section that’s only its name and its action.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Default",
      does: "The settings can be changed. With `save`, Save is shown but can’t be pressed until something changes.",
    },
    {
      name: "Unsaved",
      does: "Something changed (`save.dirty`): a small dot follows the title, Cancel appears before Save, and Save can be pressed. With `useUnsavedChanges`, Ctrl/⌘+S saves it and leaving the page asks first.",
    },
    {
      name: "Invalid",
      does: "Something required is empty (`save.invalid`): Save can’t be pressed. Cancel still can.",
    },
    {
      name: "Saved",
      does: "For 1.2 seconds after a save, the button reads Saved, with a check. If `onSave` returns `false`, nothing is kept and this doesn’t show.",
    },
    {
      name: "Closed",
      does: "A collapsible card shows only its head. Its body is `inert`: not focusable, not read out. Save isn’t shown.",
    },
    {
      name: "Open",
      does: "A collapsible card’s body grows in and fades in; the chevron turns over. Save shows under it.",
    },
    {
      name: "Focus",
      does: "A collapsible card’s head shows a 2px ring in `colorPrimaryBorder`, 4px out, from the keyboard only (`:focus-visible`).",
    },
  ],

  props: [
    {
      name: "title",
      type: "ReactNode",
      default: "—",
      required: true,
      description: "The section’s name.",
    },
    {
      name: "description",
      type: "ReactNode",
      default: "—",
      description: "What the section holds or is for, under the title.",
    },
    {
      name: "extra",
      type: "ReactNode",
      default: "—",
      description: "One action at the head’s end, level with the title.",
    },
    {
      name: "collapsible",
      type: "boolean",
      default: "false",
      description: "The head opens and closes the body.",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      default: "false",
      description: "For a collapsible card: open when it first shows.",
    },
    {
      name: "children",
      type: "ReactNode",
      default: "—",
      description:
        "The body: the section’s settings. Without it, the card is just its head.",
    },
    {
      name: "save",
      type: "{ dirty: boolean, onSave: () => boolean | void, onCancel: () => void, invalid?: boolean }",
      default: "—",
      description:
        "Its changes wait for Save. `onSave` returns `false` when they can’t be kept yet. `invalid` stops Save being pressed. `onCancel` drops the changes.",
    },
  ],

  usage: {
    whenToUse: [
      "You’re laying out the settings of one thing (a record, a project, a type) and they split into sections people find by name.",
      "A group of settings should be changed together and confirmed with Save, with the page warning before unsaved changes are lost.",
      "An overview page needs titled blocks that each lead to everything of their kind, through one link at the block’s head.",
    ],
    whenNotToUse: [
      {
        text: "You need one control’s label, tooltip, note and error.",
        instead: "input-field",
      },
      {
        text: "People browse, sort and open many records.",
        instead: "data-table",
      },
      {
        text: "You’re asking someone to confirm something they can’t undo, like discarding changes.",
        instead: "dialog",
      },
      {
        text: "It’s a step of a multi-step flow (a wizard): lay it out in the flow’s own panel instead.",
      },
    ],
    rules: [
      {
        id: "rule/section-card-save-prop",
        rule: "When a section’s changes should wait to be confirmed, pass `save` instead of putting a Save button in `extra` or the body, because only then does the card mark unsaved changes, offer Cancel, confirm Saved, and join the page’s Ctrl/⌘+S and leave guard.",
        evidence:
          "Every card that saves passes `save`: MatchSettings.jsx:135, TagPage.jsx:79, TagTypePage.jsx:132, DatasetSettings.jsx:206.",
        dont: '<SectionCard title="Properties" extra={<Button onClick={save}>Save</Button>}>',
        do: '<SectionCard title="Properties" save={{ dirty, onSave: save, onCancel: reset }}>',
      },
      {
        id: "rule/section-card-invalid-not-partial",
        rule: "When something required is empty, set `invalid` and return `false` from `onSave` instead of saving what’s there, because Save then can’t be pressed and the card keeps its changes for the person to finish.",
        evidence:
          "MatchSettings.jsx:135 and TagPage.jsx:79 both pass `invalid: !named`.",
        dont: "save={{ dirty, onSave: () => store(values), onCancel }}",
        do: "save={{ dirty, invalid: !named, onSave: save, onCancel }}",
      },
      {
        id: "rule/section-card-head-action-icon",
        rule: "When the head has an action, give it an icon as well as words instead of words alone, because below 768px it becomes an icon button to keep the head on one line, its words kept as its name for screen readers.",
        evidence:
          "Every head action with words uses an icon: CodeSetEditor.jsx:345 and TagTypePage.jsx:139 (Add detail). narrowActions.css. Home’s All matches (HomePage.jsx:118) is the exception: a link, kept as words.",
        dont: "extra={<Button>Add detail</Button>}",
        do: "extra={<Button icon={<PlusOutlined />}>Add detail</Button>}",
      },
      {
        id: "rule/section-card-one-action",
        rule: "When a section needs more than one action, keep one in the head and put the rest by what they act on, instead of a row of buttons in `extra`, because the head holds one action level with the title.",
        evidence:
          "Every call site has at most one control in `extra`: CodeSetEditor.jsx:345, TagTypePage.jsx:139, HomePage.jsx:118, DatasetSettings.jsx:61.",
        dont: "extra={<><Button>Import</Button><Button>Add detail</Button></>}",
        do: "extra={<Button icon={<PlusOutlined />}>Add detail</Button>}",
      },
      {
        id: "rule/section-card-fields",
        rule: 'When the body holds form controls, wrap each in an [Input Field](/docs/input-field) with `htmlFor` set to the control’s id (what it’s for in `tooltip`, a note in `extra`, an error in `help` with `validateStatus="error"`), instead of a hand-made label, because Input Field names the control by its label and ties the tooltip, note and error to it (`aria-describedby`, `aria-invalid`), which antd’s `Form.Item` only does inside an antd `Form`.',
        evidence:
          "The story’s cards (SectionCard.stories.jsx:93, :101) and the settings pages’ fields: MatchSettings.jsx:138, CodeSetEditor.jsx:316, BasicsStep.jsx:25 (in Dataset settings’ Basic information card, DatasetSettings.jsx:206). The exception: TagFields.jsx:91, in the tag page’s Properties card, hand-makes its labels, and its name error (TagFields.jsx:104) isn’t tied to the input.",
        dont: "<p>Name</p><Input value={name} />",
        do: '<InputField label="Name" htmlFor={id} validateStatus={named ? undefined : "error"} help={!named && "Give it a name."}><Input id={id} value={name} /></InputField>',
      },
      {
        id: "rule/section-card-stack",
        rule: "When a page has several cards, put them in `.section-stack` instead of spacing each one, because the stack keeps them 16px apart on every settings page.",
        evidence: "DatasetSettings.jsx:205, TagTypePage.jsx:128.",
        dont: "<SectionCard style={{ marginBottom: 24 }} … />",
        do: '<div className="section-stack"><SectionCard … /><SectionCard … /></div>',
      },
    ],
    content: [
      "Title: a noun phrase in sentence case, one to three words, naming the section: “Basic information”, “Details”, “Advanced settings”.",
      "Description: one sentence on what the section holds or is for, ending in a full stop: “How the dataset behaves once it’s in use.” Leave it out when the title says it all, as Home’s blocks do.",
      "The foot’s words are fixed: Save, Cancel, Saved. Don’t rename them per card.",
    ],
    limits: [
      "Measured (Playwright, 375×812, dark; the Details card on /tags/competition, Settings tab, words swapped in): the action stays on the title’s line at any length. A 270-character description ran to 8 lines beside it and the action didn’t move. The title wraps rather than cuts (SectionCard.css:9–12): beside the action it has 269px at 16px, about 32 characters a line, and a 79-character title took 3 lines with the action level with the first. With no action it has 317px, about 40 characters a line.",
    ],
  },

  accessibility: [
    "Rests on antd’s `Card`: a `div`, with no landmark or heading role.",
    "The title isn’t a heading, so screen reader users can’t move between sections by heading. See Defects below.",
    "Collapsible: the head is a native `button` with `aria-expanded` and `aria-controls` pointing at the body. Enter and Space open and close it. Closed, the body is `inert`.",
    'The unsaved dot is `role="img"` with the name “Unsaved changes”, so it’s read with the title.',
    "Save and Cancel are antd `Button`s. Save is `disabled` while there’s nothing to save or something’s missing, so it can’t be focused then; the field’s error says what’s missing.",
    "The chevron’s turn and the body’s growing stop under `prefers-reduced-motion: reduce`; the body still fades.",
    "From the code. Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "headerBg",
          kind: "component",
          component: "SectionCard",
          controls: "The head’s tint.",
          from: "`colorFillQuaternary` at 60%",
        },
        {
          name: "itemHeaderBg",
          kind: "component",
          component: "SectionCard",
          controls: "A row’s head inside the card, a step quieter.",
          from: "`colorFillQuaternary` at 40%",
        },
        {
          name: "colorBgContainer",
          kind: "global",
          controls: "The card’s surface (antd Card).",
        },
        { name: "colorText", kind: "global", controls: "The title." },
        {
          name: "colorTextSecondary",
          kind: "global",
          controls: "The description.",
        },
        {
          name: "colorBorderSecondary",
          kind: "global",
          controls:
            "The line over the foot, and over a collapsible card’s body.",
        },
        {
          name: "colorPrimaryBorder",
          kind: "global",
          controls: "The focus ring on a collapsible card’s head.",
        },
      ],
    },
    {
      group: "Type",
      items: [
        {
          name: "fontSizeLG",
          kind: "global",
          controls: "The title’s size (16), on a line of `lineHeightLG`.",
        },
        {
          name: "fontWeightNormal",
          kind: "global",
          controls: "The title’s weight.",
        },
        {
          name: "fontSize",
          kind: "global",
          controls: "The description’s size (14), on a line of `lineHeight`.",
        },
      ],
    },
    {
      group: "Space",
      items: [
        {
          name: "padding",
          kind: "global",
          controls: "The card’s inset, and the gap between its fields.",
        },
        {
          name: "paddingSM",
          kind: "global",
          controls: "The inset below 768px, and the foot’s top and bottom.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "input-field",
      when: "One control in the card: its label, tooltip, note and error.",
    },
    {
      slug: "dialog",
      when: "Asking before unsaved changes are thrown away (`useUnsavedChanges` asks through it).",
    },
    {
      name: "antd Card",
      when: "A surface that isn’t a section of a page’s settings or blocks.",
    },
  ],

  sources: [
    "src/components/SectionCard/SectionCard.jsx (props JSDoc, behaviour)",
    "src/components/SectionCard/SectionCard.css (layout, motion, focus)",
    "src/components/SectionCard/sectionCardTokens.js (headerBg, itemHeaderBg)",
    "src/components/SectionCard/useDraft.js (useDraft, useUnsavedChanges)",
    "src/stories/SectionCard.stories.jsx (Playground, All variants, Tokens)",
    "src/narrowActions.css (the head action on a phone)",
    "src/components/InputField/InputField.jsx (the fields a card holds)",
    "src/data/TagFields.jsx (the exception to the fields rule)",
    "Call sites: CodeSetEditor.jsx, DatasetSettings.jsx, BasicsStep.jsx, MatchSettings.jsx, TagTypePage.jsx, TagPage.jsx, HomePage.jsx",
  ],
  conflicts: [],
  guessed: [
    "Grouping `save`, `extra`, `collapsible` and `children` as variant axes: they change what the card looks like and does; the code has no `variant` prop.",
    "“When not to use” for Data Table and the wizard’s panels: judgement from where each is used, not a written rule.",
  ],
  defects: [
    'The title renders in antd Card’s head as a `div`, not a heading, so a screen reader can’t jump between a page’s sections. Smallest fix: render the title in an `h2` (or `role="heading" aria-level={2}`) inside `.section-card-heading`.',
    'Saved replaces Save’s label with no live region, so a screen reader may not say the save worked. Smallest fix: announce “Saved” through an `aria-live="polite"` region. Not checked with a screen reader.',
  ],
};

export default entry;
