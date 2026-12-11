import { useRef, useState } from 'react';
import { fn } from 'storybook/test';
import { Flex, Typography, theme as antdTheme } from 'antd';
import { PlayerControls, PlayerHeader, usePlayer } from '../components/Player';
import { toSeconds } from '../components/PlaylistPanel/labels';

// Any web video plays here; set `src` to try real match footage. The default is Big Buck Bunny
// (Blender Foundation, CC BY 3.0) from Wikimedia Commons, in VP9, which every browser can play.
const sampleVideo = 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.360p.vp9.webm';

const streams = [
  { key: 's1', label: 'Stream 1' },
  { key: 's2', label: 'Stream 2' },
  { key: 's3', label: 'Tactical' },
];

const matches = [
  { key: 'm1', label: 'Springboks vs New Zealand · Sep 18, 2026' },
  { key: 'm2', label: 'Springboks vs Ireland · Sep 27, 2026' },
];

const settingsMenu = {
  items: [
    { key: 'quality', label: 'Quality', children: ['Auto', '1080p', '720p', '360p'].map((q) => ({ key: `quality:${q}`, label: q })) },
    { key: 'shortcuts', label: 'Keyboard shortcuts' },
  ],
};

// Authors' fills (Figma: the marker blue, Cyan 4 and Orange 5), resolved for the mode.
function useAuthorColors() {
  const { token } = antdTheme.useToken();
  return { jm: undefined, ak: token.cyan4, bw: token.orange5 };
}

// A posted annotation, as the timeline shows it: a marker in the annotator's colour, with the drawing
// and hold kept for when the video's on its frame.
const markerFields = ({ text, voice, shapes, hold }) => ({
  note: text,
  drawing: shapes.length > 0,
  text: text ?? (voice ? 'Voice note' : 'Drawing'),
  shapes,
  voice,
  hold,
});
const toMarker =
  (color) =>
  ({ time, ...posted }) => ({
    id: `a${Date.now()}`,
    time,
    initials: 'GB',
    color,
    ...markerFields(posted),
    // Yours, so it can be changed and deleted.
    editable: true,
  });

const annotationsAt = (colors, times) => [
  { id: 'a1', time: times[0], initials: 'JM', drawing: true, text: 'Watch the second defender commit early.' },
  { id: 'a2', time: times[1], initials: 'AK', color: colors.ak, text: 'Good line speed here.' },
  { id: 'a3', time: times[2], initials: 'BW', color: colors.bw, drawing: true, text: '12 is set wide before the ruck forms…' },
  { id: 'a4', time: times[3], initials: 'JM', text: 'Use this one in Tuesday’s review.' },
];

const meta = {
  title: 'Prism/Media/Player Controls',
  component: PlayerControls,
  parameters: { layout: 'fullscreen' },
  args: {
    span: 60,
    shortcuts: true,
    onAnnotationClick: fn(),
    onSelectedClipChange: fn(),
  },
  argTypes: {
    span: { control: { type: 'range', min: 20, max: 300, step: 10 } },
    mode: { control: false },
  },
};
export default meta;

// The bars around a real video. Full match: play, scrub, step, and clip (I lays a 10-second clip from
// the playhead; drag either end, or step it a frame at a time with , and ., then name it). Zoom with
// - and =, or Ctrl/⌘ + scroll. Double-click a clip, or switch to Clip, to open it: there it's
// annotated (C), and plays only itself.
function StatefulPlayer({ src, ...args }) {
  const videoRef = useRef(null);
  const frameRef = useRef(null);
  const player = usePlayer(videoRef, { fullscreenRef: frameRef });
  const colors = useAuthorColors();
  const { token } = antdTheme.useToken();
  const [clips, setClips] = useState([
    { id: 'c1', start: 8, end: 19, index: 1, title: 'Lineout steal' },
    { id: 'c2', start: 31, end: 40, index: 2, title: 'Turnover at the ruck' },
    { id: 'c3', start: 46, end: 58, index: 3, title: 'Kolisi carry' },
  ]);
  const [mode, setMode] = useState('match');
  const [openId, setOpenId] = useState('c3');
  const [selectedId, setSelectedId] = useState(null);
  // The team's notes and one of yours (GB). Here you can delete any of them (pick one on the timeline,
  // then Delete), as a playlist's owner could; the app decides that per note, with `editable`.
  const [annotations, setAnnotations] = useState(() => [
    ...annotationsAt(colors, [47, 49.5, 53, 56]).map((a) => ({ ...a, editable: true })),
    { id: 'a5', time: 51, initials: 'GB', color: token.purple5, text: 'Track the 9 off the back of the ruck.', editable: true },
  ]);
  const [stream, setStream] = useState('s1');
  const [match, setMatch] = useState('m1');
  const open = clips.find((c) => c.id === openId) ?? clips[0];
  return (
    <div ref={frameRef} style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#000' }}>
      {/* Clip opens the picked clip, or the last one opened. */}
      <PlayerHeader
        mode={mode}
        onModeChange={(next) => {
          if (next === 'clip' && selectedId) setOpenId(selectedId);
          setMode(next);
        }}
        clipDisabled={!clips.length}
        matches={matches}
        match={match}
        onMatchChange={setMatch}
      />
      <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
        <video
          ref={videoRef}
          src={src}
          preload="metadata"
          playsInline
          onClick={player.onPlayPause}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </div>
      <PlayerControls
        {...player}
        {...args}
        mode={mode}
        clip={open}
        clips={clips}
        onSelectedClipChange={setSelectedId}
        onClipCreate={({ start, end, title }) =>
          setClips((list) => [...list, { id: `c${Date.now()}`, start, end, index: list.length + 1, title }].sort((a, b) => a.start - b.start))
        }
        onClipChange={(changed) => setClips((list) => list.map((c) => (c.id === changed.id ? changed : c)).sort((a, b) => a.start - b.start))}
        onClipOpen={(clip) => {
          setOpenId(clip.id);
          setMode('clip');
        }}
        annotations={annotations}
        user={{ name: 'Grant Botha' }}
        onAnnotationCreate={(annotation) => setAnnotations((list) => [...list, toMarker(token.purple5)(annotation)])}
        onAnnotationChange={(changed) => setAnnotations((list) => list.map((a) => (a.id === changed.id ? { ...a, ...markerFields(changed) } : a)))}
        onAnnotationDelete={(deleted) => setAnnotations((list) => list.filter((a) => a.id !== deleted.id))}
        streams={streams}
        stream={stream}
        onStreamChange={setStream}
        settingsMenu={settingsMenu}
      />
    </div>
  );
}

