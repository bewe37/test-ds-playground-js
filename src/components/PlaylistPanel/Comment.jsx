'use client';

import { memo, useEffect, useRef } from 'react';
import { CaretRightFilled, DeleteOutlined, EditOutlined, FormatPainterOutlined, MoreOutlined, SmileOutlined } from '@ant-design/icons';
import { Avatar, Button, theme as antdTheme } from 'antd';
import { OverflowMenu } from '../OverflowMenu';
import { Tooltip } from '../Tooltip';
import { avatarColor, initials } from './labels';
import { VoicePlayer } from './VoiceNote';

// Prism "Playlist / Comment" (Figma 26213:69726): who said it and when, a chip with the moment it's
// pinned to (which seeks the video there), the text or voice note, then reactions and Reply. Its More menu shows on
// hover or focus with a pointer, and always on touch.

/**
 * @typedef {object} ClipComment
 * @property {string} id
 * @property {{ name: string, avatar?: string }} author
 * @property {string} posted How long ago, e.g. "1h".
 * @property {string} [text]
 * @property {import('./VoiceNote').VoiceClip} [voice] A voice note, played in place.
 * @property {string} [time] The moment in the clip it's pinned to, e.g. "0:01".
 * @property {number} [at] That moment exactly, in seconds into the clip (a frame, where `time` is whole seconds).
 * @property {import('../Player/AnnotationDrawing').AnnotationShape[]} [shapes] A drawing on that frame (posted from the player).
 * @property {import('../Player/HoldControl').Hold} [hold] What playback does when it reaches that frame.
 * @property {{ emoji: string, count: number, mine?: boolean }[]} [reactions]
 */

const defaultMenu = [
  { key: 'edit', icon: <EditOutlined />, label: 'Edit' },
  { type: 'divider' },
  { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
];

/**
 * @param {object} props
 * @param {ClipComment} props.comment
 * @param {(time: string) => void} props.onSeek
 * @param {(comment: ClipComment, emoji: string) => void} props.onReact Adds the reaction, or takes yours back.
 * @param {(comment: ClipComment) => void} props.onReply
 * @param {(key: string, comment: ClipComment) => void} props.onAction The More menu.
 * @param {number} [props.flash] Set (and changed) to point it out: it scrolls into view and lights for a moment.
 */
export const Comment = memo(function Comment({ comment, onSeek, onReact, onReply, onAction, flash }) {
  const { token } = antdTheme.useToken();
  const pl = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM };
  const { author, reactions = [] } = comment;

  // Pointed out: brought into view, with a fill that fades, so the eye finds it without it staying loud.
  const ref = useRef(null);
  const fill = token.colorFillSecondary;
  useEffect(() => {
    const el = ref.current;
    if (flash === undefined || !el) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
    const lit = { backgroundColor: fill, boxShadow: `0 0 0 6px ${fill}` };
    const out = { backgroundColor: 'transparent', boxShadow: '0 0 0 6px transparent' };
    const animation = el.animate([lit, lit, out], { duration: 1600, easing: 'ease-out' });
    return () => animation.cancel();
  }, [flash, fill]);

  return (
    <li ref={ref} className="playlist-comment" style={{ gap: token.marginSM, borderRadius: token.borderRadiusSM }}>
      <Avatar
        src={author.avatar}
        aria-hidden
        style={{
          flexShrink: 0,
          fontSize: token.fontSizeSM,
          lineHeight: token.lineHeightSM,
          ...(author.avatar ? null : { backgroundColor: avatarColor(token, author.name), color: token.colorWhite }),
        }}
      >
        {initials(author.name)}
      </Avatar>
      <div className="playlist-comment-body">
        <div className="playlist-comment-byline" style={{ gap: token.marginXS }}>
          <span className="playlist-ellipsis" style={{ fontWeight: token.fontWeightNormal, color: token.colorText }}>
            {author.name}
          </span>
          <span style={{ ...pl, color: token.colorTextSecondary, flexShrink: 0 }}>{comment.posted}</span>
          {comment.time && (
            <Tooltip title="Play from here">
              <button
                type="button"
                className="playlist-time-chip"
                aria-label={`Play from ${comment.time}`}
                onClick={() => onSeek(comment.time, comment)}
                style={{ ...pl, gap: token.marginXXS, paddingInline: 6, borderRadius: token.borderRadiusSM, fontWeight: token.fontWeightNormal }}
              >
                <CaretRightFilled aria-hidden style={{ fontSize: 10 }} />
                {comment.time}
                {/* Drawn on, as the Annotation button's brush says. */}
                {comment.shapes?.length > 0 && <FormatPainterOutlined aria-label="with a drawing" style={{ fontSize: 10, marginInlineStart: 2 }} />}
              </button>
            </Tooltip>
          )}
          <OverflowMenu placement="bottomRight" menu={{ items: defaultMenu, onClick: ({ key }) => onAction(key, comment) }}>
            <Tooltip title="More actions">
              <Button
                type="text"
                size="small"
                icon={<MoreOutlined />}
                aria-label={`More actions for ${author.name}'s comment`}
                className="playlist-comment-more"
              />
            </Tooltip>
          </OverflowMenu>
        </div>
        {comment.voice && <VoicePlayer voice={comment.voice} />}
        {comment.text && <p className="playlist-comment-text">{comment.text}</p>}
        {!comment.text && !comment.voice && comment.shapes?.length > 0 && (
          <p className="playlist-comment-text" style={{ color: token.colorTextSecondary }}>
            Drew on the frame
          </p>
        )}
        {/* Figma's 6px above the actions, off the spacing scale. */}
        <div className="playlist-comment-actions" style={{ gap: token.marginXXS, paddingBlockStart: 6 }}>
          {reactions.length ? (
            reactions.map((reaction) => (
              <Button
                key={reaction.emoji}
                size="small"
                shape="round"
                color={reaction.mine ? 'primary' : 'default'}
                variant={reaction.mine ? 'filled' : 'outlined'}
                aria-pressed={Boolean(reaction.mine)}
                aria-label={`${reaction.emoji} ${reaction.count}${reaction.mine ? ', including yours' : ''}`}
                onClick={() => onReact(comment, reaction.emoji)}
                style={{ fontSize: token.fontSizeSM }}
              >
                {reaction.emoji} {reaction.count}
              </Button>
            ))
          ) : (
            <Tooltip title="React">
              <Button size="small" shape="circle" icon={<SmileOutlined />} aria-label="React with 😃" onClick={() => onReact(comment, '😃')} />
            </Tooltip>
          )}
          <Button
            type="text"
            size="small"
            onClick={() => onReply(comment)}
            style={{ ...pl, fontWeight: token.fontWeightNormal, color: token.colorTextSecondary }}
          >
            Reply
          </Button>
        </div>
      </div>
    </li>
  );
});
