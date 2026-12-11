'use client';

import { CaretRightFilled, MoreOutlined, PlaySquareOutlined } from '@ant-design/icons';
import { Button, theme as antdTheme } from 'antd';
import { OverflowMenu } from '../OverflowMenu';
import { typography } from '../../theme';
import { usePlaylistTokens } from '../playlistTokens';
import { Tooltip } from '../Tooltip';
import './CollectionCard.css';

// Prism "Collection card" (Figma 26440:2133, the Playlists thumbnail view): a collection of things (a
// playlist's clips, a folder's files) as its first item's 16:9 thumbnail with how many it holds, then its
// name, and a line under it (who owns it, when it was last changed). The name is a link to the collection
// whose hit area covers the card.
//
// States: hovered or focused (the picture dims under a Play mark, and More shows; on a touch screen
// More always shows), empty (nothing in it: a dashed box saying so, no count or Play).

/**
 * @param {object} props
 * @param {string} props.name
 * @param {string} props.href Where the card goes: the collection.
 * @param {number} props.count How many things it holds. None makes it the empty card.
 * @param {{ one: string, other: string }} [props.noun] What it holds, for the count ("12 clips"). Items by default.
 * @param {import('react').ReactNode} [props.emptyLabel] The empty card's words. "No {noun.other} yet" by default.
 * @param {import('react').ReactNode} [props.emptyIcon] The empty card's icon. A play square by default.
 * @param {string} [props.thumbnail] Image URL: its first item's picture.
 * @param {import('react').ReactNode} [props.meta] The line under the name, e.g. "You · Oct 22".
 * @param {import('antd').MenuProps} [props.menu] Shows the More button and its menu.
 * @param {import('react').ElementType} [props.linkAs] What renders the link, e.g. Next's Link. An <a> by default.
 * @param {boolean} [props.hovered] Shows the hover look without a pointer over it, for previews and docs.
 * @param {string} [props.className]
 * @param {import('react').CSSProperties} [props.style]
 */
const ITEMS = { one: 'item', other: 'items' };

export function CollectionCard({
  name,
  href,
  count,
  noun = ITEMS,
  emptyLabel,
  emptyIcon,
  thumbnail,
  meta,
  menu,
  linkAs: LinkAs = 'a',
  hovered = false,
  className,
  style,
}) {
  const { token } = antdTheme.useToken();
  const pl = usePlaylistTokens();
  const empty = count === 0;
  const counted = `${count} ${count === 1 ? noun.one : noun.other}`;
  const small = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM };

  return (
    <div
      className={['collection-card', className].filter(Boolean).join(' ')}
      data-empty={empty || undefined}
      data-hovered={hovered || undefined}
      style={{
        '--collection-card-radius': `${pl.cardThumbnailBorderRadius}px`,
        '--collection-card-thumbnail-bg': pl.thumbnailBg,
        '--collection-card-outline': pl.thumbnailOutline,
        '--collection-card-line': `${token.lineWidth}px`,
        '--collection-card-mask': pl.cardMaskBg,
        '--collection-card-empty-bg': token.colorFillQuaternary,
        '--collection-card-empty-border': token.colorBorder,
        '--collection-card-empty-color': token.colorTextDisabled,
        '--collection-card-badge-bg': pl.thumbnailBadgeBg,
        '--collection-card-badge-color': pl.thumbnailBadgeColor,
        '--collection-card-badge-radius': `${pl.thumbnailBadgeBorderRadius}px`,
        '--collection-card-inset': `${token.paddingXS}px`,
        '--collection-card-button-radius': `${token.borderRadius}px`,
        '--collection-card-title': pl.itemTitleColor,
        '--collection-card-meta': pl.itemDescriptionColor,
        '--collection-card-focus': token.colorPrimary,
        gap: token.marginXS,
        fontFamily: token.fontFamily,
        letterSpacing: typography.style.letterSpacing,
        ...style,
      }}
    >
      <div className="collection-card-thumbnail">
        {empty ? (
          <span className="collection-card-empty" style={small} aria-hidden>
            {emptyIcon ?? <PlaySquareOutlined style={{ fontSize: 20 }} aria-hidden />}
            {emptyLabel ?? `No ${noun.other} yet`}
          </span>
        ) : (
          <>
            {thumbnail && <img src={thumbnail} alt="" loading="lazy" decoding="async" draggable={false} />}
            <span className="collection-card-play" aria-hidden>
              <CaretRightFilled />
            </span>
            <span className="collection-card-count" aria-hidden style={{ ...small, fontWeight: token.fontWeightNormal }}>
              {counted}
            </span>
          </>
        )}
      </div>

      <div className="collection-card-info">
        <LinkAs
          href={href}
          className="collection-card-title"
          style={{ fontSize: token.fontSize, lineHeight: token.lineHeight, fontWeight: token.fontWeightNormal }}
        >
          {name}
          {/* The count is on the picture, hidden from screen readers there: said with the name instead. */}
          <span className="collection-card-sr-only">, {empty ? `no ${noun.other}` : counted}</span>
        </LinkAs>
        {meta && (
          <span className="collection-card-meta" style={{ ...small, fontWeight: token.fontWeightLight }}>
            {meta}
          </span>
        )}
      </div>

      {menu && (
        <OverflowMenu title={name} placement="bottomRight" menu={menu}>
          <Tooltip title="More actions">
            <Button size="small" icon={<MoreOutlined />} aria-label={`More actions for ${name}`} className="collection-card-more" />
          </Tooltip>
        </OverflowMenu>
      )}
    </div>
  );
}
