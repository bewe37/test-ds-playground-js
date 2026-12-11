import { useState } from 'react';
import { fn } from 'storybook/test';
import { Flex, Typography, theme as antdTheme } from 'antd';
import { Timeline } from '../components/Timeline';

// Prism "Player / Timeline" on its own: the ruler, the clip track, annotation markers and the playhead.
// It only reports what's pressed and dragged (onSeek, onClipSelect, onPan…); whoever holds it owns the
// time and the window. PlayerControls is one such owner; these stories keep that state themselves.

const meta = {
  title: 'Prism/Media/Timeline',
  component: Timeline,
  parameters: { layout: 'padded' },
  args: { onClipOpen: fn(), onAnnotationClick: fn() },
};
export default meta;

const FRAME = 1 / 25;

// Overlapping clips, so the track takes lanes and a stack.
const matchClips = [
  { id: 'c1', start: 8, end: 19, index: 1, title: 'Lineout steal' },
  { id: 'c2', start: 14, end: 26, index: 2, title: 'Maul drive' },
  { id: 'c3', start: 31, end: 40, index: 3, title: 'Turnover at the ruck' },
  { id: 'c4', start: 46, end: 58, index: 4, title: 'Kolisi carry' },
  { id: 'c5', start: 70, end: 81, index: 5, title: 'Box kick chase' },
];

function useAuthors() {
  const { token } = antdTheme.useToken();
  return [
    { id: 'a1', time: 141, initials: 'JM', color: token.cyan6, drawing: true, text: 'Second defender commits too early.' },
    { id: 'a2', time: 143.5, initials: 'AK', color: token.purple6, text: 'Good line speed here.' },
    { id: 'a3', time: 147, initials: 'BW', color: token.orange6, text: '12 is set wide before the ruck forms…', editable: true },
    { id: 'a4', time: 152, initials: 'GB', color: token.magenta6, text: 'Track the 9 off the back of the ruck.', editable: true },
  ];
}

// On the player bar's background, at the width it has there.
function Bar({ caption, children }) {
  const { token } = antdTheme.useToken();
  return (
    <Flex vertical gap={8}>
      {caption && <Typography.Text type="secondary">{caption}</Typography.Text>}
      <div style={{ padding: '8px 16px 16px', background: token.colorBgLayout, borderRadius: token.borderRadius }}>{children}</div>
    </Flex>
  );
}

// The full match: scrub, pick a clip (its ends go live), double-click to open, swipe sideways to pan,
// and the strip underneath shows the whole match.
function MatchTimeline(args) {
  const [time, setTime] = useState(20);
  const [start, setStart] = useState(0);
  const [clips, setClips] = useState(matchClips);
  const [picked, setPicked] = useState(null);
  const duration = 600;
  const span = 60;
  return (
    <Timeline
      {...args}
      currentTime={time}
      duration={duration}
      start={start}
      span={span}
      minTick={FRAME}
      frame={FRAME}
      startRange={[0, duration - span]}
      clips={clips}
      annotations={[]}
      selectedClipId={picked}
      onSeek={setTime}
      onClipSelect={(clip) => {
        setPicked((id) => (id === clip.id ? null : clip.id));
        setTime(clip.start);
      }}
      onClipEdge={(id, edge, at) => setClips((all) => all.map((c) => (c.id === id ? { ...c, [edge]: at } : c)))}
      onTrackPress={() => setPicked(null)}
      onPan={(seconds) => setStart((s) => Math.max(0, Math.min(duration - span, s + seconds)))}
      overview
    />
  );
}

// A clip, with its annotations: times count from the clip's start. Pick a marker to stop on it (its
// initials join the playhead); right-click one of yours, or press Delete on it, to remove it.
function ClipTimeline(args) {
  const clip = { id: 'c3', start: 140, end: 162, index: 3, title: 'Kolisi carry, short-side press' };
  const [time, setTime] = useState(140);
  const authors = useAuthors();
  const [annotations, setAnnotations] = useState(authors);
  const on = annotations.find((a) => Math.round(a.time * 25) === Math.round(time * 25));
  return (
    <Timeline
      {...args}
      currentTime={time}
      duration={600}
      start={137}
      span={28}
      origin={clip.start}
      minTick={FRAME}
      frame={FRAME}
      clips={[clip]}
      selectedClipId={clip.id}
      editLength
      annotations={annotations}
      selectedAnnotationId={on?.id}
      onSeek={(t) => setTime(Math.min(clip.end, Math.max(clip.start, t)))}
      onAnnotationClick={(a) => {
        setTime(a.time);
        args.onAnnotationClick?.(a);
      }}
      onAnnotationDelete={(a) => setAnnotations((all) => all.filter((x) => x.id !== a.id))}
    />
  );
}

export const FullMatch = {
  render: (args) => (
    <Bar caption="Full match: overlapping clips take lanes; pick one to trim it, swipe sideways to pan.">
      <MatchTimeline {...args} />
    </Bar>
  ),
};

export const Clip = {
  render: (args) => (
    <Bar caption="A clip, with its annotations. Times count from the clip's start.">
      <ClipTimeline {...args} />
    </Bar>
  ),
};

// A new clip being set: green, with a handle at each end, the others stepping back.
export const NewClip = {
  render: function NewClipStory(args) {
    const [time, setTime] = useState(30);
    const [draft, setDraft] = useState({ start: 28, end: 38, edge: null });
    return (
      <Bar caption="A new clip being made: drag its ends or its body.">
        <Timeline
          {...args}
          currentTime={time}
          duration={600}
          start={0}
          span={60}
          minTick={FRAME}
          frame={FRAME}
          clips={matchClips}
          annotations={[]}
          draft={{ ...draft, label: `New clip · 0:${String(Math.round(draft.end - draft.start)).padStart(2, '0')}` }}
          onDraftEdge={(edge, at) => setDraft((d) => ({ ...d, [edge]: at, edge }))}
          onDraftMove={(start) => setDraft((d) => ({ start, end: start + (d.end - d.start), edge: 'move' }))}
          onSeek={(t) => setTime(Math.min(draft.end, Math.max(draft.start, t)))}
        />
      </Bar>
    );
  },
};
