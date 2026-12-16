import Default from "../examples/media-card/Default";
import Draggable from "../examples/media-card/Draggable";
import Playing from "../examples/media-card/Playing";

const entry = {
  slug: "media-card",
  name: "Media Card",
  description:
    "Media Card stands for one media item (a video, a clip, a recording) in a list of them, so people can tell it by its picture and title, play or open it with one press, and select, move or act on it.",
  import: "import { MediaCard } from '@/components/MediaCard';",
  source: "src/components/MediaCard/MediaCard.jsx",
  runtime: "client",
  storybook: "prism-data-display-media-card--playground",

  examples: [
    {
      component: Default,
      file: "media-card/Default.jsx",
      title: "Default",
      caption:
        "A clip in a playlist: its checkbox (`onSelectedChange`), its number in the list (`index`), its picture with the duration over the corner, its title, where and when it’s from, and More at the end (`menu`). Pressing anywhere else on it runs `onClick` (in the app, it plays the clip).",
    },
    {
      component: Draggable,
      file: "media-card/Draggable.jsx",
      title: "Draggable",
      caption:
        "`draggable` shows a handle in the number’s place on hover. Drag a row: it fades (`dragging`) and a line shows where it would land (`dropSide`). The drag is the app’s to wire; the same moves sit in More for the keyboard and touch.",
      shows: { axis: "draggable", value: "true" },
    },
    {
      component: Playing,
      file: "media-card/Playing.jsx",
      title: "Playing",
      caption:
        "`playing`: the active fill and the playing mark in the number’s place, `aria-current` on the card, and “Now playing” said with the title.",
      shows: { state: "Playing" },
    },
  ],

  parts: [
    {
      name: "Thumbnail",
      job: "The 16:9 picture with its label over the corner, and the dashed empty box: the same piece in [Collection Card](/docs/collection-card) and [Media Card](/docs/media-card) (src/components/Thumbnail). Each card sizes it and says its label with the name; it isn’t used on its own.",
    },
  ],

  variants: [
    {
      axis: "onClick",
      values: [
        {
          value: "set",
          job: "The title is a button whose hit area covers the card, and a pointer gets a hover fill. Both call sites set it (ClipRow.jsx:118, HomePage.jsx:350).",
        },
        {
          value: "not set",
          job: "The title is plain text and nothing happens on press or hover.",
        },
      ],
    },
    {
      axis: "index",
      values: [
        {
          value: "set",
          job: "Its number in the lead, in `itemIndexColor`: its place in the list. Hidden from screen readers; the list says it. The playlist panel sets it (ClipRow.jsx:107).",
        },
        { value: "not set", job: "No number." },
      ],
    },
    {
      axis: "onSelectedChange",
      values: [
        {
          value: "set",
          job: "A checkbox, named “Select {title}”, so the card can be picked for a bulk action. Shift is passed on, for the app to select a range.",
        },
        { value: "not set", job: "No checkbox." },
      ],
    },
    {
      axis: "draggable",
      values: [
        {
          value: "true",
          job: "A drag handle replaces the number on hover, for a pointer. The app wires the drag events.",
        },
        { value: "false (default)", job: "No handle." },
      ],
    },
    {
      axis: "menu",
      values: [
        {
          value: "set",
          job: "A More button at the end opens the card’s actions (antd menu items) through [Dropdown](/docs/dropdown).",
        },
        {
          value: "not set",
          job: "No More button, and a wider end padding (`paddingSM`, 12px, rather than 6px).",
        },
      ],
    },
    {
      axis: "people",
      values: [
        {
          value: "set",
          job: "Up to three overlapping avatars and a “+N”, after the text: the people tied to the item (in the app, who’s commented).",
        },
        { value: "[] (default)", job: "No avatars." },
      ],
    },
  ],

  states: [
    {
      name: "Default",
      does: "Pressing anywhere on the card runs `onClick` (plays or opens the item). The checkbox, avatars and More keep their own clicks.",
    },
    {
      name: "Hovered",
      does: "With a pointer only, and only with `onClick`: the card takes `itemHoverBg`, at once (no fade), even when it’s the playing card. Draggable, the handle takes the number’s place. `hovered` forces this look. Unlike [Collection Card](/docs/collection-card)’s surface, which fades in around the card over 150ms, this fill is the row’s own and instant: a pointer runs down a list row after row, and a fade would trail behind it.",
    },
    {
      name: "Focus",
      does: "The title’s button draws a 2px `colorPrimary` ring just inside the whole card, from the keyboard only (`:focus-visible`).",
    },
    {
      name: "Playing",
      does: "`aria-current` on the card, the `itemActiveBg` fill, and the playing mark in the number’s place. “Now playing” is said with the title.",
    },
    {
      name: "Selected",
      does: "The checkbox is ticked. The card’s fill doesn’t change.",
    },
    {
      name: "Dragging",
      does: "The card being dragged (`dragging`) fades to half, in place. The card under the pointer shows a 2px `colorPrimary` line on the side it would land (`dropSide`): above or below the row. None where a drop would leave it where it is.",
    },
    {
      name: "No thumbnail",
      does: "Without `thumbnail`, the picture’s box shows its `thumbnailBg` fill; the duration still shows.",
    },
  ],

  props: [
    {
      name: "title",
      type: "string",
      default: "—",
      required: true,
      description:
        "The item’s name: the card’s one action, and the name its checkbox and More are given.",
    },
    {
      name: "thumbnail",
      type: "string",
      default: "—",
      description: "Image URL. Without one, the thumbnail’s fill shows.",
    },
    {
      name: "duration",
      type: "string",
      default: "—",
      description:
        "Its length, e.g. “0:22”, over the picture’s corner. Said as “Duration 0:22”.",
    },
    {
      name: "details",
      type: "ReactNode[]",
      default: "[]",
      description:
        "Lines under the title, each cut to one line: where it’s from, then when (in the app, the match, then the match time).",
    },
    {
      name: "description",
      type: "string[]",
      default: "[]",
      description: "Said to screen readers with the title, not shown.",
    },
    {
      name: "onClick",
      type: "(e: MouseEvent) => void",
      default: "—",
      description:
        "The card’s action (play or open it). Without it, the title is plain text and there’s no hover.",
    },
    {
      name: "index",
      type: "number",
      default: "—",
      description: "Its number in the lead: its place in the list.",
    },
    {
      name: "playing",
      type: "boolean",
      default: "false",
      description:
        "The one playing: the active fill, the playing mark for its number, and “Now playing” said.",
    },
    {
      name: "selected",
      type: "boolean",
      default: "false",
      description: "The checkbox is ticked.",
    },
    {
      name: "onSelectedChange",
      type: "(selected: boolean, shiftKey: boolean) => void",
      default: "—",
      description: "Shows the checkbox. Shift says a range was meant.",
    },
    {
      name: "draggable",
      type: "boolean",
      default: "false",
      description:
        "It can be dragged (the app wires the drag events): a handle shows on hover, in place of the number.",
    },
    {
      name: "dragging",
      type: "boolean",
      default: "false",
      description:
        "It’s the one being dragged: faded, in place, until it lands.",
    },
    {
      name: "dropSide",
      type: "'before' | 'after'",
      default: "—",
      description:
        "Where a dragged card would land if dropped here: a line on that side. Leave it unset where a drop wouldn’t move anything.",
    },
    {
      name: "people",
      type: "{ name: string, avatar?: string }[]",
      default: "[]",
      description:
        "Shown as overlapping avatars, three and a “+N”; hidden on a card under 340px wide inside its padding.",
    },
    {
      name: "peopleLabel",
      type: "string",
      default: "“With {names}”",
      description: "What the avatars mean, e.g. “Comments from Amy, John”.",
    },
    {
      name: "menu",
      type: "MenuProps",
      default: "—",
      description: "Shows the More button and its menu.",
    },
    {
      name: "hovered",
      type: "boolean",
      default: "false",
      description:
        "Shows the hover look without a pointer over it, for previews and docs.",
    },
    {
      name: "as",
      type: "keyof JSX.IntrinsicElements",
      default: "'div'",
      description: "The element it is, e.g. “li” in a list.",
    },
    {
      name: "className",
      type: "string",
      default: "—",
      description: "Added to `media-card`.",
    },
    {
      name: "style",
      type: "CSSProperties",
      default: "—",
      description: "Merged over its own inline styles.",
    },
    {
      name: "…rest",
      type: "HTML attributes",
      default: "—",
      description:
        "Anything else (data-*, aria-*, drag and key handlers) goes on the card itself.",
    },
  ],

  usage: {
    whenToUse: [
      "You’re listing media items that people play in turn, pick several of for a bulk action, or put in order: the app’s playlist panel (src/components/PlaylistPanel) renders each clip as one (ClipRow.jsx:100).",
      "A short list of things with a picture and a line or two, in a narrow column, each opened with one press: Home’s recent playlists in the split layout (HomePage.jsx:343).",
    ],
    whenNotToUse: [
      {
        text: "Each thing is a collection (a playlist, a folder, an album) laid out in a grid, opened as a link and shown with how many things it holds.",
        instead: "collection-card",
      },
      {
        text: "People sort, filter or compare many records by their columns.",
        instead: "data-table",
      },
      {
        text: "The list has nothing in it yet, and people need to know how to add the first item.",
        instead: "empty-state",
      },
      {
        text: "The rows are text, with no picture to tell them apart.",
        instead: "antd List",
      },
    ],
    rules: [
      {
        id: "rule/media-card-duration-is-time",
        rule: "When the badge on the picture isn’t a length of time, leave `duration` out instead of putting other words in it, because the card says it to screen readers as “Duration …”.",
        evidence:
          "MediaCard.jsx:87 builds “Duration {duration}”. ClipRow.jsx:105 passes the clip’s length. HomePage.jsx:348 passes a clip count, heard as “Duration 12 clips”: the exception, listed under Defects.",
        dont: "duration={`${playlist.clips} clips`}",
        do: 'duration="0:22"',
      },
      {
        id: "rule/media-card-list-item",
        rule: 'When cards make a list, render each with `as="li"` inside an `ol` or `ul` instead of the default `div`, because a screen reader then says how many there are and which one it’s on.',
        evidence:
          "Both call sites: ClipRow.jsx:101 (in the playlist panel’s `ol`, PlaylistPanel.jsx:754) and HomePage.jsx:345 (in `ul.home-playlist-list`, HomePage.jsx:341).",
        dont: "<div>{items.map((item) => <MediaCard key={item.id} title={item.title} />)}</div>",
        do: '<ol>{items.map((item) => <MediaCard key={item.id} as="li" title={item.title} />)}</ol>',
      },
      {
        id: "rule/media-card-drag-has-menu",
        rule: "When a card is `draggable`, put the same moves in its `menu` (and on Alt+↑/↓) instead of offering the drag alone, because the handle only works with a pointer; keyboard and touch move items from the More menu.",
        evidence:
          "MediaCard.jsx:98 (“Only for the pointer: keyboard and touch move clips from the More menu”). ClipRow.jsx:23–25 (Move to top, up, down) and ClipRow.jsx:90–96 (Alt+↑/↓).",
        dont: "<MediaCard title={item.title} draggable onDragStart={start} onDrop={drop} />",
        do: "<MediaCard title={item.title} draggable onDragStart={start} onDrop={drop} menu={{ items: moveItems, onClick: move }} />",
      },
      {
        id: "rule/media-card-people-label",
        rule: "When you show `people`, set `peopleLabel` to say what they did instead of leaving the default, because the default only says “With Amy Clarke, John McGinn”, not why they’re there.",
        evidence:
          "ClipRow.jsx:113 (“Comments from …”) and the story’s args (MediaCard.stories.jsx:49).",
        dont: "<MediaCard title={item.title} people={item.commenters} />",
        do: "<MediaCard title={item.title} people={item.commenters} peopleLabel={`Comments from ${names}`} />",
      },
      {
        id: "rule/media-card-one-action",
        rule: "When pressing the card should do something, pass `onClick` instead of wrapping the card in a link or button, because the title’s button already covers the card, and a control inside another can’t be reached properly.",
        evidence:
          "Both call sites pass `onClick`: ClipRow.jsx:118 (play) and HomePage.jsx:350 (open the playlist).",
        dont: '<a href="/playlist"><MediaCard title="Defence review" /></a>',
        do: "<MediaCard title=\"Defence review\" onClick={() => router.push('/playlist')} />",
      },
    ],
    content: [
      "Title: the item’s name as it was given, sentence case, saying what’s in it: “Kick-off receipt”, “Kolisi carry, short-side press”. One with no name yet is “Untitled {kind}” (the story’s “Untitled clip”). One line, cut with an ellipsis.",
      "Details: up to two lines, where it’s from and then when. In the app: the match, “{Home} vs {Away}”, then the match time and half, “39:47 · 1st half” (ClipRow.jsx:106). Each one line.",
      "Duration: minutes and seconds, “0:22”, as `formatTime` (src/components/time.js:9) writes it.",
      "peopleLabel: what the avatars stand for, then the names: “Comments from Amy Clarke, John McGinn”.",
      "`description`: only what’s not already said. The card says “Duration 0:22” and “Now playing” itself.",
    ],
    limits: [
      "The picture is 112px wide (MediaCard.css:130); on a card under 380px wide inside its padding (about 398px with More) it’s 80px, and under 340px (about 358px) the avatars go, so the title keeps its room (MediaCard.css:136–146). The app’s playlist panel narrows it further by the panel’s width: 80px under 420px and 64px under 320px (PlaylistPanel.css:168–182). The lead is a fixed 34px; a two-digit number fits in it (15px). Measured (Playwright, 1440×900, dark, a 440px list of clip cards, as the playlist panel’s): a three-digit number is 23px and runs 5px past the lead into the 12px gap before the picture, still clear of it; four digits (“1,024”, 34px) run 16px past and overlap the picture.",
      "Avatars: three, then “+N” (`Avatar.Group` max 3, MediaCard.jsx:194). Hidden on a card under 340px wide inside its padding; the playlist panel hides them under 420px (PlaylistPanel.css:173).",
      "Measured (Playwright, 1440×900, dark, a clip card with three avatars and “+1”): the title gets 164px at 440px, 124px at 400px and, with the picture 80px from about 398px, 116px at 360px; with the avatars gone from about 358px, 148px at 340px, 108px at 300px and 68px at 260px. So it keeps 12 characters of average English words (about 100px) down to a 300px card. Nothing runs past the card down to 260px. Criterion: at least 12 characters before the “…”.",
    ],
  },

  accessibility: [
    'Rests on a `div` (or the element in `as`) with no role. With `as="li"` it’s a list item.',
    "With `onClick`, the title is a native `button` named by the title. Its description (`aria-describedby`) is the details lines plus hidden ones: “Duration 0:22”, “Now playing”, and any `description`. Enter and Space press it. Without `onClick`, the title is text.",
    'Playing sets `aria-current="true"` on the card.',
    "The checkbox is antd’s `Checkbox`, named “Select {title}”; Space ticks it. Its hit area reaches out to the card’s start edge, 12px above and below. Shift+click is passed to the app as `shiftKey`.",
    "More is an antd `Button` named “More actions for {title}”, with a “More actions” tip. It opens [Dropdown](/docs/dropdown): a dropdown, or a bottom sheet on a phone, named by the title.",
    'The avatars are one `role="img"` named by `peopleLabel` (or “With {names}”).',
    'The picture has `alt=""` (the title names it); the number, duration badge and drag handle are hidden from screen readers. The drag is pointer only: see the rule above.',
    "Tab order: checkbox, title, More.",
    "From the code. Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "itemHoverBg",
          kind: "component",
          component: "Playlist",
          controls: "The card under a pointer, or with `hovered`.",
          from: "`colorFillQuaternary`",
        },
        {
          name: "itemActiveBg",
          kind: "component",
          component: "Playlist",
          controls: "The playing card.",
          from: "`colorFillTertiary`",
        },
        {
          name: "itemIndexColor",
          kind: "component",
          component: "Playlist",
          controls: "The number and the drag handle.",
          from: "Segmented’s `itemColor` in the theme (`colorTextTertiary` without it)",
        },
        {
          name: "itemTitleColor",
          kind: "component",
          component: "Playlist",
          controls: "The title and the playing mark.",
          from: "`colorText`",
        },
        {
          name: "itemDescriptionColor",
          kind: "component",
          component: "Playlist",
          controls: "The details lines.",
          from: "`colorTextSecondary`",
        },
        {
          name: "thumbnailBg",
          kind: "component",
          component: "Playlist",
          controls: "The picture’s box before (or without) an image.",
          from: "`colorFillTertiary`",
        },
        {
          name: "thumbnailOutline",
          kind: "component",
          component: "Playlist",
          controls: "The hairline over the picture’s edge.",
          from: "the floating surfaces’ outline in the theme (`colorBorderSecondary` without it)",
        },
        {
          name: "thumbnailBadgeBg",
          kind: "component",
          component: "Playlist",
          controls: "The duration’s plate.",
          from: "raw `rgba(0, 0, 0, 0.72)`",
        },
        {
          name: "thumbnailBadgeColor",
          kind: "component",
          component: "Playlist",
          controls: "The duration’s text.",
          from: "`colorWhite`",
        },
        {
          name: "colorPrimary",
          kind: "global",
          controls: "The focus ring and the drop line.",
        },
        {
          name: "colorBorder",
          kind: "global",
          controls: "The “+N” avatar’s fill.",
        },
        {
          name: "colorText",
          kind: "global",
          controls: "The “+N” avatar’s text.",
        },
        {
          name: "colorWhite",
          kind: "global",
          controls: "Initials on an avatar with no picture.",
        },
      ],
    },
    {
      group: "Shape",
      items: [
        {
          name: "itemBorderRadius",
          kind: "component",
          component: "Playlist",
          controls: "The card’s corners, and its focus ring’s.",
          from: "`borderRadius`",
        },
        {
          name: "thumbnailBorderRadius",
          kind: "component",
          component: "Playlist",
          controls: "The picture’s corners.",
          from: "`borderRadiusSM`",
        },
        {
          name: "thumbnailBadgeBorderRadius",
          kind: "component",
          component: "Playlist",
          controls: "The duration plate’s corners.",
          from: "`borderRadiusXS`",
        },
        {
          name: "lineWidth",
          kind: "global",
          controls: "The picture’s hairline.",
        },
      ],
    },
    {
      group: "Type",
      items: [
        {
          name: "fontFamily",
          kind: "global",
          controls: "All its text, wherever it’s put.",
        },
        {
          name: "fontSize",
          kind: "global",
          controls:
            "The title, on a line of `lineHeight`, at `fontWeightNormal`.",
        },
        {
          name: "fontWeightNormal",
          kind: "global",
          controls: "The title’s weight.",
        },
        {
          name: "fontSizeSM",
          kind: "global",
          controls:
            "Details, number, duration and initials, on a line of `lineHeightSM`.",
        },
        {
          name: "fontWeightLight",
          kind: "global",
          controls: "Details, number and duration.",
        },
      ],
    },
    {
      group: "Space",
      items: [
        {
          name: "paddingXS",
          kind: "global",
          controls: "The card’s top and bottom padding.",
        },
        {
          name: "marginSM",
          kind: "global",
          controls: "The gap between its parts.",
        },
        {
          name: "paddingSM",
          kind: "global",
          controls:
            "Its start padding, and its end padding when there’s no More.",
        },
        {
          name: "paddingXXS",
          kind: "global",
          controls:
            "How far the duration sits in from the picture’s corner, and its side padding.",
        },
        {
          name: "controlPaddingHorizontal",
          kind: "global",
          controls:
            "With `fontSizeIcon` and `controlHeightSM`: the end padding with More, which puts it under a Select’s arrow above (the playlist panel’s Sort, MediaCard.jsx:129–132).",
        },
        {
          name: "fontSizeIcon",
          kind: "global",
          controls:
            "Half of it in the end padding with More (the Select arrow’s centre).",
        },
        {
          name: "controlHeightSM",
          kind: "global",
          controls:
            "Half of it out of the end padding with More (the small button’s centre).",
        },
      ],
    },
  ],

  related: [
    {
      slug: "collection-card",
      when: "A collection (a playlist, a folder) in a grid: a link, with how many things it holds and who owns it.",
    },
    {
      slug: "dropdown",
      when: "What More opens: the card’s actions, as a dropdown or a bottom sheet.",
    },
    {
      slug: "data-table",
      when: "Many records people sort, filter and compare by column.",
    },
    {
      slug: "empty-state",
      when: "The list has no items yet: what’s missing and how to add the first.",
    },
    { name: "antd List", when: "Rows of text with no picture to play." },
  ],

  sources: [
    "src/components/MediaCard/MediaCard.jsx (props JSDoc, behaviour)",
    "src/components/MediaCard/MediaCard.css (states, layout, focus)",
    "src/components/Thumbnail (the picture and its duration, shared with Collection Card)",
    "src/components/playlistTokens.js and src/theme.js:296 applyCustomComponents (Playlist tokens)",
    "src/stories/MediaCard.stories.jsx (Playground, States, In a list)",
    "src/components/PlaylistPanel/PlaylistPanel.css:168–182 (thumbnail and avatars in a narrow panel); PlaylistPanel.jsx:754 (the list), :797 (its empty state)",
    "Call sites: src/components/PlaylistPanel/ClipRow.jsx:100, src/app/(code)/HomePage.jsx:343",
  ],
  conflicts: [
    "Home’s split layout (HomePage.jsx:343) uses it for playlists, which are collections, with a clip count in `duration`, where [Collection Card](/docs/collection-card) is the collection’s card. No rule settles which a narrow column of collections should use; not chosen. The use is documented, and its spoken text is a defect.",
    "Its tokens live under the `Playlist` component group (playlistTokens.js, theme.js:297), not under the card’s own name.",
  ],
  guessed: [
    "Treating `onClick`, `onSelectedChange`, `draggable`, `menu` and `people` as variant axes: each changes what the card shows and does; the code has no `variant` prop.",
    "Initials avatars take a colour from `avatarColor` in src/components/people.js, which reads one of `orange6`, `green6`, `magenta6`, `blue6`, `purple6`, `cyan6` by the name. Not listed under Tokens: the name is built at run time.",
    "“When not to use” for Data Table, Empty State and antd List: judgement from where each is used (the playlist panel shows an Empty State with no clips, PlaylistPanel.jsx:797), not a written rule.",
  ],
  defects: [
    "Home’s split layout passes a clip count as `duration` (HomePage.jsx:348), so a screen reader hears “Duration 12 clips”. Smallest fix: at Home, put the count in `details` and leave `duration` out; or give the card a badge prop whose spoken words the caller sets.",
    "The card can’t be a link: Home’s split layout opens a playlist from a button (`router.push`, HomePage.jsx:350), so it can’t be opened in a new tab or copied, and it’s announced as a button. Smallest fix: an `href` (with `linkAs`) that renders the title as a link, as [Collection Card](/docs/collection-card) does.",
  ],
};

export default entry;
