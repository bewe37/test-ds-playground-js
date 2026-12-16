import Bottom from "../examples/color-picker/Bottom";
import Default from "../examples/color-picker/Default";
import FewerColours from "../examples/color-picker/FewerColours";

const entry = {
  slug: "color-picker",
  name: "Color Picker",
  description:
    "Color Picker lets someone choose one colour from a fixed set, such as the colour a drawing or a mark is made in, and shows which is chosen.",
  import:
    "import { ColorPicker, presetColors } from '@/components/ColorPicker';",
  source: "src/components/ColorPicker/ColorPicker.jsx",
  runtime: "client",
  storybook: "prism-data-entry-color-picker--playground",
  parts: [
    {
      name: "presetColors",
      job: "The drawing colours, each `{ label, value }`: a strong row from Black to White over a light row of the same hues, 21 in all. Fixed, not themed, since they’re drawn on video.",
    },
  ],

  examples: [
    {
      component: Default,
      file: "color-picker/Default.jsx",
      title: "Default",
      caption:
        "The trigger shows the colour as a dot. Open it and the grid opens above, the chosen colour ringed; each swatch says its name on hover. Picking one closes the grid and puts focus back on the trigger.",
    },
    {
      component: FewerColours,
      file: "color-picker/FewerColours.jsx",
      title: "Fewer colours",
      caption:
        "Your own `colors`, `columns` to a row: ten colours, five to a row. No page does this yet.",
      shows: { axis: "colors and columns", value: "your own" },
    },
    {
      component: Bottom,
      file: "color-picker/Bottom.jsx",
      title: "Bottom",
      caption:
        '`placement="bottom"`: the grid opens below the trigger. No page does this yet; the annotation card opens it above.',
      shows: {
        axis: "placement",
        value: "'bottom' and the rest of antd Popover’s",
      },
    },
  ],

  variants: [
    {
      axis: "placement",
      values: [
        {
          value: "'top' (default)",
          job: "The grid opens above: the app’s one call site, a drawing toolbar at the bottom of a video (AnnotationCard.jsx:298).",
        },
        {
          value: "'bottom' and the rest of antd Popover’s",
          job: "Opens below or to a side, as the story has it. No page uses it.",
        },
      ],
    },
    {
      axis: "colors and columns",
      values: [
        {
          value: "presetColors, 11 (default)",
          job: "The drawing colours in two rows.",
        },
        {
          value: "your own",
          job: "Another fixed set, laid out `columns` to a row. No page uses it.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Closed",
      does: "The trigger shows the chosen colour and a chevron. Hovered or focused from the keyboard, its tooltip names what’s being coloured (`label`).",
    },
    {
      name: "Open",
      does: "The trigger is filled (`colorFillSecondary`) and its tooltip is off. The grid shows, the chosen swatch ringed in the text colour and focused.",
    },
    {
      name: "Swatch hover",
      does: "With a mouse, an unchosen swatch gets a `colorFillSecondary` ring, and its name shows: above it in the top row, below it in the bottom row.",
    },
    {
      name: "Swatch focus",
      does: "A 2px outline in the text colour, 1px out. Its name shows at once.",
    },
    {
      name: "Chosen",
      does: "`onChange` is called, the grid closes and focus goes back to the trigger.",
    },
    {
      name: "Unknown value",
      does: "A `value` that isn’t in `colors`: the trigger shows it, no swatch is ringed, the first swatch is the tab stop, and its name reads the raw value.",
    },
  ],

  props: [
    {
      name: "value",
      type: "string",
      default: "—",
      required: true,
      description:
        "The chosen colour, as in `colors` (matched without regard to case).",
    },
    {
      name: "onChange",
      type: "(color: string) => void",
      default: "—",
      required: true,
      description: "Called with the picked swatch’s `value`.",
    },
    {
      name: "colors",
      type: "{ label: string, value: string }[]",
      default: "presetColors",
      description:
        "The choices. Each `label` is its swatch’s name and tooltip.",
    },
    {
      name: "columns",
      type: "number",
      default: "11",
      description:
        "Swatches per row. The arrow keys move up and down by this many.",
    },
    {
      name: "label",
      type: "string",
      default: "'Colour'",
      description:
        "What’s being coloured: the trigger’s tooltip, the start of its name (“Colour: Yellow”) and the grid’s name.",
    },
    {
      name: "placement",
      type: "PopoverProps['placement']",
      default: "'top'",
      description: "Where the grid opens.",
    },
  ],

  usage: {
    whenToUse: [
      "Someone draws or marks on top of content (an image, a video frame) and picks the colour that reads against it.",
      "A colour is chosen from a short fixed set, where the swatch says more than a name would.",
    ],
    whenNotToUse: [
      {
        text: "Any colour can be typed or dragged to, with hex or RGB values.",
        instead: "antd ColorPicker",
      },
      {
        text: "The choice is between named states, not colours.",
        instead: "antd-select",
      },
      {
        text: "There are only two or three options, all worth seeing at once.",
        instead: "antd-segmented",
      },
    ],
    rules: [
      {
        id: "rule/color-picker-label-what-it-colours",
        rule: "When the picker colours something other than the one drawing, set `label` to what it colours instead of leaving “Colour”, because `label` is its tooltip, the start of its name and the grid’s name.",
        evidence:
          "ColorPicker.jsx:94 (grid `aria-label`), :147 (tooltip), the trigger’s `aria-label`. AnnotationCard.jsx:298 leaves the default, where it’s the drawing’s only colour.",
        dont: "<ColorPicker value={textColor} onChange={setTextColor} />",
        do: '<ColorPicker value={textColor} onChange={setTextColor} label="Text colour" />',
      },
      {
        id: "rule/color-picker-labelled-colours",
        rule: "When passing your own `colors`, give each a plain name instead of its hex, because the name is all a screen reader and the tooltip give for a swatch.",
        evidence:
          "presetColors (ColorPicker.jsx:16) names every colour (“Light blue”); the swatch’s `aria-label` and Tooltip are its `label` (:110).",
        dont: "colors={[{ label: '#4096FF', value: '#4096FF' }]}",
        do: "colors={[{ label: 'Blue', value: '#4096FF' }]}",
      },
      {
        id: "rule/color-picker-opens-away-from-work",
        rule: "When the picker sits at the bottom of what’s being drawn on, leave `placement` as top instead of opening down over it, because the grid would cover the frame.",
        evidence:
          "AnnotationCard.jsx:298 (the card floats at the bottom of the video), ColorPicker.jsx default `placement = 'top'`. The story uses bottom, at the top of its canvas.",
        dont: '<ColorPicker value={color} onChange={setColor} placement="bottom" />',
        do: "<ColorPicker value={color} onChange={setColor} />",
      },
    ],
    content: [
      "Colour names: sentence case, one or two words, a hue and at most one modifier: “Red”, “Light magenta”, “Pale grey”.",
      "`label`: a noun in sentence case, naming what’s coloured: “Colour” by default. Spelled “Colour” in what people read, though the component is ColorPicker.",
    ],
    limits: [
      "21 colours, 11 to a row (presetColors): a 348px grid (28px swatches, 4px apart) plus the popover’s padding.",
      "Measured (Playwright, 375×800, dark, the default picker): 11 columns, the default, just fit. Their grid is 348px (28px swatches, 4px apart), so the popover fills the screen edge to edge and the last column takes 5px of its 16px right padding. 12 columns run 21px off the screen; 10 leave 27px spare.",
    ],
  },

  accessibility: [
    'The trigger is an antd `Button` (a native `button`) named “Colour: Yellow” (`label`, then the chosen colour’s name), with `aria-haspopup="dialog"` and `aria-expanded`. Enter or Space opens it.',
    'The grid is `role="radiogroup"`, named by `label`. Each swatch is a native `button` with `role="radio"`, `aria-checked` and its colour’s name.',
    "Focus goes to the chosen swatch when the grid opens (the first, if none is chosen). Only that one is a tab stop.",
    "Arrow keys move focus: left and right one swatch, wrapping onto the next row; up and down by a row. Home and End go to the first and last. Enter or Space picks. Esc closes without picking. Either way focus goes back to the trigger.",
    "The arrows move focus without choosing, unlike a usual radio group, where they choose as they move. See Defects below.",
    "Each swatch is 28px, its dot 20px, so the targets are 28px with 4px between them.",
    "From the code and the rendered page. Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "colorText",
          kind: "global",
          controls: "The ring round the chosen swatch, and the focus outline.",
        },
        {
          name: "colorBorder",
          kind: "global",
          controls:
            "The 1px edge inside every dot, so black and white show on either mode.",
        },
        {
          name: "colorFillSecondary",
          kind: "global",
          controls:
            "The trigger while it’s open, and the ring on a hovered swatch.",
        },
        {
          name: "colorTextSecondary",
          kind: "global",
          controls: "The trigger’s chevron.",
        },
        {
          name: "colorBgElevated",
          kind: "component",
          component: "Popover",
          controls: "The grid’s surface.",
          from: "`colorBgContainer` in light mode (theme.js)",
        },
      ],
    },
  ],

  related: [
    {
      name: "Annotation Card (src/components/Player/AnnotationCard.jsx)",
      when: "The app’s drawing toolbar it sits in, beside the tools and the size. Product-specific: no docs page.",
    },
    {
      slug: "tooltip",
      when: "Names each swatch; the picker puts it away when the grid closes.",
    },
    {
      name: "antd ColorPicker",
      when: "Any colour, typed or dragged to. Not used in this app.",
    },
  ],

  sources: [
    "src/components/ColorPicker/ColorPicker.jsx (props JSDoc, keys, focus, presetColors)",
    "src/components/ColorPicker/ColorPicker.css (sizes, ring, hover, focus)",
    "src/stories/ColorPicker.stories.jsx (Playground)",
    "src/theme.js:202 (Popover colorBgElevated, light mode)",
    "Call site: AnnotationCard.jsx:298 (the only one)",
  ],
  conflicts: [
    "Only one call site (AnnotationCard.jsx:298), which uses every default, so `colors`, `columns`, `label` and `placement` have no real use yet; their examples say so.",
  ],
  guessed: [
    "“When not to use” pointing at antd ColorPicker, Select and Segmented: judgement, not a written rule.",
    "Rule `rule/color-picker-label-what-it-colours` rests on the prop’s JSDoc and how `label` is used in the code; no call site sets it.",
  ],
  defects: [
    "The swatches are radios, but the arrows only move focus, and the grid’s tab stop doesn’t follow it. A screen reader user expects arrows to choose. Smallest fix: switch the roles to `listbox` and `option` with `aria-selected`, where moving and choosing are separate, or choose on arrow as a radio group does.",
    'The trigger says `aria-haspopup="dialog"`, but the grid opens in antd’s Popover, not a dialog. Smallest fix: `aria-haspopup="true"` or drop it, leaving `aria-expanded`.',
    "Up from the top row or down from the bottom row jumps to the first or last swatch rather than staying put (the index is clamped). Smallest fix: ignore the key when the move leaves the grid.",
  ],
};

export default entry;
