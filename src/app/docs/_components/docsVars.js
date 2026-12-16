// The docs' colours, type and radii as CSS variables, from the theme's tokens, as the app's pages get
// theirs (antd defines its own variables only inside its components). The surfaces are the app's: the
// page in Layout's bodyBg, the sidebar in the app sidebar's colour (Menu's), cards and code on the
// container colour, so the docs read as part of the same product in both modes (on dark, page and sidebar
// a step darker: see below).

const type = (name, size, lineHeight) => ({
  [`--docs-size-${name}`]: `${size}px`,
  [`--docs-line-${name}`]: `${Math.round(size * lineHeight)}px`,
});

/**
 * @param {import('antd').GlobalToken} token
 * @param {{ menu: object, layout: object, mode: 'light' | 'dark' }} parts
 */
export function docsVars(token, { menu, layout, mode }) {
  const dark = mode === "dark";
  // Code colours: antd's palettes, a step lighter on dark so each keeps 4.5:1 on the code block.
  const step = dark ? 8 : 7;
  return {
    // On dark, the docs sit a step under the app's surfaces (bodyBg #101012, the sidebar #0c0c0e), so the
    // examples' stages and cards stand off the page more. Light keeps the app's own.
    "--docs-page": dark ? "#050505" : (layout.bodyBg ?? token.colorBgLayout),
    "--docs-sidebar": dark
      ? "#060607"
      : (menu.itemBg ?? token.colorBgContainer),
    "--docs-sidebar-hover": dark
      ? menu.darkItemHoverBg
      : (menu.itemHoverBg ?? token.colorFillTertiary),
    "--docs-sidebar-selected": dark
      ? menu.darkItemSelectedBg
      : (menu.itemSelectedBg ?? token.colorFillSecondary),
    "--docs-edge": dark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.08)",
    "--docs-surface": token.colorBgContainer,
    "--docs-text": token.colorText,
    "--docs-text-secondary": token.colorTextSecondary,
    "--docs-text-tertiary": token.colorTextTertiary,
    "--docs-split": token.colorSplit,
    "--docs-border": token.colorBorderSecondary,
    "--docs-border-strong": token.colorBorder,
    "--docs-fill": token.colorFillTertiary,
    "--docs-fill-quiet": token.colorFillQuaternary,
    "--docs-focus": token.colorPrimaryBorder,
    "--docs-brand": token.colorSuccess,
    "--docs-link": token.colorText,
    "--docs-error": token.colorError,
    "--docs-font": token.fontFamily,
    "--docs-font-code": token.fontFamilyCode,
    "--docs-weight": token.fontWeightNormal ?? 500,
    "--docs-weight-strong": token.fontWeightStrong,
    // The type scale: the page title at Heading 2, sections at Heading 4, the lede at LG, body at the
    // base size, each on its own line height.
    ...type("h1", token.fontSizeHeading2, token.lineHeightHeading2),
    ...type("h2", token.fontSizeHeading4, token.lineHeightHeading4),
    ...type("h3", token.fontSizeLG, token.lineHeightLG),
    ...type("lede", token.fontSizeLG, token.lineHeightLG),
    ...type("body", token.fontSize, token.lineHeight),
    ...type("sm", token.fontSizeSM, token.lineHeightSM),
    "--docs-radius-sm": `${token.borderRadiusSM}px`,
    "--docs-radius": `${token.borderRadius}px`,
    "--docs-radius-lg": `${token.borderRadiusLG}px`,
    "--docs-code-keyword": token[`purple-${step}`],
    "--docs-code-string": token[`green-${step}`],
    "--docs-code-tag": token[`blue-${step}`],
    "--docs-code-component": token[`cyan-${step}`],
    "--docs-code-attr": token[`gold-${step}`],
    "--docs-code-comment": token.colorTextTertiary,
    "--docs-ease-out": "cubic-bezier(0.23, 1, 0.32, 1)",
    "--docs-ease-drawer": "cubic-bezier(0.32, 0.72, 0, 1)",
  };
}
