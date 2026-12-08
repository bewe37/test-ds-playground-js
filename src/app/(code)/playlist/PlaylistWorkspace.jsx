'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input, message, Modal, theme as antdTheme } from 'antd';
import { AppShell } from '../../../components/AppShell';
import { PlayerControls, PlayerHeader, usePlayer } from '../../../components/Player';
import { useComponentTokens } from '../../../components/useComponentTokens';
import { PlaylistPanel } from '../../../components/PlaylistPanel';
import { avatarColor, countLabel, formatTime, initials, toSeconds } from '../../../components/PlaylistPanel/labels';
import { Sidebar, sidebarTopLine } from '../../../components/Sidebar';
import breakdown from '../../../stories/assets/clips/breakdown.jpg';
import lineout from '../../../stories/assets/clips/lineout.jpg';
import maul from '../../../stories/assets/clips/maul.jpg';
import referee from '../../../stories/assets/clips/referee.jpg';
import scrum from '../../../stories/assets/clips/scrum.jpg';
import stadium from '../../../stories/assets/clips/stadium.jpg';
import { bottomNavigation, navigation } from '../navigation';
import { useAccount } from '../useAccount';
import { useCarriedCollapsed, useMode, useNotifications, useSidebarCollapsed } from '../../providers';
import { fileHref, fileStore, useFile } from '../../../data/files';
import { matches as allMatches } from '../../../data/matches';
import './playlist.css';

// The playlist workspace, wired as the app will be: one list of clips (in playlist order, times in
// seconds of the match) feeds both the timeline and the panel, so they never disagree.
//   Full match: play, scrub and make clips (I / O / Q); picking one on the timeline picks it in the list.
//   Opening a clip (in the list, by double-clicking it on the timeline, or Clip in the header) puts the
//   player in clip mode on it and the panel on its details: annotate it (C), comment on it, step on.
//   The list's selection bar moves, deletes (with Undo) and exports; Autoplay runs on to the next clip.

// Any web video plays here. Big Buck Bunny (Blender Foundation, CC BY 3.0), 10:34, standing in for a match.
const video = 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.240p.vp9.webm';
const halfTime = 317;
// The playlist panel: 440px to begin with (the narrowest that keeps its commenters and its search and
// sort on one row), resizable from 360px (it adapts below 420px) to 640px.
const PANEL_WIDTH = 440;
const PANEL_MIN = 360;
const PANEL_MAX = 640;
const user = { name: 'Grant Botha' };
const match = 'Springboks vs New Zealand';

const people = {
  amy: { name: 'Amy Clarke' },
  jm: { name: 'John McGinn' },
  sk: { name: 'Siya Kolisi' },
  rp: { name: 'Rassie Pienaar' },
};

/** The playlist, in order. `start` and `end` are seconds of the match; comments' times are into the clip. */
const seedClips = [
  { id: 'c1', title: 'Kick-off receipt', start: 12, end: 22, thumbnail: referee.src, angles: ['Primary', 'TX'], commenters: [people.amy, people.jm] },
  { id: 'c2', title: 'Lineout steal', start: 65, end: 79, thumbnail: lineout.src, angles: ['Primary', 'TX', 'Wide', 'Tight'], commenters: [people.sk] },
  {
    id: 'c3',
    title: 'Kolisi carry, short-side press',
    start: 140,
    end: 162,
    thumbnail: stadium.src,
    angles: ['Primary'],
    commenters: [people.amy, people.jm, people.sk, people.rp],
    caption:
      "Kolisi carries off the ruck and draws two defenders, but Savea's counter-ruck slows the ball. Watch the 12 set the press early on the short side.",
    addedBy: 'Bryan',
    addedAt: '2m ago',
    // The team's notes, each pinned to a moment, so each is a marker on the clip's timeline too. Here any
    // of them can be changed or deleted, as the playlist's owner could.
    comments: [
      {
        id: 'm1',
        author: { name: 'Jordan M.' },
        posted: '1h',
        time: '0:01',
        at: 1,
        text: 'Second defender commits too early — that’s the gap.',
        reactions: [{ emoji: '😃', count: 2 }],
        shapes: [
          { id: 'm1-ring', tool: 'ellipse', color: '#FADB14', size: 'm', from: [760, 430], to: [980, 640] },
          { id: 'm1-arrow', tool: 'arrow', color: '#FADB14', size: 'm', from: [1240, 300], to: [1010, 470] },
        ],
        hold: { type: 'hold', seconds: 3 },
      },
      { id: 'm2', author: { name: 'Aiden K.' }, posted: '40m', time: '0:03', at: 3.5, text: 'Good line speed here. Use this in Tuesday’s review.' },
      { id: 'm3', author: { name: 'Ben Whitelock' }, posted: '25m', time: '0:07', at: 7, text: '12 is set wide before the ruck forms…' },
      { id: 'm4', author: user, posted: '10m', time: '0:12', at: 12, text: 'Track the 9 off the back of the ruck.' },
    ],
  },
  { id: 'c4', title: 'Scrum penalty', start: 205, end: 214, thumbnail: scrum.src, angles: ['Primary', 'Wide', 'Tight'] },
  { id: 'c5', title: 'Breakdown turnover', start: 268, end: 280, thumbnail: breakdown.src, angles: ['Primary', 'TX'], commenters: [people.rp] },
  { id: 'c6', title: 'Box kick chase', start: 330, end: 346, thumbnail: referee.src, angles: ['Primary', 'Wide'] },
  { id: 'c7', title: 'Maul try', start: 400, end: 431, thumbnail: maul.src, angles: ['Primary', 'TX', 'Wide', 'Tight'], commenters: [people.jm, people.sk] },
  { id: 'c8', title: 'Yellow card review', start: 470, end: 500, thumbnail: referee.src, angles: ['Primary', 'TX'] },
  { id: 'c9', title: 'Final-minute lineout', start: 590, end: 608, thumbnail: lineout.src, angles: ['Primary', 'Wide'], commenters: [people.amy] },
];

