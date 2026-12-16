import ClipMode from "../examples/timeline/ClipMode";
import Default from "../examples/timeline/Default";
import MakingAClip from "../examples/timeline/MakingAClip";
import Marking from "../examples/timeline/Marking";
import OverlappingClips from "../examples/timeline/OverlappingClips";
import SelectedClip from "../examples/timeline/SelectedClip";
import WithAnnotations from "../examples/timeline/WithAnnotations";
import WithMarks from "../examples/timeline/WithMarks";
import WithOverview from "../examples/timeline/WithOverview";

const entry = {
  slug: "timeline",
  name: "Timeline",
  description:
    "Timeline shows the stretch of a match around the playhead, with its clips where they happen, so people can scrub to a moment, pick, make or trim a clip, and find the annotations and moments marked on it.",
  import: "import { Timeline } from '@/components/Timeline';",
  source: "src/components/Timeline/Timeline.jsx",
  runtime: "client",
  storybook: "prism-media-timeline--full-match",

  examples: [
    {
      component: Default,
      file: "timeline/Default.jsx",
      title: "Default",
      caption:
        "The playhead and 40 seconds of the match, two clips in view and a third past the right end (drag past it, or press → to reach it). It’s controlled: the example keeps `currentTime` and `start`, and moves them when the timeline calls `onSeek` (press or drag the ruler, arrows) and `onPan` (drag past an end). Pressing a clip goes to its start.",
    },
    {
      component: WithAnnotations,
      file: "timeline/WithAnnotations.jsx",
      title: "With annotations",
      caption:
        "`annotations`: authors’ initials on markers over the ruler, a pencil where there’s a drawing. Press one to go to it; while the playhead’s on it (`selectedAnnotationId`), the initials join its time.",
      shows: { axis: "annotations", value: "set" },
    },
    {
      component: WithMarks,
      file: "timeline/WithMarks.jsx",
      title: "With marks",
      caption:
        "`marks`: moments as thin ticks on the track, named on hover or focus; pressing one goes there.",
      shows: { axis: "marks", value: "set" },
    },
    {
      component: WithOverview,
      file: "timeline/WithOverview.jsx",
      title: "With overview",
      caption:
        "`overview`: the whole match in a strip under the track. Drag the part in view, or press elsewhere on the strip, to look there; the playhead stays put.",
      shows: { axis: "overview", value: "true" },
    },
    {
      component: ClipMode,
      file: "timeline/ClipMode.jsx",
      title: "Clip mode",
      caption:
        "One clip with a little of the match either side: times count from its start (`origin`), its ends drag or arrow to change its length (`onClipEdge`), shown over the end as it moves (`editLength`). No `onPan`, so the view holds still.",
      shows: { axis: "origin", value: "a clip’s start (clip mode)" },
    },
    {
      component: OverlappingClips,
      file: "timeline/OverlappingClips.jsx",
      title: "Overlapping clips",
      caption:
        "Four clips over one stretch: three lanes, and the overlap past them gathered into a stack on the last. Press the stack for its list; pick one to go to it.",
      shows: { state: "Stacked" },
    },
    {
      component: SelectedClip,
      file: "timeline/SelectedClip.jsx",
      title: "Selected clip",
      caption:
        "`selectedClipId`: the picked clip outlined, with its trim handles. Press another to pick it, the same one or the empty track (`onTrackPress`) to let it go.",
      shows: { state: "Selected clip" },
    },
    {
      component: MakingAClip,
      file: "timeline/MakingAClip.jsx",
      title: "Making a clip",
      caption:
        "`draft`: a new clip in green, the others stepping back. Drag its ends (`onDraftEdge`) or its body (`onDraftMove`); focused, the arrows move them a frame at a time.",
      shows: { state: "Making a clip" },
    },
    {
      component: Marking,
      file: "timeline/Marking.jsx",
      title: "Marking",
      caption:
        "`marking`: a clip being marked as it plays, dashed, from where it started to the playhead. Press the ruler and it follows.",
      shows: { state: "Marking" },
    },
  ],

  parts: [
    {
      name: "Overview",
      job: "The whole-match strip under the track (`overview`): the clips, the playhead and the part in view, which drags or jumps to move the view through `onPan`. Inside Timeline.jsx (Timeline.jsx:133), not exported; it isn’t used on its own.",
    },
    {
      name: "AnnotationMenu",
      job: "Right-click on one of your annotations (its marker, or its initials beside the playhead): “Delete annotation”, through [Dropdown](/docs/dropdown). Inside Timeline.jsx (Timeline.jsx:96), not exported.",
    },
  ],

  variants: [
    {
      axis: "onClipSelect",
      values: [
        {
          value: "set",
          job: "Clips are buttons: press one to pick it (double-click: `onClipOpen`). Only the clip under the playhead is lit. The full match sets it (PlayerControls.jsx:824).",
        },
        {
          value: "not set",
          job: "Clips are only shown, all lit as playing, and scrubbing runs on over them (Timeline.jsx:540, 772). Clip mode leaves it out: the clip is the whole timeline.",
        },
      ],
    },
    {
      axis: "annotations",
      values: [
        {
          value: "[] (none)",
          job: "No markers. Required: pass `[]`, as the full match does (PlayerControls.jsx:809).",
        },
        {
          value: "set",
          job: "Each author’s initials on a 24px dot over the ruler’s foot, in their `color` (`markerBg` without one), a pencil badge with `drawing`, the comment (`text`) in a tooltip. Pressing one seeks to it. In the app, only in clip mode.",
        },
      ],
    },
    {
      axis: "marks",
      values: [
        { value: "[] (default)", job: "No ticks on the track." },
        {
          value: "set",
          job: "A thin tick on the track at each moment, in the new clip’s green while `live`; its label and time in a tooltip, and pressing it seeks there. PlayerControls passes them on in the full match (PlayerControls.jsx:810).",
        },
      ],
    },
    {
      axis: "overview",
      values: [
        { value: "false (default)", job: "No strip." },
        {
          value: "true",
          job: "The whole match in a 14px strip just under the timeline (in the bar’s bottom padding, so nothing moves). Shown only zoomed in (`span` short of `duration`) and with `onPan`. The full match sets it (PlayerControls.jsx:845).",
        },
      ],
    },
    {
      axis: "origin",
      values: [
        {
          value: "0 (default)",
          job: "Times count from the match’s start: the full match.",
        },
        {
          value: "a clip’s start (clip mode)",
          job: "Times count from the clip’s start, and `aria-valuemax` is `span`. PlayerControls pairs it with the one clip, picked, `editLength`, `onClipEdge`, and no `onPan` or `onClipSelect` (PlayerControls.jsx:802–841).",
        },
      ],
    },
    {
      axis: "minTick",
      values: [
        {
          value: "10 (default)",
          job: "Labelled ticks at 10 seconds or more apart, as Figma’s full match.",
        },
        {
          value: "a frame’s length",
          job: "Zoomed in, ticks go down to whole frames (1, 2, 5, 10 of them) and times show the frame, “0:12:05”. PlayerControls passes `frame` in clip mode or under a minute across (PlayerControls.jsx:804).",
        },
      ],
    },
  ],

  states: [
    {
      name: "Default",
      does: "The playhead (its time on the ruler, a 2px line through the track) at `currentTime`. The clip it’s in is lit (`clipActiveBg`). Press or drag anywhere on the ruler or empty track to scrub; drag the playhead’s time to move it.",
    },
    {
      name: "Hovered",
      does: "With a pointer, over the ruler or empty track: a faint line and time where a press would land, on a whole frame. Not over a clip, marker or handle, and not near the playhead.",
    },
    {
      name: "Focused",
      does: "From the keyboard: the playhead’s time takes the focus ring (the timeline itself isn’t boxed). ← and → step a second, Shift a ten.",
    },
    {
      name: "Scrubbing",
      does: "While a drag is on: the cursor holds on the whole page. Held within 24px of an end (or past it), the timeline scrolls that way through `onPan`, faster the further out, the playhead pinned to that end.",
    },
    {
      name: "Lanes",
      does: "Clips that overlap go on lanes, 28px each, ruled apart; the track grows by a lane for each, up to three (a 126px timeline).",
    },
    {
      name: "Stacked",
      does: "More overlap than three lanes: the clips past them gather into one chip on the last lane, “2 Turnover at the ruck, Kolisi carry” and a chevron. It opens a list of them; pointing at one outlines where it runs; picking one brings it to the front with “+N” beside it.",
    },
    {
      name: "Selected clip",
      does: "`selectedClipId`: outlined (`clipSelectedBorderColor`), with handles at its ends, `aria-pressed`. With `onClipEdge`, the handles are live: they drag (snapping) and arrow a frame at a time.",
    },
    {
      name: "Making a clip",
      does: "`draft`: the new clip in green with a handle at each end; the other clips fade to 40% and can’t be pressed. Ends and body drag (snapping to the playhead, clip edges and annotations within 6px; Alt holds it off) and arrow a frame at a time; the time of the end being moved shows over it.",
    },
    {
      name: "Marking",
      does: "`marking`: a dashed green clip from where marking started to the playhead, growing as it plays. It can’t be pressed.",
    },
    {
      name: "Just made",
      does: "`made`: the clip just saved is lit in green where it landed, settling into an ordinary clip over 1.2s (0.6s with reduced motion). Change `key` to play it again.",
    },
    {
      name: "On an annotation",
      does: "`selectedAnnotationId`: its marker shrinks away and its author’s initials join the playhead’s time (“JM 0:16”), so the time doesn’t cover it.",
    },
  ],

  props: [
    {
      name: "currentTime",
      type: "number",
      default: "—",
      required: true,
      description:
        "Where the playhead is, in seconds. The owner’s, moved on `onSeek`.",
    },
    {
      name: "duration",
      type: "number",
      default: "—",
      required: true,
      description:
        "The match’s length: the furthest a seek can go, and the slider’s maximum.",
    },
    {
      name: "start",
      type: "number",
      default: "—",
      required: true,
      description:
        "Where the window in view starts, in seconds. The owner’s, moved on `onPan`.",
    },
    {
      name: "span",
      type: "number",
      default: "—",
      required: true,
      description: "Seconds across the timeline: the zoom.",
    },
    {
      name: "clips",
      type: "PlayerClip[]",
      default: "—",
      required: true,
      description:
        "`{ id, start, end, title, index? }`: what’s on the track. `title` is shown on it; `index` (its number in the playlist) is only said, “#3 · …”.",
    },
    {
      name: "annotations",
      type: "PlayerAnnotation[]",
      default: "—",
      required: true,
      description:
        "`{ id, time, initials, color?, drawing?, text?, editable? }` (and the player’s `note`, `shapes`, `hold`): markers over the ruler. Pass `[]` for none.",
    },
    {
      name: "onSeek",
      type: "(time: number) => void",
      default: "—",
      required: true,
      description:
        "The playhead should go here: a press or drag on the ruler or track, the arrow keys, a marker or a mark.",
    },
    {
      name: "onPan",
      type: "(seconds: number) => void",
      default: "—",
      description:
        "Scroll the window by this much: a drag held at an end, a sideways wheel or swipe, the overview. Without it (clip mode) the window holds still.",
    },
    {
      name: "startRange",
      type: "[number, number]",
      default: "[0, Infinity]",
      description:
        "Where the window can start, first and last: an edge-scroll stops there. Match the clamp you apply in `onPan`.",
    },
    {
      name: "origin",
      type: "number",
      default: "0",
      description: "The time shown as 0:00: a clip’s start, in clip mode.",
    },
    {
      name: "minTick",
      type: "number",
      default: "10",
      description:
        "The finest labelled tick step, in seconds; a frame’s length allows frames.",
    },
    {
      name: "frame",
      type: "number",
      default: "1 / 25",
      description:
        "A frame’s length, in seconds: what the arrows move a handle by, and what hover times round to.",
    },
    {
      name: "onZoom",
      type: "(direction: 1 | -1) => void",
      default: "—",
      description: "Ctrl/⌘ + wheel over the timeline: 1 zooms in.",
    },
    {
      name: "marks",
      type: "TimelineMark[]",
      default: "[]",
      description:
        "`{ id, time, label, live? }`: moments as ticks on the track; pressing one seeks to it.",
    },
    {
      name: "onClipSelect",
      type: "(clip: PlayerClip) => void",
      default: "—",
      description:
        "Makes clips pressable (and the stack’s list pickable). Without it they’re only shown.",
    },
    {
      name: "onClipOpen",
      type: "(clip: PlayerClip) => void",
      default: "—",
      description:
        "A clip was double-clicked: in the app, it opens in clip mode.",
    },
    {
      name: "selectedClipId",
      type: "string",
      default: "—",
      description: "The picked clip: outlined, with its handles.",
    },
    {
      name: "onTrackPress",
      type: "() => void",
      default: "—",
      description:
        "The empty track was pressed (not a clip, not the ruler): let go of the picked clip. Pressing the ruler only scrubs.",
    },
    {
      name: "onClipEdge",
      type: "(id: string, edge: 'start' | 'end', time: number) => void",
      default: "—",
      description:
        "Makes the picked clip’s ends live: they drag (snapping) and arrow a frame at a time. Not while there’s a `draft`.",
    },
    {
      name: "editLength",
      type: "boolean",
      default: "false",
      description:
        "Over an end being dragged, show the clip’s new length rather than where the end is (clip mode).",
    },
    {
      name: "draft",
      type: "{ start, end, edge: 'start' | 'end' | 'move' | null, label } | null",
      default: "—",
      description:
        "The clip being made: its In and Out, what’s being adjusted, and its label (“New clip · 0:08”).",
    },
    {
      name: "onDraftEdge",
      type: "(edge: 'start' | 'end', time: number) => void",
      default: "—",
      description:
        "Moves an end of the new clip: shows its handles, which drag and arrow a frame at a time (Shift: a second).",
    },
    {
      name: "onDraftMove",
      type: "(start: number) => void",
      default: "—",
      description:
        "Moves the whole new clip, keeping its length: it drags by its body and arrows a frame at a time.",
    },
    {
      name: "marking",
      type: "{ start, end, label } | null",
      default: "null",
      description:
        "A clip being marked as it plays, from its start to the playhead (“Marking · 0:06”).",
    },
    {
      name: "made",
      type: "{ start, end, key } | null",
      default: "null",
      description:
        "The clip just made, lit for a moment where it landed. A new `key` lights it again.",
    },
    {
      name: "onAnnotationClick",
      type: "(annotation: PlayerAnnotation) => void",
      default: "—",
      description:
        "A marker was pressed (it seeks there by itself). In the app, the video pauses on it.",
    },
    {
      name: "selectedAnnotationId",
      type: "string",
      default: "—",
      description:
        "The annotation the video’s paused on: its initials join the playhead’s time.",
    },
    {
      name: "onAnnotationDelete",
      type: "(annotation: PlayerAnnotation) => void",
      default: "—",
      description:
        "Makes `editable` annotations deletable: right-click the marker (or its initials by the playhead), or Delete / Backspace on it.",
    },
    {
      name: "onDragChange",
      type: "(dragging: boolean) => void",
      default: "—",
      description:
        "A drag on the timeline started or ended (scrubbing, a handle, the new clip, the overview): hold the window still meanwhile, except through `onPan`.",
    },
    {
      name: "overview",
      type: "boolean",
      default: "false",
      description:
        "Zoomed in, show the whole match in a strip under the track. Needs `onPan`.",
    },
    {
      name: "tokens",
      type: "object",
      default: "the theme’s Player tokens",
      description: "Player tokens to use instead of the theme’s.",
    },
  ],

  usage: {
    whenToUse: [
      "A video player’s bar, so people can scrub a match and see its clips where they happen: PlayerControls renders it under the transport (PlayerControls.jsx:797), on the playlist page (PlaylistWorkspace.jsx:486) and the coding page (CodingPage.jsx:960).",
      "Making or trimming a clip by its In and Out against the match, where lining it up with the playhead, other clips and annotations matters.",
    ],
    whenNotToUse: [
      {
        text: "Picking a value on a scale, such as volume or playback speed.",
        instead: "antd-slider",
      },
      {
        text: "Listing clips to play in turn, put in order or pick for a bulk action.",
        instead: "media-card",
      },
      {
        text: "A video player’s whole bar: play, pause, zoom, clipping and annotating as well as the timeline.",
        instead: "player-controls",
      },
    ],
    rules: [
      {
        id: "rule/timeline-keep-playhead-in-view",
        rule: "When `onSeek` takes the playhead out of the window, move `start` to it instead of leaving the window where it is, because the timeline draws the playhead only while it’s in view, and the arrow keys seek without panning.",
        evidence:
          "Timeline.jsx:932 (`inView(headAt)`) and :588 (keys call `onSeek` only). PlayerControls.jsx:249–253 recentres the window on a seek out of view.",
        dont: "onSeek={setCurrentTime}",
        do: "onSeek={(t) => { setCurrentTime(t); if (t < start || t > start + span) setStart(t - span / 2); }}",
      },
      {
        id: "rule/timeline-clamp-seek",
        rule: "When you handle `onSeek`, clamp the time to the match (or the clip) instead of taking it as it comes, because the arrow keys pass `currentTime ± 1` (or 10) unclamped, where a press is kept inside 0 and `duration`.",
        evidence:
          "Timeline.jsx:588 against :301. PlayerControls.jsx:315 keeps seeks inside the clip or new clip.",
        dont: "onSeek={setCurrentTime}",
        do: "onSeek={(t) => setCurrentTime(Math.max(0, Math.min(duration, t)))}",
      },
      {
        id: "rule/timeline-annotations-required",
        rule: "When there are no annotations, pass `annotations={[]}` instead of leaving it out, because the timeline reads it on every render and throws without it.",
        evidence:
          "Timeline.jsx:462 (`annotations.find`), :471; the full match passes `[]` (PlayerControls.jsx:809).",
        dont: "<Timeline currentTime={t} duration={600} start={0} span={60} clips={clips} onSeek={seek} />",
        do: "<Timeline currentTime={t} duration={600} start={0} span={60} clips={clips} annotations={[]} onSeek={seek} />",
      },
      {
        id: "rule/timeline-start-range-matches-pan",
        rule: "When you pass `onPan`, set `startRange` to the same limits your `onPan` keeps `start` inside, instead of leaving it open, because a drag held at an end works out the time against where it expects the window to land.",
        evidence:
          "Timeline.jsx:359–361; PlayerControls.jsx:255 (pan clamps to `lastStart`) and :805 (`startRange={[0, lastStart]}`).",
        dont: "<Timeline … onPan={(by) => setStart((s) => Math.max(0, Math.min(last, s + by)))} />",
        do: "<Timeline … startRange={[0, last]} onPan={(by) => setStart((s) => Math.max(0, Math.min(last, s + by)))} />",
      },
      {
        id: "rule/timeline-select-annotation",
        rule: "When the playhead is on an annotation, pass its id as `selectedAnnotationId` instead of leaving it unset, because the playhead’s time is drawn over the marker and hides it.",
        evidence:
          "Timeline.css:553 (playhead `z-index: 2`) over :73 (marker `z-index: 1`); PlayerControls.jsx:811.",
        dont: "<Timeline … annotations={annotations} />",
        do: "<Timeline … annotations={annotations} selectedAnnotationId={onAnnotation?.id} />",
      },
    ],
    content: [
      "Clip `title`: what happened, in sentence case, a few words: “Kolisi carry”, “Lineout steal”. It’s cut with an ellipsis, and hidden on a clip under 72px inside its padding, so put the telling word first.",
      "`draft.label`: “New clip · {length}”, as PlayerControls builds it (PlayerControls.jsx:645). `marking.label`: “Marking · {length}” (PlayerControls.jsx:813). Lengths as `formatTime` writes them, “0:08”.",
      "Annotation `initials`: two letters of the author’s name, “JM” for John McGinn; `text`: the comment, one or two short sentences, shown in the tooltip.",
      "Mark `label`: one word for what happened, “Tackle”; the tooltip adds its time, “Tackle · 0:04”.",
    ],
    limits: [
      "Lanes: three at most (`MAX_LANES`, Timeline.jsx:77); more overlap goes into a stack. The timeline is 68px with one lane and 126px with three (measured, Overlapping clips).",
      "Labels: a clip’s title hides under 72px inside its padding (Timeline.css:306–310), and under 28px a clip is drawn as a sliver with no padding (Timeline.jsx:758). Measured on a 390×844 phone (the timeline 324px wide, 40 seconds across): an 11–12 second clip is 89–98px, so every title in these examples is hidden; names are in the tooltip and the button’s name. At 1440 (678px across) the same clips are 186–203px and read in full.",
      "Ticks are at least 80px apart (`TICK_GAP`, Timeline.jsx:89): at 324px and 40 seconds, every 10 seconds; at 678px, the same.",
      "Touch: there’s no hover line or tooltip, so on a phone a mark (12 × 20px to press) and a clip’s name can’t be read before pressing. NEEDS REVIEW (not measured on a device): marks under the 24px minimum target.",
    ],
  },

  accessibility: [
    'The root is a `div` with `role="slider"`, named “Timeline”, `tabIndex` 0, `aria-valuemin` 0, `aria-valuemax` `duration` (or `span` with an `origin`), `aria-valuenow` the playhead’s whole seconds and `aria-valuetext` its time, “0:12”. Measured: ← and → move it a second, Shift+→ ten (0:20 → 0:21 → 0:31).',
    "Focus: from the keyboard the ring is drawn on the playhead’s time, not round the timeline (Timeline.css:17–20): a `lineWidthFocus` outline in `colorPrimaryBorder` (measured: 4px solid on the time).",
    "Inside it: each clip is a `button` named “{#index · }{title}, {start} to {end}”, with `aria-pressed` for the picked one. Enter picks it (measured). While a clip is being made, the others have `tabIndex` -1.",
    "A stack is a `button` named “2 overlapping clips: Turnover at the ruck, Kolisi carry” opening a [Dropdown](/docs/dropdown) menu. Measured: Enter opens it, Tab moves into it, arrows move between clips, Enter picks one (the playhead goes to its start), Esc closes it and puts focus back on the stack. After a pick, focus falls to the page, as with every Dropdown.",
    "An annotation marker is a `button` named “Annotation by JM at 0:16, with a drawing” (and “. Delete removes it” when it’s yours); Delete or Backspace on it deletes it. Its comment shows in a tooltip on keyboard focus (measured), but isn’t in its name: a screen reader doesn’t hear it. See Defects.",
    "A mark is a `button` named “Tackle at 0:04”. The new clip’s body and each handle are sliders, named “New clip, 0:37 to 0:45”, “Clip start”, “Clip end” (a picked clip’s: “Kolisi carry end”), with the time as `aria-valuetext`. Measured: 25 × ← on “Clip start” moved it 0:37 → 0:36 (a frame each); Shift+→ a second.",
    "Tab order: the timeline, the markers, the marks, the stacks, the clips, then the handles.",
    "The ruler, playhead, hover line, snap guide and overview are `aria-hidden`; the overview has no keyboard way in (the arrows and `onPan` from the owner cover it).",
    "Motion: under `prefers-reduced-motion` the lanes and handles don’t animate, the annotation morph only fades, a mark only changes colour, and the just-made glow is 600ms rather than 1200ms.",
    "axe (axe-core, the whole page, 1440, light and dark), on the timelines: `nested-interactive` on all 9 (the slider holds buttons and sliders), `label-content-name-mismatch` on the stack, and `color-contrast` on the blue annotation markers (light 4.1:1, dark 4.47:1). The dimmed clips while making one (1.91:1 light, 2.02:1 dark) are inactive, so exempt. All four are listed under Defects. Not checked with a screen reader.",
  ],

  tokens: [
    {
      group: "Ruler and track",
      items: [
        {
          name: "rulerTickColor",
          kind: "component",
          component: "Player",
          controls: "The ruler’s ticks, its frame ticks, and the marks.",
          from: "`colorTextTertiary`",
        },
        {
          name: "rulerLabelColor",
          kind: "component",
          component: "Player",
          controls: "The ticks’ times.",
          from: "`colorTextSecondary`",
        },
        {
          name: "trackBg",
          kind: "component",
          component: "Player",
          controls: "The clip track.",
          from: "`colorFillQuaternary`; `colorFillTertiary` in light (theme.js:320)",
        },
        {
          name: "colorSplit",
          kind: "global",
          controls: "The rule between lanes.",
        },
        {
          name: "barBg",
          kind: "component",
          component: "Player",
          controls:
            "The gap in a focused marker’s or handle’s ring, the picked clip’s time, and the base under a clip picked out of a stack.",
          from: "`colorBgLayout`; `colorBgContainer` in light and the sidebar’s `darkItemBg` in dark (theme.js:316–318)",
        },
      ],
    },
    {
      group: "Clips",
      items: [
        {
          name: "clipBg",
          kind: "component",
          component: "Player",
          controls: "A clip, and the stack’s count.",
          from: "`colorFillTertiary`; `colorFillSecondary` in light (theme.js:321)",
        },
        {
          name: "clipColor",
          kind: "component",
          component: "Player",
          controls: "A clip’s title.",
          from: "`colorTextSecondary`",
        },
        {
          name: "clipEdgeColor",
          kind: "component",
          component: "Player",
          controls:
            "The 1px line round each clip, so two side by side read as two.",
          from: "the floating surfaces’ outline (theme.js:310)",
        },
        {
          name: "clipContactShadow",
          kind: "component",
          component: "Player",
          controls: "The faint shadow under each clip.",
          from: "the floating surfaces’ contact shadow (theme.js:311)",
        },
        {
          name: "clipActiveBg",
          kind: "component",
          component: "Player",
          controls: "The clip the playhead is in.",
          from: "`colorFillSecondary`; raw `rgba(0, 0, 0, 0.1)` in light (theme.js:322)",
        },
        {
          name: "clipActiveColor",
          kind: "component",
          component: "Player",
          controls: "Its title.",
          from: "`colorText`",
        },
        {
          name: "clipSelectedBg",
          kind: "component",
          component: "Player",
          controls: "The picked clip, and an open stack.",
          from: "`colorFillSecondary`; raw `rgba(0, 0, 0, 0.1)` in light (theme.js:323)",
        },
        {
          name: "clipSelectedColor",
          kind: "component",
          component: "Player",
          controls: "Its title, and the stack’s count.",
          from: "`colorText`",
        },
        {
          name: "clipSelectedBorderColor",
          kind: "component",
          component: "Player",
          controls:
            "The picked clip’s outline, and the outline a stack’s list shows.",
          from: "`colorText`",
        },
        {
          name: "clipHandleColor",
          kind: "component",
          component: "Player",
          controls:
            "The picked clip’s handles, and its time while an end’s dragged.",
          from: "`colorText`",
        },
        {
          name: "clipDraftBg",
          kind: "component",
          component: "Player",
          controls:
            "The new clip, a marking clip (at 70%), and the just-made glow.",
          from: "`colorSuccessBg`",
        },
        {
          name: "clipDraftBorderColor",
          kind: "component",
          component: "Player",
          controls:
            "Their edge, a live mark, the snap guide, and the new clip in the overview.",
          from: "`colorSuccess`",
        },
        {
          name: "clipDraftColor",
          kind: "component",
          component: "Player",
          controls: "Their title.",
          from: "`colorText`",
        },
        {
          name: "clipDraftHandleColor",
          kind: "component",
          component: "Player",
          controls:
            "The new clip’s handles and the time over the end being moved.",
          from: "`colorSuccess`",
        },
      ],
    },
    {
      group: "Playhead and hover",
      items: [
        {
          name: "playheadColor",
          kind: "component",
          component: "Player",
          controls:
            "The playhead’s line and time, and its mark in the overview.",
          from: "`colorBgSolid`",
        },
        {
          name: "playheadTimeColor",
          kind: "component",
          component: "Player",
          controls: "The playhead’s time.",
          from: "`colorBgLayout`",
        },
        {
          name: "colorTextQuaternary",
          kind: "global",
          controls: "The hover line, and the clips in the overview.",
        },
        {
          name: "colorBorder",
          kind: "global",
          controls: "The hover time’s plate.",
        },
        {
          name: "colorText",
          kind: "global",
          controls: "The hover time, and a mark under the pointer.",
        },
        {
          name: "colorPrimaryBorder",
          kind: "global",
          controls: "The focus ring, `lineWidthFocus` wide.",
        },
      ],
    },
    {
      group: "Annotation markers",
      items: [
        {
          name: "markerBg",
          kind: "component",
          component: "Player",
          controls:
            "A marker with no `color` of its own, and its initials by the playhead.",
          from: "`blue6`",
        },
        {
          name: "markerColor",
          kind: "component",
          component: "Player",
          controls: "The initials.",
          from: "`colorWhite`",
        },
        {
          name: "markerBorderColor",
          kind: "component",
          component: "Player",
          controls: "The 2px ring round a marker.",
          from: "`colorBgLayout`",
        },
        {
          name: "markerHoverBorderColor",
          kind: "component",
          component: "Player",
          controls: "The ring round a marker hovered or focused.",
          from: "`colorText`",
        },
        {
          name: "markerBadgeBg",
          kind: "component",
          component: "Player",
          controls: "The pencil badge.",
          from: "`colorText`",
        },
        {
          name: "markerBadgeBorderColor",
          kind: "component",
          component: "Player",
          controls: "The badge’s ring and pencil.",
          from: "`colorBgLayout`",
        },
      ],
    },
    {
      group: "Overview",
      items: [
        {
          name: "colorFillTertiary",
          kind: "global",
          controls: "The strip.",
        },
        {
          name: "colorFillSecondary",
          kind: "global",
          controls: "The part in view.",
        },
        {
          name: "colorTextTertiary",
          kind: "global",
          controls:
            "The part in view’s edge (`colorTextSecondary` under the pointer).",
        },
      ],
    },
    {
      group: "Shape, type and motion",
      items: [
        {
          name: "clipBorderRadius",
          kind: "component",
          component: "Player",
          controls: "A clip’s corners with one lane (4px on lanes, raw).",
          from: "`borderRadius`",
        },
        {
          name: "playheadTimeBorderRadius",
          kind: "component",
          component: "Player",
          controls: "The playhead’s, hover’s and an end’s time plates.",
          from: "`borderRadiusSM`",
        },
        {
          name: "borderRadius",
          kind: "global",
          controls: "The track’s corners.",
        },
        {
          name: "borderRadiusXS",
          kind: "global",
          controls: "The handles and the stack’s count.",
        },
        {
          name: "lineWidthFocus",
          kind: "global",
          controls: "The focus ring’s width.",
        },
        {
          name: "fontFamily",
          kind: "global",
          controls:
            "All its text. Sizes are raw: 12px times and titles, 10px initials.",
        },
        {
          name: "fontWeightNormal",
          kind: "global",
          controls:
            "Its base weight; times and titles are a raw 500, ticks 400.",
        },
        {
          name: "motionDurationMid",
          kind: "global",
          controls:
            "A handle growing, and the other clips stepping back while one’s made.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "player-controls",
      when: "The whole bar under the video: the transport, the player’s options and this timeline, with the window, zoom, clipping and annotating wired up. Use it rather than wiring a Timeline yourself.",
    },
    {
      slug: "media-card",
      when: "The same clips as rows in the playlist: played in turn, put in order, picked for a bulk action.",
    },
    {
      slug: "dropdown",
      when: "What a stack opens: the list of its clips; and the Delete menu on your annotations.",
    },
    {
      slug: "tooltip",
      when: "The clip names, comments and mark labels shown on hover and focus.",
    },
    {
      slug: "antd-slider",
      when: "A plain value on a scale (volume, speed) with nothing on the track.",
    },
  ],

  sources: [
    "src/components/Timeline/Timeline.jsx (JSDoc :18–53 and :174–215; behaviour)",
    "src/components/Timeline/Timeline.css (layout, states, focus, motion)",
    "src/components/playerTokens.js (Player tokens, playerVars) and src/theme.js:307–326 applyCustomComponents (Player)",
    "src/components/Player/PlayerControls.jsx:797–847 (the call site) and :249–255, :315, :391–417, :645–647 (the window, seeking, the new clip, marking)",
    "src/components/Player/Player.css:22–31 (the bar it sits on)",
    "src/stories/MediaTimeline.stories.jsx (Full match, Clip, New clip)",
    "Measured with Playwright and axe-core on /docs/timeline, 1440×900 and 390×844, light and dark",
  ],
  conflicts: [
    "Timeline.css:68–70 says the marker is “ringed in the bar’s colour”, but its ring is `markerBorderColor` (`colorBgLayout`), and the theme moves `barBg` to `colorBgContainer` in light and `darkItemBg` in dark (theme.js:316–318): the two differ in both modes.",
    "Annotations work in any mode, but the app shows them only in clip mode (PlayerControls.jsx:809); With annotations shows them on the full match’s timeline.",
  ],
  guessed: [
    "Default passes `onClipSelect` (pressing a clip goes to its start): without it every clip is lit as playing, which is clip mode’s look, not the full match’s. The full match always sets it (PlayerControls.jsx:824).",
    "Clip mode is one variant value (`origin`: a clip’s start), though it sets four props together: it’s the one combination the call site uses (PlayerControls.jsx:802–841), and the JSDoc names it (Timeline.jsx:180, 195).",
    "Treating `onClipSelect`, `annotations`, `marks`, `overview`, `origin` and `minTick` as variant axes; the component has no `variant` prop.",
    "The examples sit on the docs stage (Layout’s `bodyBg`), not the player bar’s `barBg` as the story’s `Bar` does: compared in screenshots, light is #fafafa against the bar’s white and dark #101012 against #0c0c0e, and the track, clips and playhead read the same, so no wrapper.",
    "Every example keeps the same state as Default, inline (the playhead’s time and the window), so each copies and runs on its own; Making a clip and Marking start the window further on, so what they show is in view.",
    "40 seconds across, so clips are wide enough to read at 1440; the app’s zoom levels come from PlayerControls.",
  ],
  defects: [
    'Nested interactive controls: the root is `role="slider"` (Timeline.jsx:566) and holds the clips, stacks, markers and marks (buttons, :613, :661, :727, :776) and the handles (sliders, :802, :850, :886). axe `nested-interactive` (serious) on all 9 timelines here; a slider’s children are presentational, so a screen reader may not reach them by browsing. Smallest fix: move `role`, `tabIndex`, the `aria-value*` and `onKeyDown` from the root onto the playhead’s time (or a wrapper round the ruler, now `aria-hidden` at :594), and give the root `role="group"` named “Timeline”.',
    "A stack’s name doesn’t contain what it shows: visible “2 Turnover at the ruck, Kolisi carry”, name “2 overlapping clips: Turnover at the ruck, Kolisi carry” (Timeline.jsx:735). axe `label-content-name-mismatch`; voice control can’t say what it sees (WCAG 2.5.3). Smallest fix: name it `${count} ${names}, overlapping clips`.",
    "Annotation initials fail contrast on the default marker blue: white on `blue6`, 4.1:1 in light (`#ffffff` on `#1677ff`) and 4.47:1 in dark (`#eeeeee` on `#1668dc`), for 10px initials (Timeline.css:85–88; playerTokens.js:29–31). Measured with axe. Smallest fix: `markerBg` `blue7` (`#0958d9` in light: 6.2:1 with white).",
    "A mark inside a clip is hidden under it and can’t be pressed: marks come before clips in the track (Timeline.jsx:657 and :753) and `.player-mark` has no `z-index` (Timeline.css:137). Measured: moved onto a clip, the point under the mark is the clip. No app passes `marks` yet. Smallest fix: `z-index: 1` on `.player-mark`.",
    "An annotation’s comment is only in a tooltip, which gives no `aria-describedby` (see [Tooltip](/docs/tooltip)), and the marker’s name leaves it out (Timeline.jsx:626): a screen reader hears “Annotation by JM at 0:16” and never the comment. Smallest fix: add `text` to the marker’s name, or describe it by a hidden element.",
    "In clip mode the slider’s maximum is `span`, the clip and the match either side (Timeline.jsx:570), not the clip’s length: measured `aria-valuemax` 20 for a 12-second clip, where the playhead can reach 12. Smallest fix: with an `origin`, the picked clip’s `end - origin`.",
    "`aria-valuenow` rounds (Timeline.jsx:571) where `aria-valuetext` floors (`formatTime`, time.js:12): measured `aria-valuenow` 13 with “0:12”. The handles do the same (:813, :860, :898). Smallest fix: `Math.floor`.",
  ],
};

export default entry;
