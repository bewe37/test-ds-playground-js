import { useEffect, useState } from 'react';
import { fn } from 'storybook/test';
import { Flex, Typography, theme as antdTheme } from 'antd';
import { PlaylistPanel } from '../components/PlaylistPanel';
import breakdown from './assets/clips/breakdown.jpg';
import lineout from './assets/clips/lineout.jpg';
import maul from './assets/clips/maul.jpg';
import referee from './assets/clips/referee.jpg';
import scrum from './assets/clips/scrum.jpg';
import stadium from './assets/clips/stadium.jpg';

const match = 'South Africa vs New Zealand';
const people = {
  amy: { name: 'Amy Clarke' },
  jm: { name: 'John McGinn' },
  sk: { name: 'Siya Kolisi' },
  rp: { name: 'Rassie Pienaar' },
};
const first = '1st half';
const second = '2nd half';

// What an opened clip shows: Figma's caption and comments for the Kolisi carry.
const kolisi = {
  caption: "Kolisi carries off the ruck and draws two defenders, but Savea's counter-ruck slows the ball. Watch the 12 set the press early on the short side.",
  addedBy: 'Bryan',
  addedAt: '2m ago',
  comments: [
    {
      id: 'm1',
      author: { name: 'Jordan M.' },
      posted: '1h',
      time: '0:01',
      text: 'Second defender commits too early — that’s the gap.',
      reactions: [{ emoji: '😃', count: 2 }],
    },
    { id: 'm2', author: { name: 'Aiden K.' }, posted: '40m', time: '0:03', text: 'Agree. Use this in Tuesday’s review.' },
  ],
};

const clips = [
  {
    id: 'c1',
    title: 'Kick-off receipt',
    match,
    time: '0:12',
    period: first,
    duration: '0:10',
    thumbnail: referee.src,
    angles: ['Primary', 'TX'],
    commenters: [people.amy, people.jm],
  },
  {
    id: 'c2',
    title: 'Lineout steal',
    match,
    time: '12:05',
    period: first,
    duration: '0:14',
    thumbnail: lineout.src,
    angles: ['Primary', 'TX', 'Wide', 'Tight'],
    commenters: [people.sk],
  },
  {
    id: 'c3',
    title: 'Kolisi carry, short-side press',
    match,
    time: '39:47',
    period: first,
    duration: '0:22',
    thumbnail: stadium.src,
    angles: ['Primary'],
    commenters: [people.amy, people.jm, people.sk, people.rp],
    ...kolisi,
  },
  { id: 'c4', title: 'Scrum penalty', match, time: '41:25', period: second, duration: '0:09', thumbnail: scrum.src, angles: ['Primary', 'Wide', 'Tight'] },
  {
    id: 'c5',
    title: 'Breakdown turnover',
    match,
    time: '44:09',
    period: second,
    duration: '0:12',
    thumbnail: breakdown.src,
    angles: ['Primary', 'TX'],
    commenters: [people.rp],
  },
  { id: 'c6', title: 'Box kick chase', match, time: '55:13', period: second, duration: '0:16', thumbnail: referee.src, angles: ['Primary', 'Wide'] },
  {
    id: 'c7',
    title: 'Maul try',
    match,
    time: '61:47',
    period: second,
    duration: '0:31',
    thumbnail: maul.src,
    angles: ['Primary', 'TX', 'Wide', 'Tight'],
    commenters: [people.jm, people.sk],
  },
  { id: 'c8', title: 'Yellow card review', match, time: '66:24', period: second, duration: '1:04', thumbnail: referee.src, angles: ['Primary', 'TX'] },
  {
    id: 'c9',
    title: 'Final-minute lineout',
    match,
    time: '79:40',
    period: second,
    duration: '0:18',
    thumbnail: lineout.src,
    angles: ['Primary', 'Wide'],
    commenters: [people.amy],
  },
  { id: 'c10', title: 'Untitled clip', match, time: '80:02', period: second, duration: '0:10' },
];

