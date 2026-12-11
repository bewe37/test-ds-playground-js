'use client';

import { useRef, useState } from 'react';
import { ArrowLeftOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Space, theme as antdTheme } from 'antd';
import { Chevron } from '../icons/Chevron';
import { Tooltip } from '../Tooltip';
import { Comment } from './Comment';
import { Composer } from './Composer';
import { formatTime, toSeconds } from './labels';

// The clip's description, written in place. Without one, the Add description button below opens it; with one, the text itself
// takes a click to change it. Editing, it becomes a box in the very same place and type (nothing moves),
// with Cancel and Save under it: Enter saves (Shift+Enter for a new line), Esc cancels (and doesn't go
// back to the list), and clicking away saves, as renaming the playlist does. Saved empty, it's removed.
function ClipDescription({ value, onChange, editing, onEditingChange, addRef }) {
  const { token } = antdTheme.useToken();
  const [draft, setDraft] = useState(value ?? '');
  const editorRef = useRef(null);
  const triggerRef = useRef(null);
  const text = { fontSize: token.fontSize, lineHeight: token.lineHeight, fontWeight: token.fontWeightNormal, color: token.colorText };

  const open = () => {
    setDraft(value ?? '');
    onEditingChange(true);
  };
  const close = (keep) => {
    const next = draft.trim();
    if (keep && next !== (value ?? '').trim()) onChange(next);
    onEditingChange(false);
    // Back to the description (or, with none now, Add description), so the keyboard carries on from there.
    requestAnimationFrame(() => (triggerRef.current ?? addRef.current)?.focus({ preventScroll: true }));
  };

  if (editing) {
    return (
      <div
        ref={editorRef}
        className="playlist-detail-caption-editor"
        // Clicking away saves; Cancel and Save are inside, so moving to them doesn't.
        onBlur={(e) => {
          if (!editorRef.current?.contains(e.relatedTarget)) close(true);
        }}
      >
        <textarea
          // Opened by a click or a key on purpose, to type into.
          autoFocus
          className="playlist-detail-caption-input"
          aria-label="Clip description"
          placeholder="What happens in this clip?"
          value={draft}
          rows={1}
          onChange={(e) => setDraft(e.target.value)}
          // The cursor at the end, to carry on writing.
          onFocus={(e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              close(true);
            } else if (e.key === 'Escape') {
              e.stopPropagation();
              close(false);
            }
          }}
          style={text}
        />
        <div className="playlist-detail-caption-actions" style={{ gap: token.marginXS, marginTop: token.marginXS }}>
          <Button size="small" type="text" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button size="small" type="primary" onClick={() => close(true)}>
            Save
          </Button>
        </div>
      </div>
    );
  }

  // No tooltip: its hover fill and text cursor say it edits, and one would pop up each time focus comes
  // back to it after saving. With none, there's nothing here: Add description is a button below.
  return value ? (
    <button ref={triggerRef} type="button" className="playlist-detail-caption" aria-label={`Description: ${value}. Edit`} onClick={open} style={text}>
      {value}
    </button>
  ) : null;
}

// Prism "Playlist Panel", State=Single Clip Selected (Figma 26245:85583): one clip, opened from the
// list. Its header leads back to the list and steps to the previous or next clip; below, what the clip
// is (its place, time, caption, who added it) and its comments, with the composer pinned at the bottom.

/**
 * @param {object} props
 * @param {import('./PlaylistPanel').Clip} props.clip
 * @param {number} props.position 1-based place in the playlist.
 * @param {number} props.total Clips in the playlist.
 * @param {() => void} props.onBack
 * @param {() => void} [props.onPrev] Missing on the first clip.
 * @param {() => void} [props.onNext] Missing on the last clip.
 * @param {() => void} [props.onRename]
 * @param {(caption: string) => void} [props.onCaptionChange] Lets the description be written and changed in place (an empty one removes it).
 * @param {() => void} [props.onEdit]
 * @param {{ name: string, avatar?: string }} props.user
 * @param {string} [props.currentTime]
 * @param {(time: string, comment?: import('./Comment').ClipComment) => void} props.onSeek
 * @param {(comment: { text?: string, voice?: import('./VoiceNote').VoiceClip, time?: string }) => void} props.onComment
 * @param {(comment: import('./Comment').ClipComment, emoji: string) => void} props.onReact
 * @param {(key: string, comment: import('./Comment').ClipComment) => void} props.onCommentAction
 * @param {import('react').Ref<HTMLHeadingElement>} props.titleRef Takes focus when the clip opens.
 * @param {import('react').RefObject<HTMLTextAreaElement>} [props.composerRef] The composer's text box, for the app to focus.
 * @param {string} props.titleId
 * @param {{ id: string, key: number } | null} [props.highlightedComment] A comment to point out: scrolled to, and lit for a moment.
 */
