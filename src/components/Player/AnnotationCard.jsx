'use client';

import { useEffect, useRef, useState } from 'react';
import Icon, { ArrowUpOutlined, AudioOutlined, BorderOutlined, DeleteOutlined, EditOutlined, FontSizeOutlined, LineOutlined } from '@ant-design/icons';
import { Avatar, Button, Input, theme as antdTheme } from 'antd';
import { Tooltip } from '../Tooltip';
import { avatarColor, formatTime, initials } from '../PlaylistPanel/labels';
import { useCanRecord, useRecorder, VoicePlayer, Waveform } from '../PlaylistPanel/VoiceNote';
import { ColorPicker } from '../ColorPicker';
import { KeyboardShortcut } from '../KeyboardShortcut';
import { HoldControl, MAX_HOLD } from './HoldControl';
import { SizeControl } from './SizeControl';

// Prism "Player / Annotation card" (Figma 26408:1293): Typing, Recording, Voice note and Long note.
// It floats over the bottom of the paused frame while annotating: the note (typed, or a voice note,
// as the playlist's composer records them), then the drawing tools, the colour (a dropdown) and the
// hold (a dropdown of lengths, or no hold), and Discard and Post. Undo and redo are keys (⌘/Ctrl+Z, with ⇧ to redo), not buttons. Its width is the
// toolbar's, whatever the note: a long note grows the card upwards, four lines at most, then scrolls
// inside it, so the toolbar never moves under the pointer.

// The ellipse tool's icon: antd has none, so a ring drawn on its 1024 grid at its 72-unit stroke
// (Figma's Icon / CircleOutlined).
function CircleSvg() {
  return (
    <svg viewBox="0 0 1024 1024" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={72} aria-hidden>
      <circle cx="512" cy="512" r="380" />
    </svg>
  );
}

// Stop: a filled square in the recording red, on a quiet button like the mic it replaced, so Post
// stays the card's one filled button.
function StopSvg() {
  return (
    <svg viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor" aria-hidden>
      <rect x="240" y="240" width="544" height="544" rx="96" />
    </svg>
  );
}

export const drawTools = [
  { key: 'pen', label: 'Pen', keys: 'P', icon: <EditOutlined /> },
  {
    key: 'arrow',
    label: 'Arrow',
    keys: 'A',
    icon: <ArrowUpOutlined rotate={45} />,
  },
  {
    key: 'line',
    label: 'Line',
    keys: 'L',
    icon: <LineOutlined rotate={-45} />,
  },
  {
    key: 'ellipse',
    label: 'Ellipse',
    keys: 'O',
    icon: <Icon component={CircleSvg} />,
  },
  { key: 'rect', label: 'Rectangle', keys: 'R', icon: <BorderOutlined /> },
  { key: 'text', label: 'Text', keys: 'T', icon: <FontSizeOutlined /> },
];

// A typed note holds as long as it takes to read: 3 seconds, or about 3 words a second past 9 words,
// up to 15. Until the length is stepped by hand; a voice note sets it to its own length instead.
export function readingHold(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(15, Math.max(3, Math.ceil(words / 3)));
}

/**
 * @typedef {object} AnnotationNote
 * @property {string} [text]
 * @property {import('../PlaylistPanel/VoiceNote').VoiceClip} [voice]
 * @property {import('./HoldControl').Hold} hold
 */

/**
 * @param {object} props
 * @param {{ name: string, avatar?: string }} props.user Who's annotating.
 * @param {string} props.time Where it's pinned, e.g. "0:05".
 * @param {string} props.tool
 * @param {(tool: string) => void} props.onToolChange
 * @param {string} props.color The next shape's, or the selected one's.
 * @param {(color: string) => void} props.onColorChange
 * @param {'s' | 'm' | 'l'} [props.size] The next shape's, or the selected one's: a stroke's weight, or text's size.
 * @param {(size: 's' | 'm' | 'l') => void} [props.onSizeChange]
 * @param {boolean} [props.sizeIsText] The size is text's (the Text tool, or a text selected).
 * @param {() => void} [props.onEscape] Esc lets go of something first (a selected shape) rather than discarding.
 * @param {boolean} props.hasDrawing Something's drawn: enough to post on its own.
 * @param {(note: AnnotationNote) => void} props.onPost
 * @param {() => void} props.onDiscard
 * @param {string} [props.defaultText]
 * @param {import('../PlaylistPanel/VoiceNote').VoiceClip} [props.defaultVoice]
 * @param {import('./HoldControl').Hold} [props.defaultHold] A posted one's hold. Still following its note if it was.
 * @param {boolean} [props.editing] A posted one, opened to change: Save and Cancel, in place of Post and Discard.
 * @param {boolean} [props.autoFocus] Puts the cursor in the note to begin with. On by default.
 */