const playlists = [
  { id: 'p1', name: 'Defence review', clipCount: 12 },
  { id: 'p2', name: 'Tuesday team meeting', clipCount: 8, shared: true },
  { id: 'p3', name: 'Lineout analysis', clipCount: 5 },
  { id: 'p4', name: 'New Playlist', current: true },
];

const MB = 1e6;

// Figma's export (Code V1 flow 4): two clips done or under way, one queued.
const exportingJob = {
  id: 'job-exporting',
  summary: '1080p · Auto · 12 Mbps',
  files: [
    { id: 'f1', clipId: 'c1', clipTitle: 'Kick-off receipt', angle: 'Primary', status: 'ready', size: 98 * MB },
    { id: 'f2', clipId: 'c1', clipTitle: 'Kick-off receipt', angle: 'TX', status: 'ready', size: 96 * MB },
    { id: 'f3', clipId: 'c3', clipTitle: 'Kolisi carry, short-side press', angle: 'Primary', status: 'exporting', progress: 35 },
    { id: 'f4', clipId: 'c3', clipTitle: 'Kolisi carry, short-side press', angle: 'TX', status: 'queued' },
    { id: 'f5', clipId: 'c4', clipTitle: 'Scrum penalty', angle: 'Primary', status: 'queued' },
  ],
};

const readyJob = {
  ...exportingJob,
  id: 'job-ready',
  files: exportingJob.files.map((file, i) => ({ ...file, status: 'ready', progress: undefined, size: [98, 96, 101, 99, 92][i] * MB })),
};

// An export from the selection bar, as the app would start it: a file per clip and angle, queued.
function startExport(clips, ids, { angles, resolution, bitrate }) {
  const files = clips
    .filter((clip) => ids.includes(clip.id))
    .flatMap((clip) =>
      (angles[clip.id]?.length ? angles[clip.id] : ['Primary']).map((angle) => ({
        id: `${clip.id}-${angle}`,
        clipId: clip.id,
        clipTitle: clip.title,
        angle,
        status: 'queued',
      })),
    );
  const rate = bitrate === 'auto' ? 'Auto · 12 Mbps' : `${bitrate} Mbps`;
  const summary = `${resolution === '4k' ? '4K' : resolution} · ${rate}`;
  return { id: `job-${Date.now()}`, live: true, summary, files };
}

// One step of a live export: the file under way gains a little, or the next queued one starts.
function advance(job) {
  const files = [...job.files];
  const i = files.findIndex((file) => file.status === 'exporting');
  if (i === -1) {
    const next = files.findIndex((file) => file.status === 'queued');
    files[next] = { ...files[next], status: 'exporting', progress: 0 };
  } else {
    const progress = Math.min(100, files[i].progress + 9);
    files[i] = progress < 100 ? { ...files[i], progress } : { ...files[i], status: 'ready', progress: undefined, size: (88 + ((i * 7) % 24)) * MB };
  }
  return { ...job, files };
}

// Runs exports started from the story; the fixed ones in All Variants stay as they are.
function useExport(initialJob) {
  const [job, setJob] = useState(initialJob ?? null);
  useEffect(() => {
    if (!job?.live || !job.files.some((file) => ['queued', 'exporting'].includes(file.status))) return undefined;
    const timer = setTimeout(() => setJob((current) => (current?.id === job.id ? advance(current) : current)), 120);
    return () => clearTimeout(timer);
  }, [job]);
  return [job, setJob];
}

