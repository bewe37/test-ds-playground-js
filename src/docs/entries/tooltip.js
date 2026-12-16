import Default from "../examples/tooltip/Default";
import Right from "../examples/tooltip/Right";
import Bottom from "../examples/tooltip/Bottom";
import Left from "../examples/tooltip/Left";
import WithAKeyboardShortcut from "../examples/tooltip/WithAKeyboardShortcut";
import DisabledReason from "../examples/tooltip/DisabledReason";
import LongLabel from "../examples/tooltip/LongLabel";

const entry = {
  slug: "tooltip",
  name: "Tooltip",
  description:
    "Tooltip names what an element does, or why it’s off, when the pointer rests on it or the keyboard reaches it, through one tooltip that the whole page shares.",
  import: "import { Tooltip } from '@/components/Tooltip';",
  source: "src/components/Tooltip/Tooltip.jsx",
  runtime: "client",
  storybook: "prism-data-display-tooltip--playground",
  parts: [
    {
      name: "TooltipLayer",
      job: "Draws the page’s one tooltip. Mount it once, inside the theme’s `ConfigProvider` (`PrismProvider` does, so an app wrapped in it has one). Without it, no Tooltip shows anything.",
    },
    {
      name: "tooltipStore",
      job: "The one tooltip’s state: which element it’s for, what it says, where. Each Tooltip asks it on hover and focus. Call `tooltipStore.hide()` to put it away when what it pointed at goes, as Color Picker does when its grid closes.",
    },
    {
      name: "TOOLTIP_DELAY, TOOLTIP_WARM",
      job: "The rest before it shows (500ms), and how soon after hiding it still comes straight back (300ms).",
    },
  ],

  examples: [
    {
      component: Default,
      file: "tooltip/Default.jsx",
      title: "Default",
      caption:
        "Rest the pointer on the button: the label shows after half a second, above it. Tab onto it and it shows at once.",
    },
    {
      component: Right,
      file: "tooltip/Right.jsx",
      title: "Right",
      caption:
        '`placement="right"`: to the right of the element, as on the collapsed sidebar’s rail. With no room there, it flips.',
      shows: { axis: "placement", value: "'right'" },
    },
    {
      component: Bottom,
      file: "tooltip/Bottom.jsx",
      title: "Bottom",
      caption:
        '`placement="bottom"`: below the element, for one at the top of the page. With no room there, it flips.',
      shows: { axis: "placement", value: "'bottom'" },
    },
    {
      component: Left,
      file: "tooltip/Left.jsx",
      title: "Left",
      caption:
        '`placement="left"`: to the left of the element. With no room there, it flips.',
      shows: { axis: "placement", value: "'left'" },
    },
    {
      component: WithAKeyboardShortcut,
      file: "tooltip/WithAKeyboardShortcut.jsx",
      title: "With a keyboard shortcut",
      caption:
        "The label, then its keys with `KeyboardShortcut`: ⌘ on Apple keyboards, Ctrl elsewhere. `aria-keyshortcuts` says the same to a screen reader.",
      shows: { axis: "title", value: "<KeyboardShortcut>" },
    },
    {
      component: DisabledReason,
      file: "tooltip/DisabledReason.jsx",
      title: "Disabled reason",
      caption:
        "A disabled button still gets its tooltip, from a wrapper that takes the pointer for it: it says why the button is off.",
      shows: { state: "Disabled element" },
    },
    {
      component: LongLabel,
      file: "tooltip/LongLabel.jsx",
      title: "Long label",
      caption: "Past 280px a label wraps onto more lines.",
    },
  ],

  variants: [
    {
      axis: "placement",
      values: [
        { value: "'top' (default)", job: "Above the element: most buttons." },
        {
          value: "'bottom'",
          job: "Below: the timeline’s markers (Timeline.jsx:612), the sidebar’s collapse button at the top of the page (Sidebar.jsx:665).",
        },
        {
          value: "'right'",
          job: "To the right: the collapsed sidebar’s rail (Sidebar.jsx:438, :643).",
        },
        {
          value: "'left'",
          job: "To the left. In the props; no call site uses it.",
        },
      ],
    },
    {
      axis: "title",
      values: [
        {
          value: "text",
          job: "A name, or a reason: “More actions”, “Post or discard the annotation to play”.",
        },
        {
          value: "<KeyboardShortcut>",
          job: "A name with its key: “Pause [Space]”.",
        },
        {
          value: "null, false or empty",
          job: "No tooltip, for now: while its menu or popover is open, or while the text isn’t cut off (Truncated Text).",
        },
      ],
    },
  ],

  states: [
    {
      name: "Hidden",
      does: "Nothing shows. The element works as it would without it.",
    },
    {
      name: "Waiting",
      does: "The pointer has come onto the element: after 500ms at rest, the tooltip shows. Leaving first, it doesn’t.",
    },
    {
      name: "Showing",
      does: "It fades and grows in (from 97%) over 150ms, on the chosen side, or the other side when there’s no room, 6px off the element and kept 8px inside the window. It follows the element as the page scrolls or resizes. If its words change while it shows (Play becomes Pause), it says the new ones.",
    },
    {
      name: "Moving on",
      does: "Another Tooltip is hovered while one shows, or within 300ms of it going: the tooltip slides there over 200ms, its size easing to the new words, which fade in. No wait.",
    },
    {
      name: "From the keyboard",
      does: "Focus that shows a ring (`:focus-visible`) shows the tooltip at once. Focus from a click doesn’t.",
    },
    {
      name: "Pressed",
      does: "Pressing the element puts the tooltip away, and it stays away until the pointer leaves. The next one waits the full 500ms.",
    },
    {
      name: "Dismissed",
      does: "Esc puts it away. Leaving, blurring, the element going, or `disabled` turning on do too. It fades out over 100ms, quicker than it came.",
    },
    {
      name: "Disabled element",
      does: "A child with `disabled` is wrapped in a `span` that takes the pointer for it, with a not-allowed cursor, so its tooltip still shows on hover.",
    },
  ],

  props: [
    {
      name: "title",
      type: "ReactNode",
      default: "—",
      required: true,
      description:
        "What it says. `null`, `false` or `''` and there’s no tooltip.",
    },
    {
      name: "placement",
      type: "'top' | 'bottom' | 'left' | 'right'",
      default: "'top'",
      description:
        "The side it shows on. It flips to the opposite side if there’s no room.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description:
        "No tooltip for now, while the element’s menu or popover is open, say.",
    },
    {
      name: "children",
      type: "ReactElement",
      default: "—",
      required: true,
      description:
        "One element. Its own handlers, `className` and ref are kept, and whatever a Dropdown or Popover around the Tooltip passes down joins them.",
    },
    {
      name: "ref",
      type: "Ref",
      default: "—",
      description:
        "Set to the element (or the disabled wrapper), alongside the child’s own ref.",
    },
    {
      name: "…rest",
      type: "object",
      default: "—",
      description:
        "Merged onto the child: handlers chained after its own, `className` appended, anything else set; what a Dropdown or Popover around it passes down.",
    },
  ],

  usage: {
    whenToUse: [
      "A button shows only an icon (Close, More actions, Rename) and people who don’t know the icon need its name.",
      "A control has a keyboard shortcut people can learn from its tooltip, like Play’s Space.",
      "A control is off and the reason isn’t on screen, like Play while a draft still has to be posted or discarded.",
      "Text is cut short with an ellipsis and the whole of it should be one hover away (Truncated Text does this for you).",
    ],
    whenNotToUse: [
      {
        text: "What opens holds something to use (choices, a link, a button): a tooltip goes as the pointer leaves and can’t be focused into.",
        instead: "antd-popover",
      },
      {
        text: "The words are what someone needs to fill in a field, or to read before acting.",
        instead: "input-field",
      },
      {
        text: "Someone has to confirm before something that can’t be undone.",
        instead: "dialog",
      },
    ],
    rules: [
      {
        id: "rule/tooltip-name-icon-buttons-too",
        rule: "When a Tooltip names an icon-only button, give the button the same name in `aria-label` as well, instead of relying on the tooltip, because the tooltip layer is hidden from screen readers (`aria-hidden`) and the button would have no name.",
        evidence:
          "Every icon button with a Tooltip repeats its name: NewDatasetWizard.jsx:136 (Close), Transport.jsx:37 (Previous frame), ClipDetail.jsx:162 (Back to playlist), PlaylistPanel.jsx:712 (Export playlist). TooltipLayer.jsx renders `aria-hidden`.",
        dont: '<Tooltip title="Close"><Button icon={<CloseOutlined />} onClick={close} /></Tooltip>',
        do: '<Tooltip title="Close"><Button icon={<CloseOutlined />} aria-label="Close" onClick={close} /></Tooltip>',
      },
      {
        id: "rule/tooltip-not-antd-tooltip",
        rule: "When an element needs a tooltip, import Prism’s Tooltip (`@/components/Tooltip`) instead of antd’s Tooltip component (`Tooltip` from `antd`), because Prism’s shares the page’s one tooltip, which slides between elements rather than one popping up per element, and shows from the keyboard only on keyboard focus. Both are used the same way (`<Tooltip title>` round one element), so only the import tells them apart.",
        evidence:
          "No file in src/app, src/components or src/data imports antd’s Tooltip component; all 76 `<Tooltip` call sites, across 37 files, are Prism’s. Tooltip.jsx and tooltipStore.js comments.",
        dont: "import { Button, Tooltip } from 'antd';",
        do: "import { Tooltip } from '@/components/Tooltip';",
      },
      {
        id: "rule/tooltip-inside-menu",
        rule: "When a button opens a menu or popover, put the Tooltip inside the menu, round the button, instead of round the menu, because the menu passes its handlers and ref down through the Tooltip to the button.",
        evidence:
          "matches.jsx:217, HomePage.jsx:285, CollectionCard.jsx:117, Tree.jsx:63: `<Dropdown><Tooltip><Button /></Tooltip></Dropdown>`. Tooltip.jsx comment: it forwards what a Dropdown or Popover passes.",
        dont: '<Tooltip title="More actions"><Dropdown menu={menu}><Button … /></Dropdown></Tooltip>',
        do: '<Dropdown menu={menu}><Tooltip title="More actions"><Button … /></Tooltip></Dropdown>',
      },
      {
        id: "rule/tooltip-quiet-while-open",
        rule: "When the element’s own popup is open, set `title` to `null` (or `disabled`) instead of leaving the tooltip on, because the open popup says what it is and the tooltip would cover it.",
        evidence:
          "Sidebar.jsx:438, HoldControl.jsx:49, SizeControl.jsx:68, ColorPicker.jsx:147 (`title={open ? null : …}`); SelectionBar.jsx:218 (`disabled={tipsOff}`).",
        dont: '<Tooltip title="Hold the frame"><Button data-open={open} … /></Tooltip>',
        do: "<Tooltip title={open ? null : 'Hold the frame'}><Button data-open={open} … /></Tooltip>",
      },
      {
        id: "rule/tooltip-keyboard-shortcut",
        rule: "When the element has a keyboard shortcut, put it in the tooltip with KeyboardShortcut and on the element with `aria-keyshortcuts`, instead of in brackets in the words, because KeyboardShortcut draws the key as a key, and `aria-keyshortcuts` is what a screen reader gets.",
        evidence:
          "Transport.jsx:37 and :53, PlayerControls.jsx:653, Composer.jsx:173, SelectionBar.jsx:239, AnnotationCard.jsx:285. Exception: CodingPage.jsx:1425 and :1435 (“Delete event (Delete)”, “Done (Enter)”).",
        dont: '<Tooltip title="Done (Enter)"><Button>Done</Button></Tooltip>',
        do: '<Tooltip title={<KeyboardShortcut keys="Enter">Done</KeyboardShortcut>}><Button aria-keyshortcuts="Enter">Done</Button></Tooltip>',
      },
      {
        id: "rule/tooltip-says-what-it-does-now",
        rule: "When pressing the element changes what it does, change `title` with it instead of naming both, because a showing tooltip takes its new words at once.",
        evidence:
          "Transport.jsx:53 (Play / Pause), PlayerControls.jsx:732 (Mute / Unmute), :784 (Full screen / Exit full screen), VoiceNote.jsx:218.",
        dont: '<Tooltip title="Play/Pause"><Button … /></Tooltip>',
        do: "<Tooltip title={playing ? 'Pause' : 'Play'}><Button aria-label={playing ? 'Pause' : 'Play'} … /></Tooltip>",
      },
      {
        id: "rule/tooltip-focusable-anchor",
        rule: "When the element isn’t a control, make it focusable (`tabIndex={0}`, with a role and name) instead of leaving it to hover, because the tooltip shows from the keyboard only on focus.",
        evidence:
          'InputField.jsx:69 gives its ⓘ `tabIndex={0}`, `role="img"` and the tooltip’s words as its name. Exceptions, hover only: CodingPage.jsx:1369 (a guess’s source on a `span`), TruncatedText.jsx:31.',
        dont: "<Tooltip title={hint}><InfoCircleOutlined /></Tooltip>",
        do: '<Tooltip title={hint}><span tabIndex={0} role="img" aria-label={hint}><InfoCircleOutlined /></span></Tooltip>',
      },
    ],
    content: [
      "A name: a verb phrase or noun in sentence case, one to three words, no full stop: “More actions”, “Export playlist”, “Back to playlist”, “Close”. The same words as the button’s `aria-label`.",
      "A toggle: either what pressing does now (“Pause”, “Unmute”), or the state it’s in (“Autoplay is on”, PlaylistPanel.jsx:701) when the button has `aria-pressed`.",
      "A reason it’s off: a sentence saying what to do, no full stop: “Post or discard the annotation to play” (PlayerControls.jsx:716).",
      "A shortcut: the name, then the key in KeyboardShortcut, the key as it’s printed: “Space”, “Esc”, “M”, “,”.",
      "A label wraps past 280px. Keep names to a line; longer text (a comment, a cut-off title) may wrap.",
    ],
    limits: [
      "280px wide, then it wraps (`MAX_WIDTH` in TooltipLayer.jsx).",
      "Measured (Playwright, dark; a row’s More actions button on /matches at 375px wide, the label’s words swapped in): a line holds about 35 to 39 characters, 22px a line. The tooltip covers its button once it’s taller than the room above and below it. At 375×667 a button near the middle (345px down) is covered from 15 lines (14 fit, about 480 characters); one 274px down from 16 lines, one 505px down from 22. At 375×812 the same buttons are covered from 22 to 33 lines.",
    ],
  },

  accessibility: [
    "Adds no element of its own: it clones its one child and adds pointer, focus and blur handlers to it. A child with `disabled` is wrapped in a `span.tooltip-disabled` instead.",
    'The tooltip is a `div` with `role="tooltip"`, but the layer round it is `aria-hidden`, and the element gets no `aria-describedby`, so a screen reader never hears the tooltip. The element’s own name has to carry it. See Defects below.',
    "Keys: focus that shows a ring shows the tooltip straight away; Tab away hides it. Esc puts it away anywhere on the page. Focus never moves into the tooltip.",
    "The disabled wrapper isn’t focusable, so a disabled element’s reason can only be read with a pointer.",
    "The tooltip takes no pointer events, so the pointer can’t move onto it: moving off the element hides it.",
    "Under `prefers-reduced-motion: reduce` it only fades: no scale, no slide between elements, no fade on the words.",
    "From the code. Not checked with a screen reader.",
  ],

  adjustments: [
    {
      what: "Text colour",
      change:
        "`colorTextLightSolid` is `colorText`: `#151515` light, `#eeeeee` dark. Figma’s export gives white (light) and `#101012` (dark).",
      why: "Figma pairs white text with light’s pale background and near-black text with dark’s dark one, so neither reads. Body text reads on both.",
      source: "theme.js:71–73",
    },
    {
      what: "Background and corners",
      change:
        "`colorBgSpotlight` is `colorBgElevated`: `#ffffff` light, `#151516` dark, not Figma’s `#f4f4f4` and `#27272a`. `borderRadius` is `borderRadiusLG`, 8, not Figma’s 6.",
      why: "Tooltips match the other floating surfaces: Figma gave them a background and a smaller radius of their own.",
      source: "theme.js:189–193, 212–214",
    },
    {
      what: "Never in the pointer’s way",
      change: "The tooltip has `pointer-events: none` and `user-select: none`.",
      why: "A tooltip is a label, not content: a drag across a toolbar shouldn’t pick up its text, and it shouldn’t catch the pointer.",
      source: "Tooltip.css:7–9",
    },
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorBgSpotlight",
          kind: "component",
          component: "Tooltip",
          controls: "The tooltip’s surface.",
          from: "`colorBgElevated` (theme.js), falling back to the global `colorBgSpotlight`",
        },
        { name: "colorText", kind: "global", controls: "The words." },
        {
          name: "boxShadowSecondary",
          kind: "global",
          controls: "Its outline and shadow, as every floating surface has.",
        },
      ],
    },
    {
      group: "Type",
      items: [
        {
          name: "fontFamily",
          kind: "global",
          controls:
            "The words’ typeface (the layer sits outside the themed tree).",
        },
        { name: "fontSize", kind: "global", controls: "The words’ size." },
        { name: "lineHeight", kind: "global", controls: "Their line height." },
      ],
    },
    {
      group: "Space and shape",
      items: [
        {
          name: "paddingXXS",
          kind: "global",
          controls: "Top and bottom inset, plus 2px.",
        },
        {
          name: "paddingXS",
          kind: "global",
          controls: "Left and right inset.",
        },
        { name: "borderRadius", kind: "global", controls: "Its corners." },
      ],
    },
  ],

  related: [
    {
      slug: "input-field",
      when: "What one field is for: its `tooltip` prop puts the words behind an ⓘ that’s a Tooltip, and also ties them to the control for screen readers.",
    },
    {
      slug: "dropdown",
      when: "The menu a “More actions” button opens; the Tooltip goes inside it.",
    },
  ],

  sources: [
    "src/components/Tooltip/Tooltip.jsx (props JSDoc, behaviour, the disabled wrapper)",
    "src/components/Tooltip/TooltipLayer.jsx (placement, sizes, tokens, Esc)",
    "src/components/Tooltip/tooltipStore.js (TOOLTIP_DELAY, TOOLTIP_WARM, press and warm behaviour)",
    "src/components/Tooltip/Tooltip.css (motion, reduced motion, the disabled wrapper)",
    "src/components/PrismProvider/PrismProvider.jsx:118 and .storybook/preview.jsx:93 (TooltipLayer mounted once)",
    "src/theme.js:73 and :214 (Tooltip colorTextLightSolid, colorBgSpotlight, borderRadius)",
    "Call sites (sampled from 76): NewDatasetWizard.jsx, HomePage.jsx, CodingPage.jsx, Sidebar.jsx, Transport.jsx, PlayerControls.jsx, PlaylistPanel.jsx, SelectionBar.jsx, ClipDetail.jsx, Composer.jsx, VoiceNote.jsx, InputField.jsx, TruncatedText.jsx, Timeline.jsx, HoldControl.jsx, SizeControl.jsx, ColorPicker.jsx, AnnotationCard.jsx, matches.jsx",
    "Storybook: Prism’s Tooltip story (`prism-data-display-tooltip--playground`). src/stories/Tooltip.stories.jsx (‘Ant Design/Data Display/Tooltip’) is antd’s component.",
  ],
  conflicts: [
    "theme.js:214 sets the Tooltip component’s `borderRadius` to `borderRadiusLG`, but TooltipLayer reads the global `borderRadius` for its corners, so the theme’s tooltip radius doesn’t reach Tooltip. No rule settles which is meant; documented as the code does it.",
    "theme.js:73 makes antd tooltips’ text `colorText` through the Tooltip token `colorTextLightSolid`; TooltipLayer reads `colorText` directly. Same value today.",
  ],
  guessed: [
    "Treating `placement` and the kind of `title` as variant axes: they change where it shows and what it holds; there’s no `variant` prop.",
    "“When not to use” for Input Field and Dialog: judgement from where each is used, not a written rule.",
  ],
  defects: [
    "The tooltip never reaches a screen reader: TooltipLayer is `aria-hidden` and the element gets no `aria-describedby`. Fine where the tooltip repeats `aria-label`, but a disabled reason (Transport.jsx:53), a guess’s source (CodingPage.jsx:1369) and an annotation’s comment (Timeline.jsx:612, not in the marker’s name) are lost. Smallest fix: give the tooltip an id and set `aria-describedby` on the element while it shows, or render the title in a visually hidden span beside it and point `aria-describedby` at it, as Input Field does for its ⓘ (InputField.jsx:73, :100).",
    "A disabled element’s tooltip can’t be reached from the keyboard: the `span.tooltip-disabled` wrapper isn’t focusable. Smallest fix: `tabIndex={0}` on the wrapper when there’s a title.",
    "The pointer can’t move onto the tooltip without it going (`pointer-events: none`), so a long wrapped label can’t be hovered to read (WCAG 1.4.13, Hoverable). Smallest fix: let `.tooltip` take the pointer and release a moment after leaving both the element and the tooltip.",
  ],
};

export default entry;
