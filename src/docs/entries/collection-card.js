import Default from "../examples/collection-card/Default";
import Empty from "../examples/collection-card/Empty";
import WithoutMenu from "../examples/collection-card/WithoutMenu";

const entry = {
  slug: "collection-card",
  name: "Collection Card",
  description:
    "Collection Card stands for one collection (a playlist, a folder, an album) in a grid of them, so people can tell it by its first item’s picture, its name and how many things it holds, open it, and reach what they can do with it.",
  import: "import { CollectionCard } from '@/components/CollectionCard';",
  source: "src/components/CollectionCard/CollectionCard.jsx",
  runtime: "client",
  storybook: "prism-data-display-collection-card--playground",

  examples: [
    {
      component: Default,
      file: "collection-card/Default.jsx",
      title: "Default",
      caption:
        "One playlist: its first clip’s picture with the count over it, its name, who owns it and when it last changed, and More at the end of the name’s row, which opens the collection’s actions. The whole card is the link; point at it and a surface comes up around it while its picture dims.",
    },
    {
      component: WithoutMenu,
      file: "collection-card/WithoutMenu.jsx",
      title: "Without menu",
      caption:
        "No `menu`: no More button, just the link. For a block that only opens collections, as Home’s recent playlists.",
      shows: { axis: "menu", value: "not set" },
    },
    {
      component: Empty,
      file: "collection-card/Empty.jsx",
      title: "Empty",
      caption:
        "With nothing in it yet (`count` 0): a dashed box saying so, its words built from `noun` (“No clips yet”), and no count. It still opens. `emptyIcon` and `emptyLabel` change the icon and words.",
      shows: { state: "Empty" },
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
      axis: "count",
      values: [
        {
          value: "1 or more",
          job: "The first item’s picture, the count in `noun` over its corner (“12 clips”), dimmed on hover or focus.",
        },
        {
          value: "0",
          job: "The empty card: a dashed box with `emptyIcon` and `emptyLabel` (“No clips yet”), with no count.",
        },
      ],
    },
    {
      axis: "noun",
      values: [
        {
          value: "{ one: 'item', other: 'items' } (default)",
          job: "“1 item”, “12 items”, “No items yet”. No call site leaves it.",
        },
        {
          value: "{ one, other } of your own",
          job: "Names what the collection holds. Home passes `{ one: 'clip', other: 'clips' }` (HomePage.jsx:316, :328).",
        },
      ],
    },
    {
      axis: "menu",
      values: [
        {
          value: "set",
          job: "A More button at the end of the name’s row, always shown, opens the collection’s actions. The Playlists thumbnail view sets it (PlaylistsGrid.jsx:59).",
        },
        {
          value: "not set",
          job: "No More: just the link. Home’s recent playlists (HomePage.jsx:322).",
        },
      ],
    },
    {
      axis: "linkAs",
      values: [
        {
          value: "'a' (default)",
          job: "A plain link: the browser loads the collection’s page.",
        },
        {
          value: "Link",
          job: "Next’s `Link`: the app opens the collection without reloading. Both call sites pass it (HomePage.jsx:326, PlaylistsGrid.jsx:54).",
        },
      ],
    },
  ],

  states: [
    {
      name: "Default",
      does: "The whole card is the link to the collection. More (if there is one) shows at the end of the name’s row.",
    },
    {
      name: "Hovered or focused",
      does: "A `colorFillTertiary` surface comes up around the whole card, 8px (`paddingXS`) past its edges so nothing moves, its corners `borderRadiusLG` (8px). The picture dims under `cardMaskBg`. Both fade in over 150ms: in a grid the pointer rests on one card at a time, so a short fade reads as the card lifting. [Media Card](/docs/media-card)’s row fill is instant instead, because a pointer runs down a list. Hover is for a pointer only; focus anywhere in the card does the same. `hovered` forces this look.",
    },
    {
      name: "Focus",
      does: "The link draws a 2px `colorPrimary` ring around the hover surface, from the keyboard only (`:focus-visible`).",
    },
    {
      name: "Empty",
      does: "`count` is 0: a dashed box with `emptyIcon` over `emptyLabel` (“No clips yet”, hidden from screen readers). No dimming; the link says “, no clips” instead. The link still opens it.",
    },
  ],

  props: [
    {
      name: "name",
      type: "string",
      default: "—",
      required: true,
      description:
        "The collection’s name: the link’s words, and what More’s menu is named for.",
    },
    {
      name: "href",
      type: "string",
      default: "—",
      required: true,
      description: "Where the card goes: the collection.",
    },
    {
      name: "count",
      type: "number",
      default: "—",
      required: true,
      description:
        "How many things it holds. 0 makes it the empty card. Written over the picture and said with the name, in `noun`.",
    },
    {
      name: "noun",
      type: "{ one: string, other: string }",
      default: "{ one: 'item', other: 'items' }",
      description:
        "What it holds, singular and plural, for the count (“1 clip”, “12 clips”) and the empty card’s default words.",
    },
    {
      name: "emptyLabel",
      type: "ReactNode",
      default: "“No {noun.other} yet”",
      description:
        "The empty card’s words. Shown only; the link already says it’s empty.",
    },
    {
      name: "emptyIcon",
      type: "ReactNode",
      default: "PlaySquareOutlined",
      description:
        "The empty card’s icon, above its words. The default is drawn at 20px; size your own.",
    },
    {
      name: "thumbnail",
      type: "string",
      default: "—",
      description: "Image URL: its first item’s picture.",
    },
    {
      name: "meta",
      type: "ReactNode",
      default: "—",
      description: "The line under the name, e.g. “You · Oct 22”.",
    },
    {
      name: "menu",
      type: "MenuProps",
      default: "—",
      description: "Shows the More button and its menu.",
    },
    {
      name: "linkAs",
      type: "ElementType",
      default: "'a'",
      description: "What renders the link, e.g. Next’s `Link`.",
    },
    {
      name: "hovered",
      type: "boolean",
      default: "false",
      description:
        "Shows the hover look without a pointer over it, for previews and docs.",
    },
    {
      name: "className",
      type: "string",
      default: "—",
      description: "Added to `collection-card`.",
    },
    {
      name: "style",
      type: "CSSProperties",
      default: "—",
      description: "Merged over its own inline styles.",
    },
  ],

  usage: {
    whenToUse: [
      "You’re showing collections people open (playlists, folders, albums) as a grid of pictures, as the app’s Playlists thumbnail view does, grouped by the month each was last edited (PlaylistsGrid.jsx:50).",
      "An overview block of a few recent collections has the room for pictures in a row: Home’s focus and spotlight layouts (HomePage.jsx:322, :388).",
    ],
    whenNotToUse: [
      {
        text: "The collections sit in a narrow column, one under another, as in Home’s split layout (HomePage.jsx:388).",
        instead: "media-card",
      },
      {
        text: "People sort, filter or compare collections by owner, count or date, as in the Playlists table view.",
        instead: "data-table",
      },
      {
        text: "You’re showing the items inside one collection, such as a playlist’s clips.",
        instead: "media-card",
      },
      {
        text: "There are no collections at all yet.",
        instead: "empty-state",
      },
    ],
    rules: [
      {
        id: "rule/collection-card-next-link",
        rule: "When the card is in the app, pass `linkAs={Link}` instead of leaving the default `<a>`, because Next’s `Link` opens the collection without reloading the page.",
        evidence: "Both call sites: HomePage.jsx:326 and PlaylistsGrid.jsx:54.",
        dont: '<CollectionCard name="Defence review" href="/playlist" count={12} noun={CLIPS} />',
        do: '<CollectionCard name="Defence review" href="/playlist" linkAs={Link} count={12} noun={CLIPS} />',
      },
      {
        id: "rule/collection-card-meta",
        rule: "When you fill the line under the name, give the owner and a short date (“You · Oct 14”) instead of a sentence, because the line is cut to one line and the month heading above already gives the year. For playlists, `playlistMeta(playlist)` builds it.",
        evidence:
          "Both call sites pass `playlistMeta`: HomePage.jsx:330 and PlaylistsGrid.jsx:58. playlists.jsx:72 builds it; playlists.jsx:94–95 says why the year is left out.",
        dont: 'meta="Last edited by Amy Clarke on October 13, 2026"',
        do: "meta={playlistMeta(playlist)}",
      },
      {
        id: "rule/collection-card-grid",
        rule: "When you lay cards out, put them in a grid of columns at least 200px wide (240px on the Playlists page) instead of giving each card a width, because the card fills its column and keeps its picture 16:9.",
        evidence:
          "PlaylistsGrid.jsx:45 (`minmax(min(240px, 100%), 1fr)`); home.css:204 (four columns) and home.css:288 (`minmax(200px, 1fr)` with less room).",
        dont: "<CollectionCard style={{ width: 180 }} name={playlist.name} href={href} count={playlist.clips} noun={CLIPS} />",
        do: "<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))' }}>",
      },
      {
        id: "rule/collection-card-menu-owner",
        rule: "When the collection was shared with the person, give `menu` only what they may do with it (Open and Duplicate, for a playlist) instead of every action, because they can’t share or delete someone else’s.",
        evidence:
          "`playlistMenuItems` (playlists.jsx:100), used by the thumbnail view (PlaylistsGrid.jsx:59) and the table’s row menu (playlists.jsx:170).",
        dont: "menu={{ items: [open, share, duplicate, remove], onClick }}",
        do: "menu={{ items: playlistMenuItems(playlist), onClick }}",
      },
      {
        id: "rule/collection-card-count",
        rule: "When you pass how many things it holds, pass the number in `count` (0 when there are none) and name them in `noun`, instead of words in `count` or the default “items”, because the card writes “1 clip” or “12 clips” itself, says it with the name, and turns 0 into the empty card.",
        evidence:
          "CollectionCard.jsx:59–60 (`count === 0`, then `${count} ${noun}`) and :106 (said with the name). Both call sites pass `count={playlist.clips} noun={CLIPS}` (HomePage.jsx:327–328, PlaylistsGrid.jsx:55–56).",
        dont: "clips={12}",
        do: "count={12} noun={{ one: 'clip', other: 'clips' }}",
      },
    ],
    content: [
      "Name: the collection’s name as it was given: “Defence review”, “Opposition scouting: Ireland”. A new playlist is “New Playlist” (playlists.jsx:21). One line, cut with an ellipsis.",
      "Meta: “{owner} · {Mon D}”: “You” for your own, the full name of whoever shared it otherwise. “You · Oct 14”, “Amy Clarke · Oct 13”. One line.",
      "`noun`: lower case, singular then plural, a plain noun for one thing it holds: `{ one: 'clip', other: 'clips' }`. The card builds “12 clips”, “No clips yet” and “, no clips” from it.",
      "`emptyLabel`: leave it for “No {noun.other} yet”; set it only for words that say more. A short phrase, no full stop.",
      "Menu: one verb each, in this order: Open, Share, Duplicate, then Delete (danger) after a divider (playlists.jsx:100–108).",
    ],
    limits: [
      "Columns at least 200px wide (240px in the Playlists thumbnail view); no call site goes narrower. The picture keeps 16:9 at any width (Thumbnail.css:6).",
      "Measured (Playwright, 1440×900, dark, the Playlists thumbnail view, 268px cards): with More beside it the name gets 244px, the card less 24px. 36 characters of average English words show before the “…”; in capitals, 29. At the narrowest 240px column the name gets 216px.",
    ],
  },

  accessibility: [
    "Rests on a `div` with no role. The name is a link (`a`, or `linkAs`) whose hit area covers the card.",
    "The link’s name is the collection’s name and its count, “Defence review, 12 clips” (or “…, no clips”), from text hidden in the link (CollectionCard.jsx:106): the count on the picture is hidden from screen readers.",
    'The picture has `alt=""`; the empty card’s icon and words are hidden from screen readers (`aria-hidden`), so an empty card is read once, by its link. The meta line sits outside the link and is read after it.',
    "More is an antd `Button` named “More actions for {name}”, with a “More actions” tip. It opens [Dropdown](/docs/dropdown): a dropdown, or a bottom sheet on a phone. It always shows, at the end of the name’s row.",
    "Tab order: the link, then More. Enter follows the link.",
    "From the code. Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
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
          name: "cardMaskBg",
          kind: "component",
          component: "Playlist",
          controls: "The dimming over the picture on hover or focus.",
          from: "`colorBgMask`",
        },
        {
          name: "thumbnailBadgeBg",
          kind: "component",
          component: "Playlist",
          controls: "The count’s plate.",
          from: "raw `rgba(0, 0, 0, 0.72)`",
        },
        {
          name: "thumbnailBadgeColor",
          kind: "component",
          component: "Playlist",
          controls: "The count.",
          from: "`colorWhite`",
        },
        {
          name: "itemTitleColor",
          kind: "component",
          component: "Playlist",
          controls: "The name.",
          from: "`colorText`",
        },
        {
          name: "itemDescriptionColor",
          kind: "component",
          component: "Playlist",
          controls:
            "The meta line, More’s icon, and the empty card’s words and icon.",
          from: "`colorTextSecondary`",
        },
        {
          name: "colorFillTertiary",
          kind: "global",
          controls: "The surface around the card on hover or focus.",
        },
        {
          name: "colorFillQuaternary",
          kind: "global",
          controls: "The empty card’s box.",
        },
        {
          name: "colorBorder",
          kind: "global",
          controls: "The empty card’s dashed edge.",
        },
        { name: "colorPrimary", kind: "global", controls: "The focus ring." },
      ],
    },
    {
      group: "Shape",
      items: [
        {
          name: "thumbnailBorderRadius",
          kind: "component",
          component: "Playlist",
          controls: "The picture’s corners, the same as a Media Card’s.",
          from: "`borderRadiusSM`",
        },
        {
          name: "borderRadiusLG",
          kind: "global",
          controls: "The hover surface’s corners, and the focus ring’s.",
        },
        {
          name: "thumbnailBadgeBorderRadius",
          kind: "component",
          component: "Playlist",
          controls: "The count plate’s corners.",
          from: "`borderRadiusXS`",
        },
        {
          name: "lineWidth",
          kind: "global",
          controls: "The picture’s hairline, and the empty card’s dashed edge.",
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
          controls: "The name, on a line of `lineHeight`.",
        },
        {
          name: "fontWeightNormal",
          kind: "global",
          controls: "The name and the count.",
        },
        {
          name: "fontSizeSM",
          kind: "global",
          controls:
            "The count, the meta line and the empty card’s words, on a line of `lineHeightSM`.",
        },
        {
          name: "fontWeightLight",
          kind: "global",
          controls: "The meta line.",
        },
      ],
    },
    {
      group: "Space",
      items: [
        {
          name: "marginXS",
          kind: "global",
          controls: "The gap between the picture and the name.",
        },
        {
          name: "paddingXS",
          kind: "global",
          controls:
            "How far the count sits in from the picture’s corner, and how far the hover surface reaches past the card.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "media-card",
      when: "One media item (a clip, a video) in a list, or a collection as a row in a narrow column: picture beside the name.",
    },
    {
      slug: "data-table",
      when: "The same collections as rows to sort, filter and compare, as the Playlists table view.",
    },
    {
      slug: "dropdown",
      when: "What More opens: the collection’s actions, as a dropdown or a bottom sheet.",
    },
    {
      slug: "empty-state",
      when: "No collections at all: what’s missing and how to make the first.",
    },
    {
      name: "antd Card",
      when: "A surface that isn’t one collection in a grid.",
    },
  ],

  sources: [
    "src/components/CollectionCard/CollectionCard.jsx (props JSDoc, behaviour)",
    "src/components/CollectionCard/CollectionCard.css (states, layout, focus, touch)",
    "src/components/Thumbnail (the picture, its count and the empty box, shared with Media Card)",
    "src/components/playlistTokens.js and src/theme.js applyCustomComponents (Playlist tokens)",
    "src/stories/CollectionCard.stories.jsx (Playground, States)",
    "src/data/playlists.jsx (playlistMeta, playlistMenuItems, byMonth, the fixtures)",
    "Call sites: src/data/PlaylistsGrid.jsx:50, src/app/(code)/HomePage.jsx:322; src/app/(code)/home.css:202–205, :287–289 (Home’s grid)",
    "Measured in the running app: /playlists, Thumbnails view (each card’s count and link text)",
  ],
  conflicts: [
    "Its tokens live under the `Playlist` component group (playlistTokens.js:23–25), not under the card’s own name.",
  ],
  guessed: [
    "Treating `count`, `noun`, `menu` and `linkAs` as variant axes: each changes what the card shows or how its link behaves; the code has no `variant` prop.",
    "“When not to use” for Media Card, Data Table and Empty State: from Home’s split layout, the Playlists table view and the empty Playlists page (PlaylistsGrid.jsx:27 uses antd `Empty` there), not a written rule.",
    "Content for `noun` and `emptyLabel`: from Home’s `CLIPS` (HomePage.jsx:316) and the default (CollectionCard.jsx:91); no call site sets `emptyLabel` or `emptyIcon`.",
  ],
  defects: [],
};

export default entry;
