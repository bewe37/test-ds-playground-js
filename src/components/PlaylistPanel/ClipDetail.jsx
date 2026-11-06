'use client';

import { useRef, useState } from 'react';
import { ArrowLeftOutlined, EditOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { Button, Space, Tooltip, theme as antdTheme } from 'antd';
import { Comment } from './Comment';
import { Composer } from './Composer';
import { formatTime, toSeconds } from './labels';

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
 * @param {() => void} [props.onEdit]
 * @param {{ name: string, avatar?: string }} props.user
 * @param {string} [props.currentTime]
 * @param {(time: string) => void} props.onSeek
 * @param {(comment: { text?: string, voice?: import('./VoiceNote').VoiceClip, time?: string }) => void} props.onComment
 * @param {(comment: import('./Comment').ClipComment, emoji: string) => void} props.onReact
 * @param {(key: string, comment: import('./Comment').ClipComment) => void} props.onCommentAction
 * @param {import('react').Ref<HTMLHeadingElement>} props.titleRef Takes focus when the clip opens.
 * @param {import('react').RefObject<HTMLTextAreaElement>} [props.composerRef] The composer's text box, for the app to focus.
 * @param {string} props.titleId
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
}) {
  const { token } = antdTheme.useToken();
  const ownInputRef = useRef(null);
  const inputRef = composerRef ?? ownInputRef;
  const [draft, setDraft] = useState('');
  const comments = clip.comments ?? [];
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
          <Button type="text" icon={<ArrowLeftOutlined />} aria-label="Back to playlist" onClick={onBack} />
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
              <Button type="text" size="small" icon={<EditOutlined />} aria-label="Rename clip" onClick={onRename} />
            </Tooltip>
          )}
        </div>
        <Space.Compact>
          <Tooltip title="Previous clip">
            <Button icon={<LeftOutlined />} aria-label="Previous clip" disabled={!onPrev} onClick={onPrev} />
          </Tooltip>
          <Tooltip title="Next clip">
            <Button icon={<RightOutlined />} aria-label="Next clip" disabled={!onNext} onClick={onNext} />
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
              {clip.caption && <p style={{ fontWeight: token.fontWeightNormal, color: token.colorText }}>{clip.caption}</p>}
              {clip.addedBy && (
                <p style={{ ...small, color: token.colorTextSecondary }}>
                  Added by {clip.addedBy}
                  {clip.addedAt && `, ${clip.addedAt}`}
                </p>
              )}
            </div>
            {onEdit && (
              <Button onClick={onEdit} style={{ alignSelf: 'flex-start' }}>
                Edit details
              </Button>
            )}
          </section>

          <hr className="playlist-popover-divider" style={{ borderTopColor: token.colorSplit }} />

          <section className="playlist-detail-comments" aria-labelledby={`${titleId}-comments`} style={{ gap: token.marginSM }}>
            {/* Figma's 6px between the label and its count, off the spacing scale. */}
            <h3 id={`${titleId}-comments`} style={{ margin: 0, display: 'flex', gap: 6, fontSize: token.fontSize, lineHeight: token.lineHeight, fontWeight: token.fontWeightNormal }}>
              Comments
              <span style={{ color: 'var(--pl-index-color)', fontVariantNumeric: 'tabular-nums' }}>{comments.length}</span>
            </h3>
            {comments.length ? (
              <ul className="playlist-comments" style={{ gap: token.marginSM }}>
                {comments.map((comment) => (
                  <Comment key={comment.id} comment={comment} onSeek={onSeek} onReact={onReact} onReply={reply} onAction={onCommentAction} />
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