// Comments and annotations are one thing: a comment pinned to a moment (`time`, and `at`, its exact
// seconds into the clip) is a marker on the clip's timeline, in its author's colour, with its drawing
// and hold if it has them. So one posted from the player shows in the panel, and one written in the
// panel (pinned) shows on the timeline.
const toAnnotations = (clip, token) =>
  (clip?.comments ?? [])
    .filter((comment) => comment.time)
    .map((comment) => ({
      id: comment.id,
      time: clip.start + (comment.at ?? toSeconds(comment.time)),
      initials: initials(comment.author.name),
      color: avatarColor(token, comment.author.name),
      drawing: Boolean(comment.shapes?.length),
      text: comment.text ?? (comment.voice ? 'Voice note' : 'Drawing'),
      note: comment.text,
      voice: comment.voice,
      shapes: comment.shapes,
      hold: comment.hold,
      editable: true,
    }));

// What a comment keeps of an annotation posted or changed in the player.
const noteFields = ({ text, voice, shapes, hold }) => ({ text, voice, shapes, hold });

const matches = [
  { key: 'm1', label: `${match} · Sep 18, 2026` },
  { key: 'm2', label: 'Springboks vs Ireland · Sep 27, 2026' },
];
const matchDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
/** A match from the Matches page, as the player's match picker names it. */
const matchOption = (m) => ({ key: `match-${m.id}`, label: `${m.name} · ${matchDay.format(new Date(m.date))}` });
const streams = [
  { key: 's1', label: 'Stream 1' },
  { key: 's2', label: 'Stream 2' },
  { key: 's3', label: 'Tactical' },
];
const settingsMenu = {
  items: [
    { key: 'quality', label: 'Quality', children: ['Auto', '1080p', '720p', '360p'].map((q) => ({ key: `quality:${q}`, label: q })) },
    { key: 'shortcuts', label: 'Keyboard shortcuts' },
  ],
};
const playlists = [
  { id: 'p1', name: 'Defence review', clipCount: 12 },
  { id: 'p2', name: 'Tuesday team meeting', clipCount: 8, shared: true },
  { id: 'p3', name: 'Lineout analysis', clipCount: 5 },
  { id: 'p4', name: 'New Playlist', current: true },
];

// A pretend export, as the app would ask for it: a file per clip and angle. The Files page's store makes
// them, a step at a time, and keeps them there.
function startExport(clips, ids, { angles, resolution, bitrate }) {
  const files = clips
    .filter((clip) => ids.includes(clip.id))
    .flatMap((clip) =>
      (angles[clip.id]?.length ? angles[clip.id] : ['Primary']).map((angle) => ({
        id: `${clip.id}-${angle}`,
        clipId: clip.id,
        clipTitle: clip.title,
        angle,
        fileName: `${clip.title} (${angle}).mp4`,
        status: 'queued',
      })),
    );
  const rate = bitrate === 'auto' ? 'Auto · 12 Mbps' : `${bitrate} Mbps`;
  return { summary: `${resolution === '4k' ? '4K' : resolution} · ${rate}`, files };
}