export function ClipDetail({
  clip,
  position,
  total,
  onBack,
  onPrev,
  onNext,
  onRename,
  onEdit,
  user,
  currentTime,
  onSeek,
  onComment,
  onReact,
  onCommentAction,
  titleRef,
  titleId,
  composerRef,
  highlightedComment,
  onCaptionChange,
}) {
  const { token } = antdTheme.useToken();
  const ownInputRef = useRef(null);
  const inputRef = composerRef ?? ownInputRef;
  const [draft, setDraft] = useState('');
  const comments = clip.comments ?? [];
  // The description being written: opened by its text, or by Add description (with none yet). Another clip
  // lets go of it.
  const [captionEditing, setCaptionEditing] = useState(false);
  const [captionClip, setCaptionClip] = useState(clip.id);
  if (captionClip !== clip.id) {
    setCaptionClip(clip.id);
    setCaptionEditing(false);
  }
  const addCaptionRef = useRef(null);
  const canAddCaption = Boolean(onCaptionChange) && !clip.caption && !captionEditing;
  const small = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM };
  const end = clip.time && clip.duration ? formatTime(toSeconds(clip.time) + toSeconds(clip.duration)) : null;

  // Reply starts the comment with their name, and puts you in the box.
  const reply = (comment) => {
    setDraft((text) => (text.trim() ? text : `@${comment.author.name} `));
    inputRef.current?.focus();
  };

  return (
    <>
      <header className="playlist-panel-header" style={{ gap: token.marginXS }}>
        <Tooltip title="Back to playlist">
          <Button type="text" icon={<ArrowLeftOutlined style={{ fontSize: token.fontSize }} />} aria-label="Back to playlist" onClick={onBack} />
        </Tooltip>
        <div className="playlist-panel-title" style={{ gap: token.marginXXS }}>
          {/* Figma's 16/24 Medium (Text LG/Normal), as the list's title. */}
          <h2
            ref={titleRef}
            id={titleId}
            tabIndex={-1}
            style={{ color: token.colorText, fontSize: token.fontSizeLG, lineHeight: token.lineHeightLG, fontWeight: token.fontWeightNormal, outline: 'none' }}
          >
            {clip.title}
          </h2>
          {onRename && (
            <Tooltip title="Rename">
              {/* A link button: no fill on hover, only its colour, as an inline edit's pencil beside a title. */}
              <Button color="default" variant="link" size="small" icon={<EditOutlined />} aria-label="Rename clip" onClick={onRename} />
            </Tooltip>
          )}
        </div>
        <Space.Compact>
          <Tooltip title="Previous clip">
            <Button icon={<Chevron direction="left" />} aria-label="Previous clip" disabled={!onPrev} onClick={onPrev} />
          </Tooltip>
          <Tooltip title="Next clip">
            <Button icon={<Chevron direction="right" />} aria-label="Next clip" disabled={!onNext} onClick={onNext} />
          </Tooltip>
        </Space.Compact>
      </header>

      <div className="playlist-detail">
        {/* Focusable (not tabbable), so a click on its empty space keeps focus here, and Esc goes back. */}
        <div className="playlist-detail-scroll playlist-scroll" tabIndex={-1} style={{ gap: token.margin, outline: 'none' }}>
          <section className="playlist-detail-info" aria-label="About this clip" style={{ gap: token.marginSM }}>
            <div className="playlist-detail-text" style={{ gap: token.marginXXS }}>
              <p style={{ ...small, color: token.colorText, fontVariantNumeric: 'tabular-nums' }}>
                Clip {position} of {total}
                {clip.time && ` · ${clip.time}${end ? ` – ${end}` : ''}`}
              </p>
              {onCaptionChange ? (
                // Keyed by clip: stepping to the next one lets go of a description half-written for this one.
                <ClipDescription
                  key={clip.id}
                  value={clip.caption}
                  onChange={onCaptionChange}
                  editing={captionEditing}
                  onEditingChange={setCaptionEditing}
                  addRef={addCaptionRef}
                />
              ) : (
                clip.caption && <p style={{ fontWeight: token.fontWeightNormal, color: token.colorText }}>{clip.caption}</p>
              )}
              {clip.addedBy && (
                <p style={{ ...small, color: token.colorTextSecondary }}>
                  Added by {clip.addedBy}
                  {clip.addedAt && `, ${clip.addedAt}`}
                </p>
              )}
            </div>
            {(canAddCaption || onEdit) && (
              <div className="playlist-detail-actions" style={{ gap: token.marginXS }}>
                {canAddCaption && (
                  <Button ref={addCaptionRef} icon={<PlusOutlined />} onClick={() => setCaptionEditing(true)}>
                    Add description
                  </Button>
                )}
                {onEdit && <Button onClick={onEdit}>Edit details</Button>}
              </div>
            )}
          </section>

          <hr className="playlist-popover-divider" style={{ borderTopColor: token.colorSplit }} />

          <section className="playlist-detail-comments" aria-labelledby={`${titleId}-comments`} style={{ gap: token.marginSM }}>
            {/* Figma's 6px between the label and its count, off the spacing scale. */}
            <h3
              id={`${titleId}-comments`}
              style={{ margin: 0, display: 'flex', gap: 6, fontSize: token.fontSize, lineHeight: token.lineHeight, fontWeight: token.fontWeightNormal }}
            >
              Comments
              <span style={{ color: 'var(--pl-index-color)', fontVariantNumeric: 'tabular-nums' }}>{comments.length}</span>
            </h3>
            {comments.length ? (
              <ul className="playlist-comments" style={{ gap: token.marginSM }}>
                {comments.map((comment) => (
                  <Comment
                    key={comment.id}
                    comment={comment}
                    onSeek={onSeek}
                    onReact={onReact}
                    onReply={reply}
                    onAction={onCommentAction}
                    flash={highlightedComment?.id === comment.id ? highlightedComment.key : undefined}
                  />
                ))}
              </ul>
            ) : (
              <p style={{ color: token.colorTextSecondary }}>No comments yet.</p>
            )}
          </section>
        </div>

        <Composer user={user} currentTime={currentTime} value={draft} onChange={setDraft} onSend={onComment} inputRef={inputRef} />
      </div>
    </>
  );
}
