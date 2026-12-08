import { theme as antdTheme } from 'antd';
import { useComponentTokens } from './useComponentTokens';

// Figma's Components/Playlist tokens and the global tokens they alias, as antd derives its own
// component tokens. The theme overrides any of them (see applyCustomComponents in theme.js).
function preparePlaylistTokens(token) {
  return {
    panelBg: token.colorBgContainer,
    panelBorderColor: token.colorSplit,
    itemHoverBg: token.colorFillQuaternary,
    itemActiveBg: token.colorFillTertiary,
    itemBorderRadius: token.borderRadius,
    itemIndexColor: token.colorTextTertiary,
    itemTitleColor: token.colorText,
    itemDescriptionColor: token.colorTextSecondary,
    thumbnailBg: token.colorFillTertiary,
    thumbnailBorderRadius: token.borderRadiusSM,
    thumbnailOutline: token.colorBorderSecondary,
    // Raw in Figma: the duration badge stays dark over any frame.
    thumbnailBadgeBg: 'rgba(0, 0, 0, 0.72)',
    thumbnailBadgeColor: token.colorWhite,
    thumbnailBadgeBorderRadius: token.borderRadiusXS,
    // The Playlists thumbnail view's card (Prism "Playlist / Playlist card", 26440:2133): a larger
    // picture than a clip row's, so rounder, and dimmed under Play on hover.
    cardThumbnailBorderRadius: token.borderRadiusLG,
    cardMaskBg: token.colorBgMask,
    commentColor: token.colorText,
    commentMetaColor: token.colorTextSecondary,
    composerBg: token.colorFillTertiary,
    composerActiveBg: token.colorBgContainer,
    composerActiveBorderColor: token.colorPrimary,
    composerPlaceholderColor: token.colorTextTertiary,
    voiceWaveColor: token.colorText,
    voiceWaveRestColor: token.colorTextQuaternary,
    voiceRecordingColor: token.colorError,
    // Raw in Figma: the green of a comment's moment in the clip (the time chip, Pin at).
    timestampColor: '#21c55d',
    timestampBg: 'rgba(33, 197, 93, 0.12)',
  };
}

// The Playlist tokens, the theme's overrides on top. Shared by the playlist panel and the video card.
export function usePlaylistTokens() {
  const { token } = antdTheme.useToken();
  return { ...preparePlaylistTokens(token), ...useComponentTokens('Playlist') };
}
