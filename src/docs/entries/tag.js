import Default from "../examples/tag/Default";
import Outlined from "../examples/tag/Outlined";
import Success from "../examples/tag/Success";
import Info from "../examples/tag/Info";
import Warning from "../examples/tag/Warning";
import ErrorTag from "../examples/tag/Error";
import WithIcon from "../examples/tag/WithIcon";
import Updating from "../examples/tag/Updating";
import Closable from "../examples/tag/Closable";

const entry = {
  slug: "tag",
  name: "Tag",
  description:
    "Tag attaches a word or two to something: the state it’s in, which changes (filled), or what it is, which doesn’t (outlined).",
  import: "import { Tag } from '@/components/Tag';",
  source: "src/components/Tag/Tag.jsx",
  runtime: "client",
  storybook: "prism-data-display-tag--playground",

  examples: [
    {
      component: Default,
      file: "tag/Default.jsx",
      title: "Default",
      caption:
        "Filled and neutral: a state that’s over or needs nothing, in the theme’s greys.",
    },
    {
      component: Outlined,
      file: "tag/Outlined.jsx",
      title: "Outlined",
      caption:
        '`variant="outlined"`: what something is, which doesn’t change (a type, a team). Square-cornered, in antd’s greys.',
      shows: { axis: "variant", value: "outlined" },
    },
    {
      component: Success,
      file: "tag/Success.jsx",
      title: "Success",
      caption: '`tone="success"`: done and usable.',
      shows: { axis: "tone", value: "success" },
    },
    {
      component: Info,
      file: "tag/Info.jsx",
      title: "Info",
      caption: '`tone="info"`: something under way, in blue.',
      shows: { axis: "tone", value: "info" },
    },
    {
      component: Warning,
      file: "tag/Warning.jsx",
      title: "Warning",
      caption: '`tone="warning"`: needs attention. No page uses it yet.',
      shows: { axis: "tone", value: "warning" },
    },
    {
      component: ErrorTag,
      file: "tag/Error.jsx",
      title: "Error",
      caption: '`tone="error"`: something failed and may need doing again.',
      shows: { axis: "tone", value: "error" },
    },
    {
      component: WithIcon,
      file: "tag/WithIcon.jsx",
      title: "With icon",
      caption:
        "`icon` goes before the words, in their colour. The words still say the state.",
      shows: { axis: "icon", value: "set" },
    },
    {
      component: Updating,
      file: "tag/Updating.jsx",
      title: "Updating",
      caption:
        "The words change as the thing does: its figures are tabular, so the count keeps the pill one width, and a new tone repaints it.",
      shows: { state: "Updating" },
    },
    {
      component: Closable,
      file: "tag/Closable.jsx",
      title: "Closable",
      caption:
        "antd’s `closable` passes through: an × after the words removes the tag (`onClose`).",
      shows: { state: "Closable" },
    },
  ],

  variants: [
    {
      axis: "variant",
      values: [
        {
          value: "filled (default)",
          job: "The state something is in, which changes: a pill in its tone, words a touch heavier than the text around them. Every `tone` call site (HomePage.jsx:168, HomePage.jsx:244, files.jsx:312).",
        },
        {
          value: "outlined",
          job: "What something is, which doesn’t change: a team, a type, one of a set. antd’s outlined tag, square-cornered, in the theme’s greys (matches.jsx:155, datasets.jsx:60, CodeSetEditor.jsx:405).",
        },
      ],
    },
    {
      axis: "tone",
      values: [
        {
          value: "neutral (default)",
          job: "Filled: a state that’s over or needs nothing (Not started, Expired), in the theme’s greys. Outlined: antd’s own greys, as every outlined call site uses it.",
        },
        {
          value: "info",
          job: "Something under way: Coding, Exporting · 45%. A blue, from `colorInfoText`.",
        },
        { value: "success", job: "Done and usable: Coded, Ready." },
        {
          value: "error",
          job: "Something failed and may need doing again: 2 failed.",
        },
        {
          value: "warning",
          job: "Needs attention. Only in the story so far; no page uses it.",
        },
      ],
    },
    {
      axis: "icon",
      values: [
        { value: "not set", job: "Just the words. Every call site." },
        {
          value: "set",
          job: "An icon before the words, in their colour (the story’s `LoadingOutlined` on Exporting). No page uses it yet.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Default",
      does: "Read only: it can’t be clicked or focused, and has no hover of its own.",
    },
    {
      name: "Updating",
      does: "A filled tag’s words change as the thing does (Exporting · 45% to Ready). Its figures are tabular, so a count going up keeps the pill one width; a new tone repaints it.",
    },
    {
      name: "Closable",
      does: "With antd’s `closable`, an × after the words removes it (`onClose`). It passes through to antd’s Tag; no page or story uses it.",
    },
  ],

  props: [
    {
      name: "variant",
      type: "'filled' | 'outlined'",
      default: "'filled'",
      description:
        "Filled for a state, outlined for what something is. Passed on to antd’s Tag as its own `variant`.",
    },
    {
      name: "tone",
      type: "'success' | 'info' | 'warning' | 'error' | 'neutral'",
      default: "'neutral'",
      description:
        "A state’s tone. Pick it from a map of states, not per call. On an outlined tag, it colours the words and the line.",
    },
    {
      name: "children",
      type: "ReactNode",
      default: "—",
      required: true,
      description: "The state or the label, in a word or two.",
    },
    {
      name: "icon",
      type: "ReactNode",
      default: "—",
      description: "An icon before the words, in their colour.",
    },
    {
      name: "className",
      type: "string",
      default: "—",
      description: "Added after `tag`.",
    },
    {
      name: "style",
      type: "CSSProperties",
      default: "—",
      description:
        "Merged after the tone’s colours, so it can override them; don’t. A `flexShrink: 0` in a row that cuts (matches.jsx:155) is its use.",
    },
    {
      name: "…rest",
      type: "TagProps",
      default: "—",
      description:
        "Passed to antd’s `Tag`: `closable`, `onClose`, `bordered` and the rest.",
    },
  ],

  usage: {
    whenToUse: [
      "A list or table shows things that move through states, like exports (Exporting, Ready, Expired) or matches being coded: filled.",
      "A thing’s heading names it, and its state belongs next to its name: filled.",
      "A row or a card’s head shows what a thing is at a glance: its teams, its type, the details it has: outlined.",
      "A state changes while it’s on screen and how far it’s got matters (Exporting · 45%): filled, with the count in its words.",
    ],
    whenNotToUse: [
      {
        text: "Something just happened and needs saying once (an export finished, a delete worked).",
        instead: "antd message",
      },
      {
        text: "How far a long job has got is the point of the screen, not a word beside it.",
        instead: "antd Progress",
      },
      {
        text: "You need a dot or a count on something else, like a bell’s unread count.",
        instead: "antd-badge",
      },
      {
        text: "People pick from a set of options by clicking them.",
        instead: "antd-segmented",
      },
    ],
    rules: [
      {
        id: "rule/tag-filled-for-states",
        rule: "When the words name a state that changes, use the filled variant; when they name what something is, use outlined, instead of one look for both, because a tinted pill reads as a state that can change and a label shouldn’t.",
        evidence:
          "Tag.jsx:23–27 (filled “its state”, outlined “what it is”). States are filled: HomePage.jsx:168, HomePage.jsx:244, files.jsx:312. Kinds are outlined: matches.jsx:155 (teams), datasets.jsx:60 (type), CodeSetEditor.jsx:405 (a detail’s type), TagTypesStep.jsx:107, MatchPropertiesStep.jsx:280.",
        dont: '<Tag tone="info">{dataset.type}</Tag>',
        do: '<Tag variant="outlined">{dataset.type}</Tag>',
      },
      {
        id: "rule/tag-words-carry-state",
        rule: "When you show a state, write it in the tag’s words instead of relying on its tone or an icon, because the colour only backs the words up and isn’t seen by everyone.",
        evidence:
          "PrismTag.stories.jsx:5–6 (“the words say the state, the colour only backs them up”). Every call site passes words: files.jsx:312, HomePage.jsx:168, HomePage.jsx:244. WCAG 1.4.1 (Use of colour).",
        dont: '<Tag tone="success" icon={<CheckOutlined />} />',
        do: '<Tag tone="success">Ready</Tag>',
      },
      {
        id: "rule/tag-tone-map",
        rule: "When a kind of thing has states, map each state to its words and tone in one place instead of choosing a tone at each call, because the same state then reads the same on every page.",
        evidence:
          "files.jsx:252 (`tones`) with files.jsx:255 (`statusText`); codingProgress.js:29 (`codingStatus`), used by both HomePage.jsx:168 and HomePage.jsx:244.",
        dont: '<Tag tone={x.progress < 100 ? "warning" : "success"}>{label}</Tag>',
        do: "<Tag tone={tones[statusOf(x)]}>{statusText(x)}</Tag>",
      },
      {
        id: "rule/tag-neutral-when-over",
        rule: "When a state is over or needs nothing from anyone, use `neutral` instead of `error` or `warning`, because a coloured tone asks for attention the thing doesn’t need.",
        evidence:
          "Tag.jsx:25 (“Neutral for a state that’s over or needs nothing (Expired, Draft)”). files.jsx:252 (`expired: 'neutral'`), codingProgress.js:30 (Not started: neutral).",
        dont: '<Tag tone="error">Expired</Tag>',
        do: '<Tag tone="neutral">Expired</Tag>',
      },
      {
        id: "rule/tag-labels-untoned",
        rule: "When a tag is a label, leave it neutral instead of giving each kind its own tone, because a colour on a label reads as a state, and the label’s words already say which kind it is.",
        evidence:
          "No outlined call site passes `tone`: matches.jsx:155, datasets.jsx:60, CodeSetEditor.jsx:405, TagTypesStep.jsx:107, MatchPropertiesStep.jsx:280.",
        dont: '<Tag variant="outlined" tone="success">{team}</Tag>',
        do: '<Tag variant="outlined">{team}</Tag>',
      },
      {
        id: "rule/tag-progress-in-words",
        rule: "When a state has a count or progress, put it in the words after a middle dot instead of beside the tag in another element, because the tag’s tabular figures keep it one width as the number changes.",
        evidence:
          "files.jsx:257 (“Exporting · {n}%”); Tag.css:11–12 (tabular figures keep “the pill one width”); the story’s “Exporting · 45%” (PrismTag.stories.jsx:23).",
        dont: '<><Tag tone="info">Exporting</Tag> <span>{progress}%</span></>',
        do: '<Tag tone="info">{`Exporting · ${progress}%`}</Tag>',
      },
      {
        id: "rule/tag-row-gap",
        rule: "When several tags sit in a row, put them in a flex row with a 4px gap instead of relying on the tag’s margin, because a tag has none of its own and they’d touch.",
        evidence:
          "matches.jsx:153 (`<Flex gap={4}>`); wizard.css:194–203 (`.wizard-chips`, gap 4px). Measured: an outlined tag’s `margin-inline-end` is 0px (Chromium, /datasets).",
        dont: '{teams.map((t) => <Tag key={t} variant="outlined">{t}</Tag>)}',
        do: '<Flex gap={4}>{teams.map((t) => <Tag key={t} variant="outlined">{t}</Tag>)}</Flex>',
      },
      {
        id: "rule/tag-table-column",
        rule: "When a list table has a Status column, give it a fixed width, hide it under md, and put the state’s words first in the name’s CellMeta, instead of letting it wrap on a phone, because narrow tables keep only the name and the More menu.",
        evidence:
          "HomePage.jsx:240–244 with HomePage.jsx:235; files.jsx:306–312 with files.jsx:301. See [Data Table](/docs/data-table).",
        dont: "{ title: 'Status', key: 'status', render: (_, x) => <Tag … /> }",
        do: "{ title: 'Status', key: 'status', width: 160, responsive: ['md'], render: (_, x) => <Tag … /> }",
      },
    ],
    content: [
      "State: one or two words, sentence case, no full stop: “Ready”, “Coding”, “Not started”, “Expired”. Say the state, not an instruction: “Expired”, not “Export again”.",
      "A count: the number first, then what it counts: “2 failed”.",
      "Progress: the state, a middle dot with spaces, the percentage: “Exporting · 45%”.",
      "Label: the thing’s own name as it’s written elsewhere (“Springboks”, “Option”); what goes with it after a middle dot: “Option · 4 options”, “Tag · Any number” (CodeSetEditor.jsx:405).",
    ],
    limits: [
      "Filled contrast, words on pill, measured before this rewrite in Chromium on a row of the five tones: dark 5.06:1 (error) to 7.07:1 (success), neutral 5.45:1; light 5.06:1 (warning) to 9.52:1 (error), neutral 8.45:1. Neutral’s fill is translucent; re-measure on any other surface.",
      "Outlined contrast, measured (Playwright and axe, 1440×900; a row of the five tones, 12px words): every tone’s words pass 4.5:1. Dark, on the tag’s #151516: success 9.25:1, info 6.93:1, warning 9.06:1, error 5.63:1. Light, on #fafafa: success 6.06:1, info 9.12:1, warning 5.26:1, error 11.2:1. The 45% line against the stage’s surface (#101012 dark, #fafafa light) is under 3:1 in every tone: dark 2.27 (success), 1.71 (info), 2.18 (warning), 1.48 (error); light 1.41, 1.76, 1.29, 2.18. Neutral’s grey line is 1.45:1 dark, 1.35:1 light. WCAG 1.4.11 doesn’t require the line, as the words carry it.",
      "Measured (Playwright, 1440×900, dark; a filled tag’s words swapped in the Status columns on / and /files, HomePage.jsx:242, files.jsx:308): the 140px column leaves 107px for the tag, padding included. “Needs attention” (15 characters, a 107px tag) is the longest that fits; “Exporting · 45%” (109px) is 2px over. The 160px column leaves 127px, about 19 characters: “Waiting for review” (119px) and “Exporting · 100%” (116px) fit. Neither variant wraps (`white-space: nowrap`), so longer words overflow the cell.",
    ],
  },

  accessibility: [
    "Rests on antd’s `Tag`: a `span` with no role, read inline with what’s around it. It isn’t focusable and does nothing on click.",
    "The state or label is in its words; the tone is a second cue, never the only one. `data-variant` and `data-tone` aren’t exposed to assistive tech.",
    "A filled tag’s words changing (Exporting · 45% to Ready) aren’t announced: the tag isn’t a live region. A page that needs the change heard says it elsewhere (the Files page’s toast).",
    "Inside a button (a card head’s chips, CodeSetEditor.jsx:405), its words become part of the button’s name.",
    'An antd icon in `icon` carries its own `role="img"` and name (“loading”), read before the words. With `closable`, antd’s × is its own close control.',
    "From the code. Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorSuccess",
          kind: "global",
          controls:
            "Success’s base: a filled tag’s tint, and the words, darkened on light and lightened on dark.",
        },
        {
          name: "colorInfoText",
          kind: "global",
          controls:
            "Info’s base (the blue for something under way; the theme’s own info colour is its black and white).",
        },
        { name: "colorWarning", kind: "global", controls: "Warning’s base." },
        { name: "colorError", kind: "global", controls: "Error’s base." },
        {
          name: "colorBgContainer",
          kind: "global",
          controls:
            "What a tone is mixed into (filled: 12% of the base on light, 18% on dark; outlined line: 45%), and how the tag tells dark from light.",
        },
        {
          name: "colorFillSecondary",
          kind: "global",
          controls: "A neutral filled tag’s fill.",
        },
        {
          name: "colorTextSecondary",
          kind: "global",
          controls: "A neutral filled tag’s words.",
        },
        {
          name: "colorBorder",
          kind: "global",
          controls: "A neutral outlined tag’s line (antd’s own).",
        },
      ],
    },
    {
      group: "Type",
      items: [
        {
          name: "fontSizeSM",
          kind: "global",
          controls: "The words (12), on a 20px line (antd’s `tagFontSize`).",
        },
      ],
    },
  ],

  related: [
    {
      slug: "data-table",
      when: "The list tables its Status and label columns sit in.",
    },
    {
      slug: "antd-badge",
      when: "A dot or a count on something else, like an icon.",
    },
  ],

  sources: [
    "src/components/Tag/Tag.jsx (variants, tones, colour mixing, props JSDoc)",
    "src/components/Tag/Tag.css (pill, weight, tabular figures, outlined tone)",
    "src/stories/PrismTag.stories.jsx (Playground, All tones, With icon, Outlined)",
    "src/data/codingProgress.js (codingStatus), src/data/files.jsx (tones, statusText)",
    "Filled call sites: HomePage.jsx:168, HomePage.jsx:244, files.jsx:312",
    "Outlined call sites: matches.jsx:155, datasets.jsx:60, CodeSetEditor.jsx:405, TagTypesStep.jsx:107, MatchPropertiesStep.jsx:280; wizard.css:194 (.wizard-chips)",
    "Measured in Chromium: outlined tag’s margin, size and colours on /datasets; filled contrast on a row of the five tones",
  ],
  conflicts: [],
  guessed: [
    "“When not to use” for antd message, Progress, Badge and Segmented: judgement from the Files page (a toast for a finished export) and the app’s pickers, not a written rule.",
    "rule/tag-labels-untoned: inferred from no outlined call site passing a tone; the code allows one.",
  ],
  defects: [
    "It tells dark from light by parsing `colorBgContainer` as a six-digit hex (Tag.jsx:13–18); a theme that gives it as `rgb()`, a name or three digits is read as light, and dark words land on a dark tint. Smallest fix: read the mode from the theme (`theme.useToken().theme.id` or the app’s mode) rather than the colour.",
  ],
};

export default entry;