// Plays, checks, reorders, moves, deletes and exports like the app would, and still reports each
// action. Moving or deleting takes the clips out of this playlist; Undo puts them back where they
// were. Exporting runs a pretend export, a file at a time; Download all just closes the toast (no URLs).
function StatefulPanel({
  clips: initialClips,
  playingId: initialPlaying,
  defaultSelectedIds,
  autoplay: initialAutoplay,
  exportJob: initialJob,
  onPlay,
  onReorder,
  onAutoplayChange,
  onSelectionAction,
  onExportCancel,
  onExportDismiss,
  onComment,
  onReact,
  onCommentAction,
  onCaptionChange,
  ...args
}) {
  const [clipsInOrder, setClipsInOrder] = useState(initialClips);
  const [playingId, setPlayingId] = useState(initialPlaying);
  const [autoplay, setAutoplay] = useState(initialAutoplay);
  const [exportJob, setExportJob] = useExport(initialJob);
  // Comments are added, reacted to and deleted in place, as the app would after saving them.
  const updateComments = (clip, change) => setClipsInOrder((all) => all.map((c) => (c.id === clip.id ? { ...c, comments: change(c.comments ?? []) } : c)));
  return (
    <PlaylistPanel
      {...args}
      key={(defaultSelectedIds ?? []).join()}
      clips={clipsInOrder}
      onReorder={(ids, clip) => {
        setClipsInOrder(ids.map((id) => clipsInOrder.find((c) => c.id === id)));
        onReorder(ids, clip);
      }}
      onSelectionAction={(action, ids, details) => {
        onSelectionAction(action, ids, details);
        if (action === 'export') setExportJob(startExport(clipsInOrder, ids, details));
        if (action !== 'move' && action !== 'delete') return undefined;
        const before = clipsInOrder;
        setClipsInOrder(before.filter((clip) => !ids.includes(clip.id)));
        return () => setClipsInOrder(before);
      }}
      exportJob={exportJob}
      onExportCancel={() => {
        setExportJob(null);
        onExportCancel();
      }}
      onExportDismiss={() => {
        setExportJob(null);
        onExportDismiss();
      }}
      // Written in place: kept, as the app would once it's saved.
      onCaptionChange={(clip, caption) => {
        setClipsInOrder((all) => all.map((c) => (c.id === clip.id ? { ...c, caption: caption || undefined } : c)));
        onCaptionChange(clip, caption);
      }}
      onComment={(clip, comment) => {
        updateComments(clip, (comments) => [...comments, { id: `m${Date.now()}`, author: args.user, posted: 'now', ...comment }]);
        onComment(clip, comment);
      }}
      onReact={(clip, comment, emoji) => {
        updateComments(clip, (comments) =>
          comments.map((m) => {
            if (m.id !== comment.id) return m;
            const mine = m.reactions?.find((r) => r.emoji === emoji)?.mine;
            const others = (m.reactions ?? []).filter((r) => r.emoji !== emoji);
            const current = m.reactions?.find((r) => r.emoji === emoji)?.count ?? 0;
            const count = current + (mine ? -1 : 1);
            return { ...m, reactions: count ? [...others, { emoji, count, mine: !mine }] : others };
          }),
        );
        onReact(clip, comment, emoji);
      }}
      onCommentAction={(key, comment, clip) => {
        if (key === 'delete') updateComments(clip, (comments) => comments.filter((m) => m.id !== comment.id));
        onCommentAction(key, comment, clip);
      }}
      defaultSelectedIds={defaultSelectedIds}
      playingId={playingId}
      autoplay={autoplay}
      onPlay={(clip) => {
        setPlayingId(clip.id);
        onPlay(clip);
      }}
      onAutoplayChange={(value) => {
        setAutoplay(value);
        onAutoplayChange(value);
      }}
    />
  );
}

