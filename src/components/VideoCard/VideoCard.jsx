'use client';

import { useId } from 'react';
import { HolderOutlined, MoreOutlined } from '@ant-design/icons';
import { Avatar, Button, Checkbox, theme as antdTheme } from 'antd';
import { ActionMenu } from '../ActionMenu';
import { typography } from '../../theme';
import { PlayingIcon } from '../icons/PlayingIcon';
import { avatarColor } from '../people';
import { usePlaylistTokens } from '../playlistTokens';
import { Tip } from '../Tip';
import './VideoCard.css';

// Prism "Playlist / Clip row" (Figma 26211:67692) as a card for any list or grid of clips: a 16:9
// thumbnail with the duration over its corner, the title and a line or two of details, and around them
// whatever the app gives it: a checkbox to select it, its number (or the playing mark), a drag handle,
// the people who've commented, and a More menu. In a row (the playlist's) or stacked (a grid).
//
// States: hovered (a light fill, pointer only), playing (aria-current: the active fill, the playing mark
// in place of the number), selected (the checkbox ticked), draggable (the handle replaces the number on
// hover). The title is the card's one action: a button whose hit area covers the card, under the
// checkbox, handle, people and More, which keep their own clicks.

/**
 * @typedef {{ name: string, avatar?: string }} VideoCardPerson
 */

/**
 * @param {object} props
 * @param {string} props.title
 * @param {string} [props.thumbnail] Image URL. Without one, the thumbnail's fill shows.
 * @param {string} [props.duration] e.g. "0:22", on the thumbnail.
 * @param {import('react').ReactNode[]} [props.details] Lines under the title, each cut with an ellipsis (the match, the time).
 * @param {string[]} [props.description] Said to screen readers with the title, not shown.
 * @param {(e: import('react').MouseEvent<HTMLButtonElement>) => void} [props.onClick] The card's action (play it). Without it, the title is plain text and there's no hover.
 * @param {'row' | 'stacked'} [props.layout] Thumbnail beside the text, or above it. Row by default.
 * @param {number} [props.index] Its number, in the lead (row): its place in the playlist.
 * @param {boolean} [props.playing] The one playing: the active fill, the playing mark for its number, and "Now playing" said.
 * @param {boolean} [props.selected]
 * @param {(selected: boolean, shiftKey: boolean) => void} [props.onSelectedChange] Shows the checkbox. Shift says a range was meant.
 * @param {boolean} [props.draggable] It can be dragged (the app wires the drag events): a handle shows on hover, in place of the number.
 * @param {VideoCardPerson[]} [props.people] Shown as overlapping avatars, three and a "+N" (row, wide enough).
 * @param {string} [props.peopleLabel] What the avatars mean, e.g. "Comments from Amy, John".
 * @param {import('antd').MenuProps} [props.menu] Shows the More button and its menu.
 * @param {boolean} [props.hovered] Shows the hover look without a pointer over it, for previews and docs.
 * @param {keyof JSX.IntrinsicElements} [props.as] The element it is, e.g. "li" in a list. A div by default.
 * @param {string} [props.className]
 * @param {import('react').CSSProperties} [props.style]
 * Anything else (data-*, aria-*, drag and key handlers) goes on the card itself.
 */
