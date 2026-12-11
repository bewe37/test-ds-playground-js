import { useComponentTokens } from '../../../../components/useComponentTokens';

// Prism's Components/Coding Block tokens: a block on the coding page (a video, codes, tags, events).
// Each derived from a global one; not in the Figma export yet, so exported values, once there, win.
// - headerBg: the header's tint, over the block's content, as a settings card's head has.
// - headerArrangingBg: in edit mode, where the header is the block's handle: a step stronger.
export function prepareCodingBlockTokens(token) {
  return {
    headerBg: token.colorFillQuaternary,
    headerArrangingBg: token.colorFillTertiary,
  };
}

/** The Coding Block tokens for the current theme: the derived ones, with any the theme sets over them. */
export function useCodingBlockTokens(token) {
  return { ...prepareCodingBlockTokens(token), ...useComponentTokens('CodingBlock') };
}

/** The tokens as the CSS variables the blocks read. */
export function codingBlockVars(tokens) {
  return {
    '--coding-block-head-bg': tokens.headerBg,
    '--coding-block-head-arranging-bg': tokens.headerArrangingBg,
  };
}