/**
 * @param {object} [props]
 * @param {'default' | 'grouped'} [props.layout] Grouped: the sidebar, panel and player as separate rounded panels (a layout idea).
 * @param {boolean} [props.fresh] Just made with Create playlist: no clips yet.
 * @param {string} [props.name] A new playlist's name, as given when it was created.
 * @param {string} [props.matchId] The match (from the Matches page) a new playlist's clips come from.
 */
export function PlaylistWorkspace({ layout = 'default', fresh = false, name, matchId } = {}) {
  // A new playlist's match goes first in the player's match picker, picked.
  const chosen = useMemo(() => allMatches.find((m) => m.id === matchId), [matchId]);
  const matchOptions = useMemo(() => (chosen ? [matchOption(chosen), ...matches] : matches), [chosen]);
  const { mode: theme, setMode: setTheme } = useMode();
  const { token } = antdTheme.useToken();
  // The player's bar colour and edge, for the column it sits in and the panel's edge beside it.
  const playerTokens = useComponentTokens('Player');
  const videoRef = useRef(null);
  const frameRef = useRef(null);
  const player = usePlayer(videoRef, { fullscreenRef: frameRef });

  const router = useRouter();
  // The line the sidebar's logo row centres on: the panel's and the player's headers centre on it too.
  const topLine = sidebarTopLine(token);
  const [toast, toastHolder] = message.useMessage();
  // The workspace wants the room: the sidebar starts as its rail here.
  const [collapsed, setCollapsed] = useState(true);
  // Opened from a list, the sidebar closes (its own transition) rather than appearing closed.
  const shownCollapsed = useCarriedCollapsed(collapsed);
  // And it's the app's from then on: back on the lists the sidebar stays as it was left here (closed,
  // unless it was opened here), rather than springing open again.
  const { setCollapsed: setAppCollapsed } = useSidebarCollapsed();
  const account = useAccount();
  useEffect(() => {
    setAppCollapsed(collapsed);
  }, [collapsed, setAppCollapsed]);
  const [title, setTitle] = useState(name || 'New Playlist');
  // The playlist panel's width: its edge drags (or arrows) between these, double-click puts it back.
  const [panelWidth, setPanelWidth] = useState(PANEL_WIDTH);
  const [resizingPanel, setResizingPanel] = useState(false);
  const pageRef = useRef(null);
  // As wide as it may get: 640px, and never so wide the player gets less than its 640px.
  const panelMax = () => Math.max(PANEL_MIN, Math.min(PANEL_MAX, (pageRef.current?.clientWidth ?? Infinity) - 640));
  const setPanel = (width) => setPanelWidth(Math.round(Math.min(panelMax(), Math.max(PANEL_MIN, width))));
  const beginPanelResize = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const from = e.clientX;
    const start = panelWidth;
    e.currentTarget.setPointerCapture(e.pointerId);
    setResizingPanel(true);
    const move = (event) => setPanel(start + event.clientX - from);
    const end = () => {
      e.target.removeEventListener('pointermove', move);
      e.target.removeEventListener('pointerup', end);
      e.target.removeEventListener('pointercancel', end);
      setResizingPanel(false);
    };
    e.target.addEventListener('pointermove', move);
    e.target.addEventListener('pointerup', end);
    e.target.addEventListener('pointercancel', end);
  };
  // Renaming a clip (the playlist renames in place, in the panel): which, and the name so far.
  const [renaming, setRenaming] = useState(null);
  const { notifications, markRead, markAllRead } = useNotifications();
  const [clips, setClips] = useState(fresh ? [] : seedClips);
  // The clip open in clip mode (and in the panel), or null for the full match; the clip picked on the
  // timeline; and the clip last opened, which Clip in the header goes back to.
  const [openId, setOpenId] = useState(null);
  const [pickedId, setPickedId] = useState(null);
  const [lastOpenId, setLastOpenId] = useState(fresh ? null : 'c3');
  const [autoplay, setAutoplay] = useState(false);
  // The export the toast follows: it's made, and kept, in the Files page's store, so it carries on if the
  // playlist's closed. Dismissing the toast only stops following it.
  const [exportId, setExportId] = useState(null);
  const exportJob = useFile(exportId) ?? null;
  const [stream, setStream] = useState('s1');
  const [matchKey, setMatchKey] = useState(chosen ? matchOption(chosen).key : 'm1');

  const open = clips.find((c) => c.id === openId) ?? null;
  // The clip whose details the panel shows (opened there), or null for the list.
  const [panelClipId, setPanelClipId] = useState(null);
  // The comment an annotation picked on the timeline points to, lit in the panel.
  const [highlightedComment, setHighlightedComment] = useState(null);
  const panelClip = clips.find((c) => c.id === panelClipId) ?? null;
  const picked = clips.find((c) => c.id === pickedId) ? pickedId : null;
  const mode = open ? 'clip' : 'match';
  // The open clip's pinned comments, as markers on its timeline.
  const annotations = useMemo(() => (open ? toAnnotations(open, token) : []), [open, token]);

  // The timeline's clips: titles, with their number in the playlist for its tooltip.
  const timelineClips = useMemo(() => clips.map((c, i) => ({ id: c.id, start: c.start, end: c.end, title: c.title, index: i + 1 })), [clips]);
  // The panel's: match times and lengths as text, the half they're in.
  const panelClips = useMemo(
    () =>
      clips.map(({ start, end, ...c }) => ({
        ...c,
        match,
        time: formatTime(start),
        period: start < halfTime ? '1st half' : '2nd half',
        duration: formatTime(end - start),
      })),
    [clips],
  );

  // Opening a clip: clip mode on it. From the full match PlayerControls takes the playhead into it; from
  // another clip, it goes to this one's start here.
  const openClip = useCallback(
    (id) => {
      const clip = clips.find((c) => c.id === id);
      if (!clip) return;
      if (openId && openId !== id) player.onSeek(clip.start);
      setOpenId(id);
      setLastOpenId(id);
      // Details open in the panel follow the player onto the next clip; the list stays the list.
      setPanelClipId((shown) => (shown ? id : shown));
    },
    [clips, openId, player],
  );
  // Back to the full match: the panel goes back to the list too, as its details were the clip's.
  const closeClip = () => {
    setOpenId(null);
    setPanelClipId(null);
  };

  // Autoplay: a clip that plays to its end opens the next one in the playlist and plays on. PlayerControls
  // stops a clip at its end by pausing, then putting the playhead on the end; the next clip takes over
  // after that, a tick later. Once: the end can be reported more than once before the video's paused, and
  // it plays explicitly (not a play/pause toggle), so a second report can't stop it again.
  const advancing = useRef(null);
  const onPause = () => {
    player.onPause();
    if (advancing.current || !autoplay || !open || player.currentTime < open.end - 0.1) return;
    const next = clips[clips.findIndex((c) => c.id === open.id) + 1];
    if (!next) return;
    advancing.current = setTimeout(() => {
      advancing.current = null;
      openClip(next.id);
      player.onSeek(next.start);
      videoRef.current?.play().catch(() => {});
    }, 0);
  };

  // Exports the whole playlist, or the clips picked: named after it, and how many clips for a few.
  const beginExport = (ids, details) => {
    const name = ids.length === clips.length ? title : `${title}, ${countLabel(ids.length, 'clip')}`;
    setExportId(fileStore.start({ name, playlist: title, ...startExport(clips, ids, details) }).id);
  };

  const saveRename = () => {
    const name = renaming?.value.trim();
    if (!name) return;
    setClips((all) => all.map((c) => (c.id === renaming.id ? { ...c, title: name } : c)));
    setRenaming(null);
  };

  const updateComments = (clipId, change) => setClips((all) => all.map((c) => (c.id === clipId ? { ...c, comments: change(c.comments ?? []) } : c)));

  return (
    <AppShell
      bleed
      sidebar={
        <Sidebar
          items={navigation}
          bottomItems={bottomNavigation}
          theme={theme}
          onThemeChange={setTheme}
          collapsed={shownCollapsed}
          onCollapsedChange={setCollapsed}
          {...account}
          notifications={notifications}
          onNotificationOpen={(notification) => {
            markRead(notification);
            if (notification.href) router.push(notification.href);
          }}
          onMarkAllNotificationsRead={markAllRead}
          menuProps={{ selectedKeys: ['playlists'] }}
        />
      }
    >
      <div
        ref={pageRef}
        className="playlist-page"
        data-layout={layout}
        data-theme={theme}
        data-resizing={resizingPanel || undefined}
        style={{
          '--playlist-page-split': playerTokens.barBorderColor ?? token.colorSplit,
          // The edge's colour while it's hovered or dragged, as the sidebar's: the logo's green, a step
          // lighter on light.
          '--playlist-page-edge-active': theme === 'dark' ? '#21c55d' : '#4ade80',
        }}
      >
        <div className="playlist-page-body">
          <aside
            className="playlist-page-panel"
            aria-label="Playlist"
            // Its header centres on the sidebar's logo row, as the player's does.
            style={{ '--pl-header-top': `${topLine - token.controlHeight / 2}px`, '--playlist-panel-width': `${panelWidth}px` }}
          >
            {/* Its right edge resizes it, as the sidebar's does: drag, or arrow keys (Shift: further); double-click resets. */}
            <div
              className="playlist-page-resize"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize playlist"
              aria-valuemin={PANEL_MIN}
              aria-valuemax={PANEL_MAX}
              aria-valuenow={panelWidth}
              tabIndex={0}
              onPointerDown={beginPanelResize}
              onDoubleClick={() => setPanel(PANEL_WIDTH)}
              onKeyDown={(e) => {
                const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
                if (!dir) return;
                e.preventDefault();
                setPanel(panelWidth + dir * (e.shiftKey ? 32 : 8));
              }}
            />
            <PlaylistPanel
              title={title}
              clips={panelClips}
              // The header's actions, as the panel has them in Storybook.
              onBack={() => router.push('/playlists')}
              onTitleChange={setTitle}
              onRenameClip={(clip) => setRenaming({ id: clip.id, value: clip.title })}
              onCaptionChange={(clip, caption) => setClips((all) => all.map((c) => (c.id === clip.id ? { ...c, caption: caption || undefined } : c)))}
              onExport={() =>
                beginExport(
                  clips.map((c) => c.id),
                  { angles: {}, resolution: '1080p', bitrate: 'auto' },
                )
              }
              onShare={() =>
                navigator.clipboard
                  ?.writeText(window.location.href)
                  .then(() => toast.success('Link to the playlist copied'))
                  .catch(() => {})
              }
              // The clip open, or the one picked on the timeline: the list marks it.
              playingId={open?.id ?? picked ?? undefined}
              onPlay={(clip) => {
                const c = clips.find((x) => x.id === clip.id);
                if (open) return openClip(clip.id);
                // The clip already picked, with the playhead in it: carry on from there rather than restart it.
                const inIt = picked === clip.id && player.currentTime >= c.start && player.currentTime < c.end;
                setPickedId(clip.id);
                if (!inIt) player.onSeek(c.start);
                if (!player.playing) player.onPlayPause();
              }}
              // The panel shows a clip's details only when they're opened there; in clip mode otherwise the
              // list stays, the open clip marked as playing. Opening details opens the clip in the player too;
              // back to the list leaves the player where it is.
              openClipId={panelClip?.id ?? null}
              highlightedComment={highlightedComment}
              onOpenClipChange={(id) => {
                setPanelClipId(id);
                if (id) openClip(id);
              }}
              onReorder={(ids) => setClips((all) => ids.map((id) => all.find((c) => c.id === id)))}
              onSelectionAction={(action, ids, details) => {
                if (action === 'export') beginExport(ids, details);
                if (action !== 'move' && action !== 'delete') return undefined;
                const before = clips;
                setClips(before.filter((c) => !ids.includes(c.id)));
                return () => setClips(before);
              }}
              playlists={playlists}
              exportJob={exportJob}
              exportHref={exportJob ? fileHref(exportJob) : undefined}
              onExportOpen={() => router.push(fileHref(exportJob))}
              onExportCancel={() => {
                fileStore.cancel(exportId);
                setExportId(null);
              }}
              onExportDismiss={() => setExportId(null)}
              onExportDownload={() => fileStore.downloaded(exportId)}
              autoplay={autoplay}
              onAutoplayChange={setAutoplay}
              user={user}
              // A comment can be pinned to the moment the video's at, when it's the clip whose details are open.
              currentTime={open && panelClip?.id === open.id ? formatTime(Math.max(0, player.currentTime - open.start)) : undefined}
              // A comment's moment: to its exact frame, so its drawing shows.
              onSeek={(clip, time, comment) => {
                const c = clips.find((x) => x.id === clip.id);
                if (open?.id !== clip.id) openClip(clip.id);
                player.onSeek(c.start + (comment?.at ?? toSeconds(time)));
              }}
              // Pinned to the moment on screen, a comment is a marker on the timeline too.
              onComment={(clip, comment) => {
                const now = open?.id === clip.id ? Math.max(0, player.currentTime - open.start) : undefined;
                const at = comment.time ? (now !== undefined && formatTime(now) === comment.time ? now : toSeconds(comment.time)) : undefined;
                updateComments(clip.id, (comments) => [...comments, { id: `m${Date.now()}`, author: user, posted: 'now', ...comment, at }]);
              }}
              onReact={(clip, comment, emoji) =>
                updateComments(clip.id, (comments) =>
                  comments.map((m) => {
                    if (m.id !== comment.id) return m;
                    const mine = m.reactions?.find((r) => r.emoji === emoji)?.mine;
                    const count = (m.reactions?.find((r) => r.emoji === emoji)?.count ?? 0) + (mine ? -1 : 1);
                    const others = (m.reactions ?? []).filter((r) => r.emoji !== emoji);
                    return { ...m, reactions: count ? [...others, { emoji, count, mine: !mine }] : others };
                  }),
                )
              }
              onCommentAction={(key, comment, clip) => {
                if (key === 'delete') updateComments(clip.id, (comments) => comments.filter((m) => m.id !== comment.id));
              }}
            />
          </aside>

          <div ref={frameRef} className="playlist-page-player" style={{ background: playerTokens.barBg ?? token.colorBgLayout }}>
            <PlayerHeader
              mode={mode}
              onModeChange={(next) => (next === 'clip' ? openClip(picked ?? lastOpenId ?? clips[0]?.id) : closeClip())}
              clipDisabled={!clips.length}
              matches={matchOptions}
              match={matchKey}
              onMatchChange={setMatchKey}
              height={topLine * 2}
            />
            <div className="playlist-page-stage">
              <video ref={videoRef} src={video} preload="metadata" playsInline onClick={player.onPlayPause} />
            </div>
            <PlayerControls
              {...player}
              onPause={onPause}
              mode={mode}
              // The full match opens on the whole video, every clip on its timeline; zooming in narrows it.
              span={Infinity}
              clip={open ? timelineClips.find((c) => c.id === open.id) : undefined}
              clips={timelineClips}
              selectedClipId={picked}
              onSelectedClipChange={setPickedId}
              onClipCreate={({ start, end, title }) => setClips((all) => [...all, { id: `c${Date.now()}`, title, start, end, addedBy: 'You', addedAt: 'now' }])}
              onClipChange={(changed) => setClips((all) => all.map((c) => (c.id === changed.id ? { ...c, start: changed.start, end: changed.end } : c)))}
              onClipOpen={(clip) => openClip(clip.id)}
              annotations={annotations}
              user={user}
              // Posted in the player: a comment on the clip, pinned to its frame, shown (and lit) in the panel.
              onAnnotationCreate={(posted) => {
                const at = Math.max(0, posted.time - open.start);
                const id = `m${Date.now()}`;
                updateComments(open.id, (comments) => [...comments, { id, author: user, posted: 'now', time: formatTime(at), at, ...noteFields(posted) }]);
                setPanelClipId(open.id);
                setHighlightedComment({ id, key: Date.now() });
              }}
              // Picking an annotation on the timeline turns the panel to the clip's comments, its own lit there.
              onAnnotationClick={(annotation) => {
                setPanelClipId(open.id);
                setHighlightedComment({ id: annotation.id, key: Date.now() });
              }}
              onAnnotationChange={(changed) =>
                updateComments(open.id, (comments) => comments.map((m) => (m.id === changed.id ? { ...m, ...noteFields(changed) } : m)))
              }
              onAnnotationDelete={(deleted) => updateComments(open.id, (comments) => comments.filter((m) => m.id !== deleted.id))}
              streams={streams}
              stream={stream}
              onStreamChange={setStream}
              settingsMenu={settingsMenu}
            />
          </div>
        </div>
      </div>

      {/* Renaming a clip: a small dialog with the name selected, Enter to save. */}
      <Modal
        title="Rename clip"
        open={Boolean(renaming)}
        okText="Save"
        okButtonProps={{ disabled: !renaming?.value.trim() }}
        onCancel={() => setRenaming(null)}
        onOk={() => saveRename()}
        destroyOnHidden
        width={400}
      >
        <Input
          // The dialog's one field, opened to type into.
          autoFocus
          aria-label="Name"
          value={renaming?.value ?? ''}
          onChange={(e) => setRenaming((r) => ({ ...r, value: e.target.value }))}
          onFocus={(e) => e.target.select()}
          onPressEnter={() => saveRename()}
        />
      </Modal>
      {toastHolder}
    </AppShell>
  );
}
