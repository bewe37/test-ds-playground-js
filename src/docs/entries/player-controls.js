import Default from "../examples/player-controls/Default";
import ClipMode from "../examples/player-controls/ClipMode";
import ClipButton from "../examples/player-controls/ClipButton";
import AnnotationButton from "../examples/player-controls/AnnotationButton";
import Streams from "../examples/player-controls/Streams";
import Settings from "../examples/player-controls/Settings";
import Shortcuts from "../examples/player-controls/Shortcuts";
import FullWidth from "../examples/player-controls/FullWidth";

const entry = {
  slug: "player-controls",
  name: "Player Controls",
  description:
    "Player Controls is the bar under a match video: it plays, pauses and steps through it, shows where it is on a timeline of its clips, and lets people make clips and annotate them.",
  import: "import { PlayerControls, usePlayer } from '@/components/Player';",
  source: "src/components/Player/PlayerControls.jsx",
  runtime: "client",
  storybook: "prism-media-player-controls--playground",

  examples: [
    {
      component: Default,
      file: "player-controls/Default.jsx",
      title: "Default",
      caption:
        "The full match: the time, the transport, mute and speed, and the timeline with three clips. Play runs the time; the skips and frame steps move it. The docs have no video, so `useFakePlayer`, at the foot of this file, stands in for `usePlayer()`; the other examples import it and the three `clips` from here, so copy this file with any of them.",
    },
    {
      component: ClipMode,
      file: "player-controls/ClipMode.jsx",
      title: "Clip mode",
      caption:
        '`mode="clip"` with `clip`: the timeline is the clip with a little of the match either side, the time counts from its start, out of its length, and playback stops at its end.',
      shows: { axis: "mode", value: "'clip'" },
    },
    {
      component: ClipButton,
      file: "player-controls/ClipButton.jsx",
      title: "Clip button",
      caption:
        "`onClipCreate` shows Clip. Pressing it lays a 2-second clip from the playhead and floats the Save clip card above the bar; Save hands the clip to `onClipCreate`.",
      shows: { axis: "onClipCreate", value: "set" },
    },
    {
      component: AnnotationButton,
      file: "player-controls/AnnotationButton.jsx",
      title: "Annotation button",
      caption:
        "`onAnnotationCreate` shows Annotation in clip mode. Pressing it pauses, draws over the element `videoRef` fills (an empty video here) and floats the annotation card above the bar; Post hands it over, and it comes back as a marker through `annotations`.",
      shows: { axis: "onAnnotationCreate", value: "set" },
    },
    {
      component: Streams,
      file: "player-controls/Streams.jsx",
      title: "Streams",
      caption:
        "More than one of `streams` shows the stream picker: the camera angle in view, the others in its menu.",
      shows: { axis: "streams", value: "more than one" },
    },
    {
      component: Settings,
      file: "player-controls/Settings.jsx",
      title: "Settings",
      caption:
        "`settingsMenu` shows Settings, which opens the app’s own menu items.",
      shows: { axis: "settingsMenu", value: "set" },
    },
    {
      component: Shortcuts,
      file: "player-controls/Shortcuts.jsx",
      title: "Shortcuts",
      caption:
        "`shortcuts` listens on the whole page. With several bars on one page, turn them on for the one in use: here, while focus is inside it (its wrapper takes focus on a click anywhere, with `tabIndex={-1}`). Every other example on this page has them off.",
      shows: { axis: "shortcuts", value: "true (default)" },
    },
    {
      component: FullWidth,
      file: "player-controls/FullWidth.jsx",
      title: "Full width",
      caption:
        "At 1240px and wider: the zoom buttons, and −1s and +1s (Clip and Annotation, when shown, carry their names and keys too). Shown in a 1280px frame, scaled down; the other examples are all under 840px, where those are gone.",
      shows: { axis: "width", value: "1240px and wider" },
      frame: { width: 1280, height: 153 },
    },
  ],

  parts: [
    {
      name: "usePlayer",
      job: "`usePlayer(videoRef, { fullscreenRef, frameRate })` follows a `<video>`’s events and returns everything the bar needs, from `currentTime` to `onFullscreenChange`, plus `videoRef`: spread it on the bar (src/components/Player/usePlayer.js). The coding page hands it a video that isn’t on screen, as a clock (CodingPage.jsx:248–250).",
    },
    {
      name: "Transport",
      job: "The playback buttons in the middle: −10s, −1s, a frame back, Play, a frame on, +1s, +10s (src/components/Transport/Transport.jsx). It only reports presses. The bar passes `secondSteps` off under 840px and turns Play off while annotating (PlayerControls.jsx:709–717). It has no page of its own; /docs/transport comes here.",
    },
    {
      name: "Timeline",
      job: "The lower row, 68px: the ruler, the clips, the playhead and the zoomed-out strip (src/components/Timeline). The bar moves its window and wires its events (PlayerControls.jsx:797–847). Its own variants and states are on [Timeline](/docs/timeline).",
    },
    {
      name: "Speed, Settings and Stream menus",
      job: "Each a [Dropdown](/docs/dropdown) from its button, named “Playback speed”, “Settings” and “Stream” (PlayerControls.jsx:743–782): beside the button on wider screens, a sheet from the bottom on a phone. Speed lists `rates`; Settings lists `settingsMenu`’s items; Stream lists `streams`.",
    },
    {
      name: "Save clip card",
      job: "Figma’s “Player / Save clip card”: the new clip’s name, Discard and Save clip, floating 16px above the bar in its middle while a clip is being made (SaveClipCard.jsx, Player.css:114–141). It doesn’t take focus, so frame steps go on moving the clip. Not used on its own.",
    },
    {
      name: "Annotation card",
      job: "Figma’s “Player / Annotation card”: the note (or a voice note), the drawing tools, colour, `SizeControl` (the stroke or text size) and `HoldControl` (how long playback holds on the frame), then Discard and Post. It floats 16px above the bar while annotating (AnnotationCard.jsx, Player.css:276–279). `Annotator` (exported) is the same card on its own, over a still.",
    },
  ],

  variants: [
    {
      axis: "mode",
      values: [
        {
          value: "'match' (default)",
          job: "The whole match: clips are made here, and the timeline pans and zooms. No annotations.",
        },
        {
          value: "'clip'",
          job: "One clip (`clip`): the time counts from its start, out of its length; playback stops at its end; it’s annotated here. Ignored without `clip` (PlayerControls.jsx:231).",
        },
      ],
    },
    {
      axis: "onClipCreate",
      values: [
        {
          value: "set",
          job: "Clip (I) in the full match, then a divider before the time. Also turns on I/O marking and Q’s quick clip. The playlist page sets it (PlaylistWorkspace.jsx:496).",
        },
        {
          value: "not set",
          job: "No Clip button, and no clip keys. The coding page leaves it out: its clips are events, made elsewhere.",
        },
      ],
    },
    {
      axis: "onAnnotationCreate",
      values: [
        {
          value: "set",
          job: "Annotation (C) in clip mode. Pass `videoRef` too, or there is nothing to draw on: the card still opens, for a note.",
        },
        { value: "not set", job: "No Annotation button." },
      ],
    },
    {
      axis: "streams",
      values: [
        {
          value: "more than one",
          job: "The stream picker, with the one in view (`stream`, or the first) on its button.",
        },
        { value: "one or none", job: "No picker." },
      ],
    },
    {
      axis: "settingsMenu",
      values: [
        { value: "set", job: "Settings, with the app’s menu items." },
        { value: "not set", job: "No Settings button." },
      ],
    },
    {
      axis: "usePlayer() handlers",
      values: [
        {
          value: "set",
          job: "`onStep` shows the frame steps, `onMutedChange` Mute, `onRateChange` the speed, `onFullscreenChange` Full screen. `usePlayer()` gives all four.",
        },
        {
          value: "left out",
          job: "Its button goes. The coding page sets `onFullscreenChange={undefined}`: the page is the workspace (CodingPage.jsx:973). These examples have no full screen, as there’s no video.",
        },
      ],
    },
    {
      axis: "shortcuts",
      values: [
        {
          value: "true (default)",
          job: "Its keys work anywhere on the page, but in a field or an open menu (PlayerControls.jsx:68–77, 621–625).",
        },
        {
          value: "false",
          job: "No keys but those of a focused control. For every bar but one on a page, as here.",
        },
      ],
    },
    {
      axis: "width",
      values: [
        {
          value: "1240px and wider",
          job: "Everything: Annotation and Clip with their names and keys, Zoom out and Zoom in, and −1s and +1s.",
        },
        {
          value: "under 1240px",
          job: "Annotation and Clip are icons; their names and keys move to tooltips (PlayerControls.jsx:41–43, 649–660).",
        },
        {
          value: "under 1000px",
          job: "The zoom buttons go too (- and =, or Ctrl/⌘ + scroll, still zoom) (PlayerControls.jsx:44–46, 720).",
        },
        {
          value: "under 840px",
          job: "−1s and +1s go too (← and → still step a second) (PlayerControls.jsx:47, 714). Nothing else goes: past this the time and the options are cut off rather than shed (see Limits).",
        },
      ],
    },
  ],

  states: [
    {
      name: "Paused",
      does: "Play (Space) starts it. The timeline holds still, and centres on the playhead if a seek takes it out of view.",
    },
    {
      name: "Playing",
      does: "Pause shows. The playhead runs to the timeline’s middle and the timeline then slides under it. In clip mode, or while a new clip is set, it stops at the clip’s end; Play from there starts it over (PlayerControls.jsx:316–329).",
    },
    {
      name: "Marking a clip",
      does: "Clip (or I) while playing marks a start and play goes on; the clip grows behind the playhead and Clip becomes Out (O), which makes it, named “Clip N”. Esc lets it go (PlayerControls.jsx:337–365, 689–698).",
    },
    {
      name: "Making a clip",
      does: "Clip (or I) while paused lays a 2-second clip from the playhead, held (`aria-pressed`), with handles at its ends and the Save clip card above the bar. The playhead stays inside it. Enter saves, Esc discards (PlayerControls.jsx:372–388, 849–853). `defaultDraft` starts here.",
    },
    {
      name: "Annotating",
      does: "Annotation (or C) pauses and opens the card above the bar; the video can’t play (Play is off, with “Post or discard the annotation to play”) until it’s posted or discarded. The page’s keys are the card’s meanwhile (PlayerControls.jsx:498–536, 715–716).",
    },
    {
      name: "Held on an annotation",
      does: "Playing onto an annotation with a hold stops on its frame for that long, its drawing up, then plays on. Pause shows meanwhile; pressing it (or Space) ends the hold there (PlayerControls.jsx:459–496).",
    },
  ],

  props: [
    {
      name: "currentTime",
      type: "number",
      default: "—",
      required: true,
      description:
        "In seconds. `usePlayer()` gives this and everything down to `onFullscreenChange`.",
    },
    {
      name: "duration",
      type: "number",
      default: "—",
      required: true,
      description: "The match’s length, in seconds.",
    },
    {
      name: "playing",
      type: "boolean",
      default: "—",
      required: true,
      description: "Shows Pause, and moves the timeline with the playhead.",
    },
    {
      name: "muted",
      type: "boolean",
      default: "false",
      description: "Mute’s pressed state and icon.",
    },
    {
      name: "rate",
      type: "number",
      default: "1",
      description: "The speed on the speed button, e.g. “1×”.",
    },
    {
      name: "fullscreen",
      type: "boolean",
      default: "false",
      description: "Full screen’s button reads Exit full screen.",
    },
    {
      name: "onSeek",
      type: "(time: number) => void",
      default: "—",
      required: true,
      description:
        "Move the video. The bar snaps times to whole frames and keeps them inside a clip in clip mode.",
    },
    {
      name: "onPlayPause",
      type: "() => void",
      default: "—",
      required: true,
      description: "Play or pause.",
    },
    {
      name: "onPause",
      type: "() => void",
      default: "—",
      description:
        "Pause only: at a clip’s end, on a hold, and when clipping or annotating starts. Without it, those don’t stop playback.",
    },
    {
      name: "onStep",
      type: "(frames: number) => void",
      default: "—",
      description: "Shows a frame back and on (, and .).",
    },
    {
      name: "onMutedChange",
      type: "(muted: boolean) => void",
      default: "—",
      description: "Shows Mute (M).",
    },
    {
      name: "onRateChange",
      type: "(rate: number) => void",
      default: "—",
      description: "Shows the speed menu.",
    },
    {
      name: "onFullscreenChange",
      type: "() => void",
      default: "—",
      description: "Shows Full screen (F).",
    },
    {
      name: "mode",
      type: "'match' | 'clip'",
      default: "'match'",
      description:
        "Full match: the whole match, where clips are made (no annotations). Clip: one clip (`clip`), where it’s annotated; times count from its start and playback stops at its end.",
    },
    {
      name: "clip",
      type: "PlayerClip",
      default: "—",
      description: "The clip open in clip mode: `{ id, start, end, title }`.",
    },
    {
      name: "clips",
      type: "PlayerClip[]",
      default: "[]",
      description: "Saved clips, on the full match’s timeline.",
    },
    {
      name: "marks",
      type: "TimelineMark[]",
      default: "[]",
      description:
        "Moments on the full match’s timeline as thin ticks (a coded event, say). See [Timeline](/docs/timeline).",
    },
    {
      name: "onClipCreate",
      type: "(clip: { start, end, title }) => void",
      default: "—",
      description:
        "Shows the Clip button (full match), and gets each clip made.",
    },
    {
      name: "onClipOpen",
      type: "(clip: PlayerClip) => void",
      default: "—",
      description:
        "A clip on the timeline was double-clicked (or ↑/↓ in clip mode), e.g. to open it in clip mode.",
    },
    {
      name: "onClipChange",
      type: "(clip: PlayerClip) => void",
      default: "—",
      description:
        "A saved clip’s start or end moved by its trim handles (once picked in the full match; always for the clip open in clip mode). It comes with its new times, for the app to keep.",
    },
    {
      name: "selectedClipId",
      type: "string | null",
      default: "—",
      description:
        "The clip picked on the timeline, controlled. Leave it out to let the bar keep it.",
    },
    {
      name: "defaultSelectedClipId",
      type: "string | null",
      default: "null",
      description: "The clip picked to start with, uncontrolled.",
    },
    {
      name: "onSelectedClipChange",
      type: "(id: string | null) => void",
      default: "—",
      description: "A clip was picked, or let go.",
    },
    {
      name: "annotations",
      type: "PlayerAnnotation[]",
      default: "[]",
      description:
        "Markers on the clip’s timeline (clip mode). A posted drawing (`shapes`) shows over the video when it’s paused on its frame.",
    },
    {
      name: "onAnnotationClick",
      type: "(annotation: PlayerAnnotation) => void",
      default: "—",
      description: "A marker was picked; the bar pauses on its frame.",
    },
    {
      name: "onAnnotationDelete",
      type: "(annotation: PlayerAnnotation) => void",
      default: "—",
      description:
        "Lets your own (`editable`) annotations be deleted in clip mode: pick one and press Delete or Backspace, or right-click its marker.",
    },
    {
      name: "onAnnotationCreate",
      type: "(annotation: AnnotationPost & { time }) => void",
      default: "—",
      description:
        "Shows the Annotation button (clip mode). Post hands over its time, note or voice note, drawing and hold.",
    },
    {
      name: "onAnnotationChange",
      type: "(annotation) => void",
      default: "—",
      description:
        "Lets your own (`editable`) annotations be changed: click its drawing, or press Annotation on its frame. Save hands it back with what’s new.",
    },
    {
      name: "user",
      type: "{ name: string, avatar?: string }",
      default: "{ name: 'You' }",
      description: "Who’s annotating, for the card.",
    },
    {
      name: "videoRef",
      type: "RefObject<HTMLVideoElement>",
      default: "—",
      description:
        "The video (`usePlayer()` gives it). Annotations are drawn over it, in the element it fills, which needs `position: relative`.",
    },
    {
      name: "streams",
      type: "{ key: string, label: string }[]",
      default: "—",
      description: "Camera angles; more than one shows the picker.",
    },
    {
      name: "stream",
      type: "string",
      default: "—",
      description: "The key of the one in view; the first if not set.",
    },
    {
      name: "onStreamChange",
      type: "(key: string) => void",
      default: "—",
      description: "A stream was picked.",
    },
    {
      name: "settingsMenu",
      type: "MenuProps",
      default: "—",
      description: "Shows the Settings button, with these antd menu items.",
    },
    {
      name: "rates",
      type: "number[]",
      default: "[0.5, 1, 1.5, 2]",
      description: "The speed menu’s choices.",
    },
    {
      name: "span",
      type: "number",
      default: "60",
      description:
        "Seconds across the full match’s timeline to start with; zooming changes it. The playlist page passes `Infinity` (the whole match), the coding page 120.",
    },
    {
      name: "frameRate",
      type: "number",
      default: "25",
      description:
        "Frames a second, for snapping times and stepping a new clip’s ends.",
    },
    {
      name: "quickClip",
      type: "{ before: number, after: number }",
      default: "{ before: 8, after: 4 }",
      description: "Q’s clip: seconds before the moment and after it.",
    },
    {
      name: "shortcuts",
      type: "boolean",
      default: "true",
      description:
        "Keyboard shortcuts on the whole page. Turn off for all but one bar on a page.",
    },
    {
      name: "defaultDraft",
      type: "{ start, end, edge? }",
      default: "null",
      description: "Start partway through making a clip (for examples).",
    },
    {
      name: "className",
      type: "string",
      default: "—",
      description: "Added to `player-controls`.",
    },
    {
      name: "style",
      type: "CSSProperties",
      default: "—",
      description: "Merged over its own inline styles (its CSS variables).",
    },
  ],

  usage: {
    whenToUse: [
      "Someone reviews a match or a clip in a playlist: the bar goes under the video, with clips made and annotated there (PlaylistWorkspace.jsx:486).",
      "Someone codes a match as it plays, and needs its events on a timeline to scrub, pick and retime: the coding page passes the events as `clips` (CodingPage.jsx:960).",
    ],
    whenNotToUse: [
      {
        text: "A clip in a list, played or opened with one press.",
        instead: "media-card",
      },
      {
        text: "Only a strip of clips to scrub, with no playback buttons.",
        instead: "timeline",
      },
      {
        text: "A plain video with no clips, frame steps or annotations, such as a help video.",
        instead: "the `<video>` element’s own `controls`",
      },
    ],
    rules: [
      {
        id: "rule/player-controls-one-set-of-shortcuts",
        rule: "When a page has more than one bar, set `shortcuts={false}` on all but the one in use instead of leaving the default, because each bar listens on the whole window and they would all play, seek and clip on the same key.",
        evidence:
          "The `shortcuts` JSDoc (PlayerControls.jsx:137–139: “turn off with more than one player on a page”); the listener is on `window` (PlayerControls.jsx:621–625). The story’s many-bar gallery turns them off (PlayerControls.stories.jsx, AllVariants).",
        dont: "{bars.map((b) => <PlayerControls key={b.id} {...b.player} />)}",
        do: "{bars.map((b) => <PlayerControls key={b.id} {...b.player} shortcuts={b.id === activeId} />)}",
      },
      {
        id: "rule/player-controls-use-player",
        rule: "When the bar drives a video, spread `usePlayer(videoRef)` on it instead of keeping the time and play state yourself, because the hook follows the video’s own events (a seek from elsewhere, the end, a stall) and gives `onPause` and `videoRef`, which clips, holds and annotations need.",
        evidence:
          "Both call sites spread it: PlaylistWorkspace.jsx:181 and :487, CodingPage.jsx:250 and :961. Without `onPause` the bar can’t stop at a clip’s end (PlayerControls.jsx:324–329).",
        dont: "<PlayerControls currentTime={time} playing={playing} onPlayPause={toggle} onSeek={setTime} />",
        do: "<PlayerControls {...usePlayer(videoRef)} />",
      },
      {
        id: "rule/player-controls-positioned-video",
        rule: "When annotations are on, put the video in an element with `position: relative` and pass `videoRef`, instead of leaving it out, because the drawing is laid over the video’s parent element.",
        evidence:
          "`videoRef` JSDoc (PlayerControls.jsx:127–128) and `setStage(video.parentElement)` (PlayerControls.jsx:289). The playlist page’s `.playlist-page-stage`.",
        dont: "<main><video ref={videoRef} /></main>",
        do: '<div style={{ position: "relative" }}><video ref={videoRef} /></div>',
      },
    ],
    content: [
      "Clip titles: what happens in it, sentence case: “Kolisi carry”, “Lineout steal”. One made without a name is “Clip N” (PlayerControls.jsx:353, 446).",
      "Stream labels: the camera, short: “Stream 1”, “Tactical”. The picker’s button shows the label in view.",
      "Settings items: antd menu items, sentence case: “Quality”, “Keyboard shortcuts”.",
      "Times are the bar’s own: “0:12 / 2:00”, or “1:02:05” past the hour (`formatTime`, src/components/time.js:9).",
    ],
    limits: [
      "The bar is 153px tall at every width: 48px of controls, 68px of timeline, and its padding (Player.css:20–40). Measured (Playwright, 1440×900, every example).",
      "It sheds only down to 840px. Measured (Playwright, light, the Default example): the transport is then 231px, and the time and the options each get a column of `(width − 231 − 64) / 2`. The time (73px for “0:12 / 2:00”) shows in full only on a bar of 447px or wider; with Clip, 539px; with Streams, 657px. On the 356px phone stage the bar is 324px: each side gets 14px, so the time, Clip, Mute and the speed are cut off (the sides are `overflow: hidden`, Player.css:42–48). See Defects.",
      "The Save clip card is 390px wide and doesn’t narrow (its name field is 260px, Player.css:139–141). Measured (Playwright, 390×844): on the 324px bar it runs 17px past each side, and the stage scrolls sideways by 17px while it’s open. The annotation card narrows to 32px short of the bar (Player.css:276–279): 591px on the 678px bar, 292px on the 324px one, where its two rows cover nearly all of a 16:9 video 182px tall, leaving almost nothing to draw on.",
    ],
  },

  accessibility: [
    'A `section` named “Player controls” (PlayerControls.jsx:663–666): a region landmark. The transport inside is a `role="group"` named “Playback”.',
    "Every button is an antd `Button` with a name: Play or Pause, Back 10 seconds, Back 1 second, Previous frame, Next frame, Forward 1 second, Forward 10 seconds, Mute (`aria-pressed`), “Playback speed, 1×”, Settings, “Stream, Stream 1”, Full screen. Clip and Annotation are named by their label (or `aria-label` when they’re icons) and pressed (`aria-pressed`) while a clip is set or the frame annotated. Each that has a key says so in `aria-keyshortcuts`.",
    "Tooltips name each icon button and its key (“Play” and a Space key cap), on keyboard focus as on hover. −10s, −1s, +1s and +10s have no tooltip: their visible text is short and their accessible name longer (“Back 10 seconds”). See Defects.",
    'The timeline is a `role="slider"` named “Timeline”, its value the playhead’s time; ← and → step it a second (Shift: 10). Clips, markers and a new clip’s ends are focusable inside it; see [Timeline](/docs/timeline).',
    "Shortcuts (on by default, on the whole window): Space or K play and pause, ← and → a second (Shift: 10), , and . a frame, ↑ and ↓ the previous and next clip, I and O a clip’s start and end, Q a quick clip, C annotate, M mute, F full screen, - and = zoom, Enter save, Esc let go. They’re ignored while typing in a field or with a menu open, and Space on a focused button presses that button (PlayerControls.jsx:548–620). Each bar listens on the whole window, so on this page they’re off in every example but Shortcuts, which turns them on only while focus is inside it.",
    "Tab order (measured, Default): Back 10 seconds, Previous frame, Play, Next frame, Forward 10 seconds, Mute, Playback speed, then the timeline (one stop, a slider) and each clip in it. Clip or Annotation come first, Settings, Stream and Full screen after the speed, when they’re shown.",
    "The Save clip card is a group named “Save clip” with a “Clip name” field; it doesn’t take focus, so frame keys go on moving the clip. After Save or Discard focus goes back to Clip (PlayerControls.jsx:440–445). The annotation card takes focus in its note, and returns it to Annotation when it closes (PlayerControls.jsx:526–531).",
    "Narrow: under 1240px Clip and Annotation become icons, named by `aria-label`, with their name and key in the tooltip; at 1240px and wider the key cap is part of the button’s text, so its name reads “Clip I”. Under about 450px the cut-off buttons stay in the tab order and work from the keyboard (on the 390 phone, Settings is clipped to a 14px column, yet Enter opens its sheet) but can’t be seen or pressed. See Defects.",
    'Measured with axe-core (wcag2a, wcag2aa, wcag21aa, best-practice) on this page at 1440×900 and 390×844, light and dark: the same two in all four. `nested-interactive` (serious, 5 nodes): the timeline is a `role="slider"` with focusable clips inside it, a [Timeline](/docs/timeline) matter. `landmark-unique` (moderate): every bar is a region named “Player controls”, which only matters with several on a page, as here. One `color-contrast` check incomplete at 390 dark (cut-off text). Not checked with a screen reader.',
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "barBg",
          kind: "component",
          component: "Player",
          controls:
            "The bar. The app puts the player’s column on it too (PlaylistWorkspace.jsx:473, CodingPage.jsx:959).",
          from: "`colorBgLayout`; the theme sets `colorBgContainer` in light and the sidebar’s colour (Menu’s `darkItemBg`) in dark (theme.js:316–318)",
        },
        {
          name: "barBorderColor",
          kind: "component",
          component: "Player",
          controls: "The line along the bar’s top.",
          from: "`colorSplit`; `rgba(0, 0, 0, 0.08)` in light (theme.js:319)",
        },
        {
          name: "clipSelectedBorderColor",
          kind: "component",
          component: "Player",
          controls:
            "Clip’s and Annotation’s outline while pressed (`--player-active-border`), as well as a picked clip’s.",
          from: "`colorText`",
        },
        {
          name: "cardBg",
          kind: "component",
          component: "Player",
          controls: "The Save clip card and the annotation card.",
          from: "`colorBgElevated`",
        },
        {
          name: "toolActiveBg",
          kind: "component",
          component: "Player",
          controls: "The picked drawing tool in the annotation card.",
          from: "`colorFillSecondary`",
        },
        {
          name: "colorSplit",
          kind: "global",
          controls: "The dividers after the tools and before the options.",
        },
        {
          name: "colorText",
          kind: "global",
          controls: "The current time and the buttons’ text.",
        },
        {
          name: "colorTextSecondary",
          kind: "global",
          controls: "The length after the time (“/ 2:00”).",
        },
        {
          name: "colorPrimary",
          kind: "global",
          controls: "Play’s fill (antd’s primary circle button).",
        },
      ],
    },
    {
      group: "Shape and depth",
      items: [
        {
          name: "cardBorderRadius",
          kind: "component",
          component: "Player",
          controls: "The cards’ corners.",
          from: "12, Prism’s `borderRadiusXL`",
        },
        {
          name: "boxShadowSecondary",
          kind: "global",
          controls: "The cards’ shadow and 1px outline.",
        },
      ],
    },
    {
      group: "Type",
      items: [
        {
          name: "fontFamily",
          kind: "global",
          controls: "All its text.",
        },
        {
          name: "fontWeightNormal",
          kind: "global",
          controls: "All its text, the time included (14px, tabular figures).",
        },
      ],
    },
  ],

  related: [
    {
      slug: "timeline",
      when: "The bar’s lower row on its own: clips, markers and the playhead, without the buttons.",
    },
    {
      slug: "media-card",
      when: "A clip in the playlist beside the player: picked there, it opens here in clip mode.",
    },
    {
      slug: "dropdown",
      when: "What the speed, Settings and Stream buttons open.",
    },
    {
      slug: "tooltip",
      when: "Names each icon button and its key.",
    },
  ],

  sources: [
    "src/components/Player/PlayerControls.jsx (header comment :32–37, thresholds :41–47, props JSDoc :84–143, keys :548–625, render :662–887)",
    "src/components/Player/usePlayer.js, SaveClipCard.jsx, AnnotationCard.jsx, Annotator.jsx, SizeControl.jsx, HoldControl.jsx, Player.css",
    "src/components/Transport/Transport.jsx; src/components/Timeline/Timeline.jsx (typedefs, the slider :566–589)",
    "src/components/playerTokens.js and src/theme.js:296 applyCustomComponents (Player tokens)",
    "src/stories/PlayerControls.stories.jsx (Playground, AllVariants), src/stories/MediaTransport.stories.jsx",
    "Call sites: src/app/(code)/playlist/PlaylistWorkspace.jsx:486, src/app/(code)/coding/[matchId]/CodingPage.jsx:960",
    "Measured: Playwright on /docs/player-controls at 1440×900 and 390×844, light and dark; axe-core.",
  ],
  conflicts: [
    "There is no Comment button in the bar: its tools are Annotation (clip mode) and Clip (full match). A note is posted from the annotation card (PlayerControls.jsx:678–700).",
    "`SizeControl` and `HoldControl` aren’t in the bar’s options; they’re in the annotation card’s toolbar (AnnotationCard.jsx:299–301). The options are, in order: Zoom out, Zoom in, Mute, speed, Settings, Stream, Full screen (PlayerControls.jsx:719–793).",
    "The stories’ comment says I lays a 10-second clip; the code lays 2 seconds (`defaultClip`, PlayerControls.jsx:53). Documented as the code has it.",
  ],
  guessed: [
    "Treating the presence of `onClipCreate`, `onAnnotationCreate`, `streams`, `settingsMenu` and the `usePlayer()` handlers, and the bar’s own width, as variant axes: each changes what the bar shows; the code has no `variant` prop.",
    "The Shortcuts example turns them on only while focus is inside the bar. No call site does this (each page has one bar, with the default); it follows the JSDoc’s advice for several bars on a page, so this page’s examples don’t all take Space and the arrows.",
    "The examples run on `useFakePlayer`, defined at the foot of Default.jsx so its source is in Default’s Code tab and in Copy page (the docs can’t show a helper file of its own): the time moves on a timer while playing, as there’s no sample video in the repo (the stories and the app stream one from Wikimedia). It returns `usePlayer()`’s shape without `videoRef` and full screen.",
    "Annotation button uses an empty `<video>` in a 16:9 black box for `videoRef`, so there’s something to draw on.",
  ],
  defects: [
    "Under about 450px (Default; 539px with Clip, 657px with Streams) the bar stops shedding and cuts off instead: on the 356px phone stage the time, Clip, Mute and speed are clipped to 14px columns either side of the transport, and the hidden buttons stay focusable. Measured: Playwright, 390×844, bar 324px wide. Smallest fix: under 640px or so, drop the ±10s labels to icons, or move the options into one More menu and put the time on the timeline’s row.",
    "−10s, −1s, +1s and +10s show “−10s” but are named “Back 10 seconds” (Transport.jsx:50–51, 67–68): speech input users saying what they see (“click minus ten s”) won’t match the name (WCAG 2.5.3 Label in Name, level A; axe’s rule for it is experimental, so it didn’t flag them), and they have no tooltip to say what they do or their key. Belongs to Transport (src/components/Transport).",
    "The Save clip card doesn’t narrow: 390px wide, it runs past both sides of a narrower bar, 17px each side on the 390 phone (Player.css:117–141).",
    "Every bar is a region named “Player controls” (PlayerControls.jsx:666), and the component takes no `aria-label` (nor passes other props on), so a page with several can’t tell them apart: axe’s `landmark-unique`. Smallest fix: an `aria-label` prop, defaulting to “Player controls”.",
    'The timeline row is a `role="slider"` that contains focusable clip buttons (Timeline.jsx:566, 785): axe’s `nested-interactive` (serious), once per bar with clips. Belongs to [Timeline](/docs/timeline); listed here as every bar shows it.',
  ],
};

export default entry;
