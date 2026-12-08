'use client';

import { CaretRightFilled, MoreOutlined, PlaySquareOutlined } from '@ant-design/icons';
import { Button, theme as antdTheme } from 'antd';
import { ActionMenu } from '../ActionMenu';
import { typography } from '../../theme';
import { usePlaylistTokens } from '../playlistTokens';
import { Tip } from '../Tip';
import './PlaylistCard.css';

// Prism "Playlist / Playlist card" (Figma 26440:2133), for the Playlists thumbnail view: the
// playlist's first clip as a 16:9 thumbnail with its clip count, then its name, and who owns it with
// when it was last edited. The name is a link to the playlist whose hit area covers the card.
//
// States: hovered or focused (the picture dims under a Play mark, and More shows; on a touch screen
// More always shows), empty (no clips: a dashed box saying so, no count or Play).

/**
 * @param {object} props
 * @param {string} props.name
 * @param {string} props.href Where the card goes: the playlist.
 * @param {number} props.clips How many clips. None makes it the empty card.
 * @param {string} [props.thumbnail] Image URL: its first clip's frame.
 * @param {import('react').ReactNode} [props.meta] The line under the name, e.g. "You · Oct 22".
 * @param {import('antd').MenuProps} [props.menu] Shows the More button and its menu.
 * @param {import('react').ElementType} [props.linkAs] What renders the link, e.g. Next's Link. An <a> by default.
 * @param {boolean} [props.hovered] Shows the hover look without a pointer over it, for previews and docs.
 * @param {string} [props.className]
 * @param {import('react').CSSProperties} [props.style]
 */
export function PlaylistCard({ name, href, clips, thumbnail, meta, menu, linkAs: LinkAs = 'a', hovered = false, className, style }) {
  const { token } = antdTheme.useToken();
  const pl = usePlaylistTokens();
  const empty = clips === 0;
  const count = `${clips} ${clips === 1 ? 'clip' : 'clips'}`;
  const small = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM };

  return (
    <div
      className={['playlist-card', className].filter(Boolean).join(' ')}
      data-empty={empty || undefined}
      data-hovered={hovered || undefined}
      style={{
        '--playlist-card-radius': `${pl.cardThumbnailBorderRadius}px`,
        '--playlist-card-thumbnail-bg': pl.thumbnailBg,
        '--playlist-card-outline': pl.thumbnailOutline,
        '--playlist-card-line': `${token.lineWidth}px`,
        '--playlist-card-mask': pl.cardMaskBg,
        '--playlist-card-empty-bg': token.colorFillQuaternary,
        '--playlist-card-empty-border': token.colorBorder,
        '--playlist-card-empty-color': token.colorTextDisabled,
        '--playlist-card-badge-bg': pl.thumbnailBadgeBg,
        '--playlist-card-badge-color': pl.thumbnailBadgeColor,
        '--playlist-card-badge-radius': `${pl.thumbnailBadgeBorderRadius}px`,
        '--playlist-card-inset': `${token.paddingXS}px`,
        '--playlist-card-button-radius': `${token.borderRadius}px`,
        '--playlist-card-title': pl.itemTitleColor,
        '--playlist-card-meta': pl.itemDescriptionColor,
        '--playlist-card-focus': token.colorPrimary,
        gap: token.marginXS,
        fontFamily: token.fontFamily,
        letterSpacing: typography.style.letterSpacing,
        ...style,
      }}
    >
      <div className="playlist-card-thumbnail">
        {empty ? (
          <span className="playlist-card-empty" style={small}>
            <PlaySquareOutlined style={{ fontSize: 20 }} aria-hidden />
            No clips yet
          </span>
        ) : (
          <>
            {thumbnail && <img src={thumbnail} alt="" loading="lazy" decoding="async" draggable={false} />}
            <span className="playlist-card-play" aria-hidden>
              <CaretRightFilled />
            </span>
            <span className="playlist-card-count" aria-hidden style={{ ...small, fontWeight: token.fontWeightNormal }}>
              {count}
            </span>
          </>
        )}
      </div>

      <div className="playlist-card-info">
        <LinkAs
          href={href}
          className="playlist-card-title"
          style={{ fontSize: token.fontSize, lineHeight: token.lineHeight, fontWeight: token.fontWeightNormal }}
        >
          {name}
          {/* The count is on the picture, hidden from screen readers there: said with the name instead. */}
          <span className="playlist-card-sr-only">, {empty ? 'no clips' : count}</span>
        </LinkAs>
        {meta && (
          <span className="playlist-card-meta" style={{ ...small, fontWeight: token.fontWeightLight }}>
            {meta}
          </span>
        )}
      </div>

      {menu && (
        <ActionMenu title={name} placement="bottomRight" menu={menu}>
          <Tip title="More actions">
            <Button size="small" icon={<MoreOutlined />} aria-label={`More actions for ${name}`} className="playlist-card-more" />
          </Tip>
        </ActionMenu>
      )}
    </div>
  );
}