export function VideoCard({
  title,
  thumbnail,
  duration,
  details = [],
  description = [],
  onClick,
  layout = 'row',
  index,
  playing = false,
  selected = false,
  onSelectedChange,
  draggable = false,
  people = [],
  peopleLabel,
  menu,
  hovered = false,
  as: Root = 'div',
  className,
  style,
  ...rest
}) {
  const { token } = antdTheme.useToken();
  const pl = usePlaylistTokens();
  const detailsId = useId();
  const stacked = layout === 'stacked';
  const meta = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM, fontWeight: token.fontWeightLight };
  const titleStyle = { fontSize: token.fontSize, lineHeight: token.lineHeight, fontWeight: token.fontWeightNormal };
  // Text SM's 12/20 pair. With 12px alone, avatars keep the body ratio (18.86px), and the fractional
  // line box lifts the initials about 1px off centre.
  const initialsStyle = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM };
  const shownDetails = details.filter(Boolean);
  const said = [duration && `Duration ${duration}`, playing && 'Now playing', ...description].filter(Boolean);
  const hasLead = !stacked && (Boolean(onSelectedChange) || index != null || playing || draggable);

  const checkbox = onSelectedChange && (
    <Checkbox
      className="video-card-raised video-card-check"
      aria-label={`Select ${title}`}
      checked={selected}
      onChange={(e) => onSelectedChange(e.target.checked, e.nativeEvent.shiftKey)}
    />
  );
  // Only for the pointer: keyboard and touch move clips from the More menu.
  const grip = draggable && <HolderOutlined className="video-card-grip video-card-raised" aria-hidden />;
  const more = menu && (
    <ActionMenu title={title} placement="bottomRight" menu={menu}>
      <Tip title="More actions">
        <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${title}`} className="video-card-raised video-card-more" />
      </Tip>
    </ActionMenu>
  );

  return (
    <Root
      className={['video-card', className].filter(Boolean).join(' ')}
      data-layout={layout}
      data-interactive={onClick ? '' : undefined}
      data-hovered={hovered || undefined}
      data-selected={selected || undefined}
      data-draggable={draggable || undefined}
      aria-current={playing || undefined}
      draggable={draggable || undefined}
      {...rest}
      style={{
        '--video-card-radius': `${pl.itemBorderRadius}px`,
        '--video-card-hover-bg': pl.itemHoverBg,
        '--video-card-active-bg': pl.itemActiveBg,
        '--video-card-index': pl.itemIndexColor,
        '--video-card-title': pl.itemTitleColor,
        '--video-card-details': pl.itemDescriptionColor,
        '--video-card-thumbnail-bg': pl.thumbnailBg,
        '--video-card-thumbnail-radius': `${pl.thumbnailBorderRadius}px`,
        '--video-card-thumbnail-outline': pl.thumbnailOutline,
        '--video-card-line': `${token.lineWidth}px`,
        '--video-card-badge-bg': pl.thumbnailBadgeBg,
        '--video-card-badge-color': pl.thumbnailBadgeColor,
        '--video-card-badge-radius': `${pl.thumbnailBadgeBorderRadius}px`,
        '--video-card-badge-inset': `${token.paddingXXS}px`,
        '--video-card-focus': token.colorPrimary,
        gap: stacked ? token.marginXS : token.marginSM,
        // In a row, the end padding puts the small More button's centre under a select's arrow above it
        // (the Sort select, in the playlist): the select's padding plus half its arrow, less half the
        // button (12 + 6 - 12 = 6).
        padding: stacked
          ? token.paddingXS
          : `${token.paddingXS}px ${menu ? token.controlPaddingHorizontal + token.fontSizeIcon / 2 - token.controlHeightSM / 2 : token.marginSM}px ${token.paddingXS}px ${token.marginSM}px`,
        // The theme's type, so it reads the same wherever it's put.
        fontFamily: token.fontFamily,
        letterSpacing: typography.style.letterSpacing,
        ...style,
      }}
    >
      {hasLead && (
        // Checkbox, then the number (or the playing mark) at the end of a fixed 34px lead.
        <div className="video-card-lead">
          {checkbox}
          {playing ? (
            <PlayingIcon className="video-card-mark video-card-playing" />
          ) : (
            index != null && (
              <span className="video-card-mark video-card-index" aria-hidden style={meta}>
                {index}
              </span>
            )
          )}
          {grip}
        </div>
      )}

      <div className="video-card-thumbnail">
        {/* draggable={false}: dragging the card carries the card, not a copy of the image. */}
        {thumbnail && <img src={thumbnail} alt="" loading="lazy" decoding="async" draggable={false} />}
        {duration && (
          <span className="video-card-duration" aria-hidden style={{ ...meta, paddingInline: token.paddingXXS }}>
            {duration}
          </span>
        )}
        {/* Stacked, the checkbox and handle sit over the picture's top corners. */}
        {stacked && checkbox && <span className="video-card-overlay video-card-overlay-start">{checkbox}</span>}
        {stacked && grip && <span className="video-card-overlay video-card-overlay-end">{grip}</span>}
      </div>

      <div className="video-card-body">
        <div className="video-card-info">
          {onClick ? (
            <button
              type="button"
              className="video-card-title"
              aria-describedby={shownDetails.length || said.length ? detailsId : undefined}
              onClick={onClick}
              style={titleStyle}
            >
              {stacked && playing && <PlayingIcon className="video-card-title-mark" />}
              {title}
            </button>
          ) : (
            <span className="video-card-title" style={titleStyle}>
              {title}
            </span>
          )}
          {(shownDetails.length > 0 || said.length > 0) && (
            <span id={detailsId} className="video-card-details" style={meta}>
              {shownDetails.map((line, i) => (
                <span key={i} className="video-card-ellipsis">
                  {line}
                </span>
              ))}
              {said.map((line) => (
                <span key={line} className="video-card-sr-only">
                  {line}
                </span>
              ))}
            </span>
          )}
        </div>

        {people.length > 0 && !stacked && (
          <div className="video-card-people video-card-raised" role="img" aria-label={peopleLabel ?? `With ${people.map((p) => p.name).join(', ')}`}>
            {/* The "+N" avatar is solid (overlapping avatars don't show through) with body text, so it reads in both modes. */}
            <Avatar.Group size="small" max={{ count: 3, style: { ...initialsStyle, backgroundColor: token.colorBorder, color: token.colorText } }}>
              {people.map((person) => (
                <Avatar
                  key={person.name}
                  src={person.avatar}
                  style={{
                    ...initialsStyle,
                    ...(person.avatar ? null : { backgroundColor: avatarColor(token, person.name), color: token.colorWhite }),
                  }}
                >
                  {person.name[0]}
                </Avatar>
              ))}
            </Avatar.Group>
          </div>
        )}

        {more}
      </div>
    </Root>
  );
}
