'use client';

import { theme as antdTheme } from 'antd';
import { usePlaylistTokens } from '../playlistTokens';
import './Thumbnail.css';

// The picture both cards show (Media Card for one item, Collection Card for a group of them): a 16:9
// box with the image cut to fill it, a hairline over its edge so light frames don't bleed into the
// page, and a dark label over its corner that reads on any frame (a duration, a count). With nothing
// in it yet, a dashed box saying so. Colours and radii are the Playlist tokens.
//
// The label and the empty words are shown, not read: say them with the card's name.

/**
 * @param {object} props
 * @param {string} [props.src] Image URL. Without one, the box's fill shows.
 * @param {import('react').ReactNode} [props.badge] The label over the corner, e.g. "0:22" or "12 clips".
 * @param {import('react').ReactNode} [props.empty] Shows the empty box with these words (and an icon) in the middle, in place of the picture and label.
 * @param {'small' | 'default'} [props.size] Small for a list row's picture (the label 4px in, light), default for a card's (8px in, normal weight).
 * @param {string} [props.className]
 * @param {import('react').CSSProperties} [props.style]
 */
export function Thumbnail({ src, badge, empty, size = 'default', className, style }) {
  const { token } = antdTheme.useToken();
  const pl = usePlaylistTokens();
  const small = size === 'small';
  const type = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM };
  // A row's duration is light, like the details beside it; a card's count is normal weight.
  const badgeType = { ...type, fontWeight: small ? token.fontWeightLight : token.fontWeightNormal };

  return (
    <div
      className={['thumbnail', className].filter(Boolean).join(' ')}
      data-empty={empty ? '' : undefined}
      style={{
        '--thumbnail-radius': `${pl.thumbnailBorderRadius}px`,
        '--thumbnail-bg': pl.thumbnailBg,
        '--thumbnail-outline': pl.thumbnailOutline,
        '--thumbnail-line': `${token.lineWidth}px`,
        '--thumbnail-empty-bg': token.colorFillQuaternary,
        '--thumbnail-empty-border': token.colorBorder,
        '--thumbnail-empty-color': token.colorTextDisabled,
        '--thumbnail-badge-bg': pl.thumbnailBadgeBg,
        '--thumbnail-badge-color': pl.thumbnailBadgeColor,
        '--thumbnail-badge-radius': `${pl.thumbnailBadgeBorderRadius}px`,
        '--thumbnail-badge-inset': `${small ? token.paddingXXS : token.paddingXS}px`,
        // A card's larger label gets a little more room either side of its words.
        '--thumbnail-badge-pad': `${small ? token.paddingXXS : token.paddingXXS + 2}px`,
        ...style,
      }}
    >
      {empty ? (
        <span className="thumbnail-empty" style={type} aria-hidden>
          {empty}
        </span>
      ) : (
        <>
          {/* draggable={false}: dragging a card carries the card, not a copy of the image. */}
          {src && <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />}
          {badge != null && badge !== '' && (
            <span className="thumbnail-badge" style={badgeType} aria-hidden>
              {badge}
            </span>
          )}
        </>
      )}
    </div>
  );
}