export function AnnotationCard({
  user,
  time,
  tool,
  onToolChange,
  color,
  onColorChange,
  size = 'm',
  onSizeChange,
  sizeIsText = false,
  onEscape,
  hasDrawing,
  onPost,
  onDiscard,
  defaultText = '',
  defaultVoice = null,
  defaultHold,
  editing = false,
  autoFocus = true,
}) {
  const { token } = antdTheme.useToken();
  const [text, setText] = useState(defaultText);
  const canRecord = useCanRecord();
  const recorder = useRecorder();
  const [voice, setVoice] = useState(defaultVoice);
  const mode = recorder.state === 'recording' ? 'recording' : voice ? 'voice' : 'text';
  const voiceSeconds = voice ? Math.min(MAX_HOLD, Math.ceil(voice.duration)) : 0;

  // The hold: what's picked from its dropdown, or null to follow the note (its reading time, or the
  // voice note's length). A picked length is never shorter than the voice note.
  // A posted one's hold is kept as picked, unless it's what its note gives (then it goes on following it).
  // A new one plays straight on (No hold) until a length is picked.
  const [holdPick, setHoldPick] = useState(() => {
    if (!defaultHold) return { type: 'none' };
    const followed = defaultVoice ? Math.min(MAX_HOLD, Math.ceil(defaultVoice.duration)) : readingHold(defaultText);
    return defaultHold.type === 'hold' && defaultHold.seconds === followed ? null : defaultHold;
  });
  const fitted = voice ? voiceSeconds : readingHold(text);
  const holdFor = (least, fit) => (holdPick?.type === 'none' ? holdPick : { type: 'hold', seconds: Math.max(least, holdPick?.seconds ?? fit) });
  const hold = holdFor(voiceSeconds, fitted);

  const inputRef = useRef(null);
  const stopRef = useRef(null);
  const postRef = useRef(null);
  // Focus follows the step, as in the composer: Stop while recording, Post once it's recorded, the
  // note after.
  const focusAfter = useRef(null);
  useEffect(() => {
    focusAfter.current?.current?.focus();
    focusAfter.current = null;
  }, [mode]);

  // Posting mid-recording stops it and posts what was said.
  const canPost = mode === 'recording' || Boolean(text.trim() || voice || hasDrawing);
  const post = async () => {
    if (!canPost) return;
    if (mode === 'recording') {
      const clip = await recorder.stop();
      const seconds = Math.min(MAX_HOLD, Math.ceil(clip.duration));
      onPost({ voice: clip, hold: holdFor(seconds, seconds) });
      return;
    }
    // The app has the recording now (and its URL), so it isn't revoked here.
    onPost({
      text: mode === 'text' ? text.trim() || undefined : undefined,
      voice: voice ?? undefined,
      hold,
    });
  };

  const record = async () => {
    focusAfter.current = stopRef;
    if (!(await recorder.start())) focusAfter.current = null;
  };
  const stop = async () => {
    const clip = await recorder.stop();
    setVoice(clip);
    // The voice note sets the length now, unless it's been set to no hold.
    setHoldPick((picked) => (picked?.type === 'none' ? picked : null));
    focusAfter.current = postRef;
  };
  const dropVoice = () => {
    if (mode === 'recording') recorder.discard();
    // A posted one's recording is the app's until it's saved without it.
    if (voice && voice !== defaultVoice) URL.revokeObjectURL(voice.url);
    setVoice(null);
    focusAfter.current = inputRef;
  };

  const tip = (label, keys) => <KeyboardShortcut keys={keys}>{label}</KeyboardShortcut>;

  return (
    <div
      className="player-annotation-card"
      role="group"
      aria-label="Annotation"
      onKeyDown={(e) => {
        // An open dropdown (colour, hold) takes its own Esc.
        if (e.key !== 'Escape' || e.defaultPrevented || e.target.closest?.('[data-open], .ant-dropdown, .ant-popover')) return;
        // Esc steps back one thing at a time: the voice note, a selected shape, then the whole annotation.
        e.stopPropagation();
        if (mode !== 'text') dropVoice();
        else if (onEscape) onEscape();
        else onDiscard();
      }}
    >
      <div className="player-annotation-note">
        <Avatar
          src={user.avatar}
          size="small"
          aria-hidden
          style={user.avatar ? undefined : { backgroundColor: avatarColor(token, user.name) }}
          className="player-annotation-avatar"
        >
          {initials(user.name)}
        </Avatar>
        {mode === 'text' && (
          <Input.TextArea
            ref={inputRef}
            // The point of opening it: say what the drawing shows.
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus={autoFocus}
            variant="borderless"
            autoSize={{ minRows: 1, maxRows: 4 }}
            placeholder="Add a note…"
            aria-label="Note"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              post();
            }}
            className="player-annotation-input"
          />
        )}
        {mode === 'recording' && (
          <div className="playlist-voice player-annotation-voice" role="group" aria-label="Recording a voice note">
            <span className="playlist-voice-dot" aria-hidden />
            <span className="playlist-voice-time player-annotation-elapsed" aria-hidden>
              {formatTime(recorder.elapsed)}
            </span>
            <Waveform levels={recorder.levels} live />
          </div>
        )}
        {mode === 'voice' && (
          <div className="player-annotation-voice">
            <VoicePlayer voice={voice} size="middle" />
          </div>
        )}
        <span className="player-annotation-note-end">
          <span className="player-annotation-time">{time}</span>
          {mode === 'text' && canRecord && (
            <Tooltip title="Record a voice note">
              <Button type="text" icon={<AudioOutlined />} aria-label="Record a voice note" onClick={record} />
            </Tooltip>
          )}
          {mode === 'recording' && (
            <Tooltip title="Stop recording">
              <Button
                ref={stopRef}
                type="text"
                icon={<Icon component={StopSvg} />}
                aria-label="Stop recording"
                className="player-annotation-stop"
                onClick={stop}
              />
            </Tooltip>
          )}
          {mode === 'voice' && (
            <Tooltip title="Delete voice note">
              <Button type="text" icon={<DeleteOutlined />} aria-label="Delete voice note" onClick={dropVoice} />
            </Tooltip>
          )}
        </span>
      </div>
      {recorder.error && (
        <div className="player-annotation-error" role="alert">
          {recorder.error}
        </div>
      )}

      <div className="player-annotation-toolbar">
        <div className="player-annotation-tools">
          {drawTools.map((t) => (
            <Tooltip key={t.key} title={tip(t.label, t.keys)}>
              <Button
                type="text"
                icon={t.icon}
                aria-label={t.label}
                aria-keyshortcuts={t.keys}
                aria-pressed={tool === t.key}
                className="player-draw-tool"
                onClick={() => onToolChange(t.key)}
              />
            </Tooltip>
          ))}
          <span className="player-divider player-annotation-divider" aria-hidden />
          <ColorPicker value={color} onChange={onColorChange} />
          <SizeControl value={size} onChange={onSizeChange} text={sizeIsText} />
          <span className="player-divider player-annotation-divider" aria-hidden />
          <HoldControl hold={hold} onChange={setHoldPick} fitted={fitted} voice={mode === 'voice'} recording={mode === 'recording' ? recorder.elapsed : null} />
        </div>
        <div className="player-annotation-actions">
          <Button type="text" onClick={onDiscard}>
            {editing ? 'Cancel' : 'Discard'}
          </Button>
          <Button ref={postRef} type="primary" disabled={!canPost} onClick={post}>
            {editing ? 'Save' : 'Post'}
          </Button>
        </div>
      </div>
    </div>
  );
}