export const Playground = {
  args: { src: sampleVideo },
  argTypes: { src: { control: 'text' } },
  render: (args) => <StatefulPlayer {...args} />,
};

// Figma's states, without a video: the times are fixed, as in the design (40:11 of 1:25:00).
const t = toSeconds;
const clip3 = { id: 'c3', start: t('39:47'), end: t('39:57'), index: 3, title: 'Kolisi carry' };
const still = {
  duration: t('1:25:00'),
  playing: false,
  onSeek: fn(),
  onPlayPause: fn(),
  onPause: fn(),
  onStep: fn(),
  onMutedChange: fn(),
  onRateChange: fn(),
  onFullscreenChange: fn(),
  onClipCreate: fn(),
  onAnnotationCreate: fn(),
};

const variants = (colors) => {
  const inClip = annotationsAt(colors, [t('39:48'), t('39:50'), t('39:53'), t('39:55')]);
  return [
    { group: 'Full match', label: 'Empty', props: { currentTime: t('40:11'), clips: [] } },
    { group: 'Full match', label: 'Default', props: { currentTime: t('40:11'), clips: [clip3] } },
    { group: 'Full match', label: 'Playing in clip', props: { currentTime: t('39:53'), playing: true, clips: [clip3] } },
    { group: 'Full match', label: 'Clip selected', props: { currentTime: t('39:47'), clips: [clip3], defaultSelectedClipId: 'c3' } },
    {
      group: 'Full match',
      label: 'Clipping',
      room: true,
      props: { currentTime: t('40:05'), clips: [clip3], defaultDraft: { start: t('40:01'), end: t('40:11') } },
    },
    { group: 'Clip', label: 'Clip', props: { mode: 'clip', clip: clip3, currentTime: t('39:51') } },
    { group: 'Clip', label: 'Annotations', props: { mode: 'clip', clip: clip3, currentTime: t('39:51'), annotations: inClip } },
    { group: 'Clip', label: 'Annotation hover', focus: 'a3', props: { mode: 'clip', clip: clip3, currentTime: t('39:51'), annotations: inClip } },
  ];
};

export const AllVariants = {
  render: function Render(args) {
    const { token } = antdTheme.useToken();
    const colors = useAuthorColors();
    return (
      <Flex vertical gap="large" style={{ padding: token.padding }}>
        {variants(colors).map(({ group, label, room, props }) => (
          <Flex key={label} vertical gap="small" data-variant={label}>
            <Typography.Text type="secondary">
              {group} · {label}
            </Typography.Text>
            {/* Room above for the clipping hint or the Save clip card, which float over whatever is there. */}
            <div style={{ paddingTop: room ? 72 : 0 }}>
              <PlayerControls {...args} {...still} {...props} shortcuts={false} streams={streams} stream="s1" settingsMenu={settingsMenu} />
            </div>
          </Flex>
        ))}
      </Flex>
    );
  },
  // Annotation hover: focus its marker, which rings it and shows its comment, as hovering does.
  play: async ({ canvasElement }) => {
    for (const { label, focus } of variants({})) {
      if (!focus) continue;
      const marker = canvasElement.querySelector(`[data-variant="${label}"] [data-annotation="${focus}"]`);
      marker?.focus();
    }
  },
};