const meta = {
  title: 'Prism/Media/Playlist Panel',
  component: PlaylistPanel,
  parameters: { layout: 'fullscreen' },
  args: {
    title: 'New Playlist',
    clips,
    playingId: 'c3',
    autoplay: false,
    playlists,
    doneDuration: 6000,
    width: 520,
    onPlay: fn(),
    onSelectedIdsChange: fn(),
    onSelectionAction: fn(),
    onReorder: fn(),
    onClipAction: fn(),
    onBack: fn(),
    onRename: fn(),
    onAutoplayChange: fn(),
    onExport: fn(),
    onShare: fn(),
    onExportCancel: fn(),
    user: { name: 'Grant Botha' },
    currentTime: '0:24',
    onOpenClipChange: fn(),
    onSeek: fn(),
    onComment: fn(),
    onReact: fn(),
    onCommentAction: fn(),
    onEditClip: fn(),
    onCaptionChange: fn(),
    onRenameClip: fn(),
    onExportDismiss: fn(),
    onExportDownload: fn(),
  },
  argTypes: {
    width: { control: { type: 'range', min: 280, max: 640, step: 8 }, description: 'Width of the box the panel fills (story only).' },
    clips: { control: false },
    playlists: { control: false },
    user: { control: false },
    exportJob: { control: false },
  },
};
export default meta;

// Check clips to bring up the selection bar; its actions move, export and delete them, with Undo.
// Double-click a clip to open it: its comments can be added to, reacted to and deleted.
// Exporting runs a pretend export in the toast at the bottom.
export const Playground = {
  render: ({ width, ...args }) => (
    <div style={{ width, height: '100vh' }}>
      <StatefulPanel {...args} />
    </div>
  ),
};

const selection = ['c1', 'c3', 'c4'];

// Each opens its state once rendered: the bar's button, then any choice inside (see play below).
const variants = [
  { label: 'Default', args: {} },
  { label: 'Selected', args: { defaultSelectedIds: selection } },
  { label: 'Move', args: { defaultSelectedIds: selection }, steps: ['Move to playlist'] },
  { label: 'Export: all angles', args: { defaultSelectedIds: selection }, steps: ['Export'] },
  { label: 'Export: per clip', args: { defaultSelectedIds: selection }, steps: ['Export', 'Per Clip'] },
  { label: 'Delete', args: { defaultSelectedIds: selection }, steps: ['Delete'] },
  // Stays up rather than timing out.
  { label: 'Done', args: { defaultSelectedIds: selection, doneDuration: Infinity }, steps: ['Move to playlist', 'Tuesday team meeting'] },
  { label: 'Exporting', args: { exportJob: exportingJob } },
  { label: 'Exporting: details', args: { exportJob: exportingJob }, steps: ['Details'] },
  { label: 'Export ready', args: { exportJob: readyJob } },
  { label: 'Export ready: files', args: { exportJob: readyJob }, steps: ['Files'] },
  { label: 'Clip open', args: { defaultOpenClipId: 'c3' } },
  { label: 'Clip open: no comments', args: { defaultOpenClipId: 'c4' } },
  { label: 'Narrow', width: 360, args: {} },
  { label: 'Empty', args: { clips: [], playingId: undefined } },
];

export const AllVariants = {
  render: function Render(args) {
    const { token } = antdTheme.useToken();
    return (
      <Flex wrap gap="large" style={{ padding: token.padding }}>
        {variants.map(({ label, width = 480, args: variantArgs }) => (
          <Flex key={label} vertical gap="small" data-variant={label}>
            <Typography.Text type="secondary">{label}</Typography.Text>
            <div style={{ width, height: 600, border: `${token.lineWidth}px solid ${token.colorBorderSecondary}`, overflow: 'hidden' }}>
              <StatefulPanel {...args} {...variantArgs} />
            </div>
          </Flex>
        ))}
      </Flex>
    );
  },
  // Clicks with element.click(), which a real click's pointerdown doesn't precede, so opening one
  // panel's popover doesn't close another's.
  play: async ({ canvasElement }) => {
    for (const { label, steps = [] } of variants) {
      const panel = canvasElement.querySelector(`[data-variant="${label}"]`);
      for (const step of steps) {
        await new Promise((resolve) => setTimeout(resolve, 50));
        const target = [...panel.querySelectorAll('button, label, [role="radio"]')].find(
          (el) => el.getAttribute('aria-label') === step || el.textContent.trim().startsWith(step),
        );
        target?.click();
      }
    }
  },
};
