import { theme as antdTheme } from 'antd';
import { useComponentTokens } from './useComponentTokens';

// Prism's Components/Player tokens, each an alias of a global one (Figma's values in both modes).
// Exported values, once they're there, win.
function preparePlayerTokens(token) {
  return {
    barBg: token.colorBgLayout,
    barBorderColor: token.colorSplit,
    rulerTickColor: token.colorTextTertiary,
    rulerLabelColor: token.colorTextSecondary,
    trackBg: token.colorFillQuaternary,
    clipBg: token.colorFillTertiary,
    clipColor: token.colorTextSecondary,
    clipBorderRadius: token.borderRadius,
    clipActiveBg: token.colorFillSecondary,
    clipActiveColor: token.colorText,
    clipSelectedBg: token.colorFillSecondary,
    clipSelectedColor: token.colorText,
    clipSelectedBorderColor: token.colorText,
    clipHandleColor: token.colorText,
    clipDraftBg: token.colorSuccessBg,
    clipDraftBorderColor: token.colorSuccess,
    clipDraftColor: token.colorText,
    clipDraftHandleColor: token.colorSuccess,
    playheadColor: token.colorBgSolid,
    playheadTimeColor: token.colorBgLayout,
    playheadTimeBorderRadius: token.borderRadiusSM,
    markerBg: token.blue6,
    // Initials on the author's colour, as on an avatar: primary white in both modes.
    markerColor: token.colorWhite,
    markerBorderColor: token.colorBgLayout,
    markerHoverBorderColor: token.colorText,
    markerBadgeBg: token.colorText,
    markerBadgeBorderColor: token.colorBgLayout,
    cardBg: token.colorBgElevated,
    cardBorderColor: token.colorBorder,
    // Prism's borderRadiusXL, which antd has no token for.
    cardBorderRadius: 12,
    // "Player / Annotation card" (Figma 26408:1293): the picked drawing tool.
    toolActiveBg: token.colorFillSecondary,
  };
}

// The Player tokens as the CSS variables the player's parts read: its bar, the timeline and the
// transport. Each part sets them on its own root, so it works on its own or inside the bar (where
// the bar's set them already).
export function playerVars(token, tokens) {
  return {
    '--player-bar-bg': tokens.barBg,
    '--player-bar-border': tokens.barBorderColor,
    '--player-split': token.colorSplit,
    '--player-text': token.colorText,
    '--player-text-secondary': token.colorTextSecondary,
    '--player-tick': tokens.rulerTickColor,
    '--player-tick-label': tokens.rulerLabelColor,
    '--player-track-bg': tokens.trackBg,
    '--player-clip-bg': tokens.clipBg,
    // The Segmented thumb's edge, so clips side by side read apart, in the same style.
    '--player-clip-edge-color': tokens.clipEdgeColor ?? token.colorBorderSecondary,
    '--player-clip-contact': tokens.clipContactShadow ?? 'none',
    '--player-clip-color': tokens.clipColor,
    '--player-clip-radius': `${tokens.clipBorderRadius}px`,
    '--player-clip-active-bg': tokens.clipActiveBg,
    '--player-clip-active-color': tokens.clipActiveColor,
    '--player-clip-selected-bg': tokens.clipSelectedBg,
    '--player-clip-selected-color': tokens.clipSelectedColor,
    '--player-clip-selected-border': tokens.clipSelectedBorderColor,
    '--player-clip-handle': tokens.clipHandleColor,
    '--player-clip-draft-bg': tokens.clipDraftBg,
    '--player-clip-draft-border': tokens.clipDraftBorderColor,
    '--player-clip-draft-color': tokens.clipDraftColor,
    '--player-clip-draft-handle': tokens.clipDraftHandleColor,
    '--player-playhead': tokens.playheadColor,
    '--player-playhead-time': tokens.playheadTimeColor,
    '--player-playhead-radius': `${tokens.playheadTimeBorderRadius}px`,
    '--player-marker-color': tokens.markerColor,
    '--player-marker-border': tokens.markerBorderColor,
    '--player-marker-hover-border': tokens.markerHoverBorderColor,
    '--player-marker-badge-bg': tokens.markerBadgeBg,
    '--player-marker-badge-border': tokens.markerBadgeBorderColor,
    '--player-card-bg': tokens.cardBg,
    '--player-card-radius': `${tokens.cardBorderRadius}px`,
    // The floating surfaces' shadow (its 1px outline is the card's edge).
    '--player-card-shadow': token.boxShadowSecondary,
    '--player-active-border': tokens.clipSelectedBorderColor,
    '--player-radius-xs': `${token.borderRadiusXS}px`,
    '--player-radius': `${token.borderRadius}px`,
    '--player-focus-ring': `${token.lineWidthFocus}px solid ${token.colorPrimaryBorder}`,
    '--player-duration': token.motionDurationMid,
    // Hovering the timeline: where a press would land, quieter than the playhead.
    '--player-hover-line': token.colorTextQuaternary,
    '--player-hover-bg': token.colorBorder,
    '--player-hover-color': token.colorText,
    // The overview strip: the match, its clips, the part in view and the playhead.
    '--player-overview-bg': token.colorFillTertiary,
    '--player-overview-clip': token.colorTextQuaternary,
    '--player-overview-window': token.colorFillSecondary,
    '--player-overview-window-edge': token.colorTextTertiary,
  };
}

// What the annotation card, its hold popover and the voice note read, as CSS variables. Set on
// whatever holds the card: the player's controls, or a standalone Annotator.
export function annotationVars(token, tokens) {
  return {
    '--player-text': token.colorText,
    '--player-text-secondary': token.colorTextSecondary,
    '--player-split': token.colorSplit,
    '--player-card-bg': tokens.cardBg,
    '--player-card-radius': `${tokens.cardBorderRadius}px`,
    '--player-card-shadow': token.boxShadowSecondary,
    '--player-tool-active-bg': tokens.toolActiveBg,
    '--player-time': token.colorSuccess,
    // Recording: the drawing red, bright in both modes (the dark theme's error red is muted).
    '--player-recording': '#FF4D4F',
    // The voice note's colours, as the playlist's composer has them.
    '--pl-voice-recording': token.colorError,
    '--pl-voice-wave': token.colorText,
    '--pl-voice-rest': token.colorTextQuaternary,
    '--pl-description-color': token.colorTextSecondary,
  };
}

export function usePlayerTokens() {
  const { token } = antdTheme.useToken();
  return {
    token,
    tokens: { ...preparePlayerTokens(token), ...useComponentTokens('Player') },
  };
}
