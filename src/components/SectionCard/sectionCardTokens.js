import { theme as antdTheme } from 'antd';
import { fade } from '../fade';
import { useComponentTokens } from '../useComponentTokens';

// Prism's Components/Section Card tokens, each derived from a global one (like antd's components').
// Not in the Figma export yet: exported values, once they're there, win.
// - headerBg: the head's tint, so a section's name and what it's for read apart from its settings. Most
//   of the quietest fill (2% black light, 4% white dark), at 60%: a tint, not a band.
// - itemHeaderBg: a row's head inside the card (a tag type, a stream tag, a field, a code's detail), so
//   each reads as a thing on the card rather than an outline on it. Quieter than the card's head, at 40%,
//   so the card's stays the stronger of the two.
export function prepareSectionCardTokens(token) {
  return {
    headerBg: fade(token.colorFillQuaternary, 0.6),
    itemHeaderBg: fade(token.colorFillQuaternary, 0.4),
  };
}

/** The Section Card tokens for the current theme: the derived ones, with any the theme sets over them. */
export function useSectionCardTokens() {
  const { token } = antdTheme.useToken();
  return {
    token,
    tokens: { ...prepareSectionCardTokens(token), ...useComponentTokens('SectionCard') },
  };
}

/** The tokens as the CSS variables the card, and the rows in it, read. */
export function sectionCardVars(tokens) {
  return {
    '--section-card-head-bg': tokens.headerBg,
    '--section-item-head-bg': tokens.itemHeaderBg,
  };
}
