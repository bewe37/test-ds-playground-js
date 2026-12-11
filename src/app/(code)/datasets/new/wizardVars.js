import { prepareSectionCardTokens } from '../../../../components/SectionCard';

// The wizard's colours, radii and type as CSS variables, from the theme's tokens. antd defines its own
// variables only inside its components, so the wizard's own elements (and the preview, which a modal
// renders outside the page) get theirs from here.

/**
 * @param {import('antd').GlobalToken} token
 * @param {string} [pageBg] The page's colour (Layout's bodyBg), behind the wizard's cards; the layout
 *   colour if not given.
 */
export function wizardVars(token, pageBg) {
  return {
    // The motion curve, here with the rest so it reaches wherever the wizard's parts are (its page, the
    // preview, a dataset's Settings): a transition naming an undefined variable doesn't run at all.
    '--wizard-ease-out': 'cubic-bezier(0.23, 1, 0.32, 1)',
    '--wizard-font-family': token.fontFamily,
    '--wizard-weight': token.fontWeightNormal ?? 500,
    '--wizard-weight-strong': token.fontWeightStrong,
    // Heading/4, the step titles: 18/26.
    '--wizard-title-size': `${token.fontSizeHeading4}px`,
    '--wizard-title-line': `${Math.round(token.fontSizeHeading4 * token.lineHeightHeading4)}px`,
    '--wizard-color-text': token.colorText,
    '--wizard-color-text-secondary': token.colorTextSecondary,
    '--wizard-color-text-quaternary': token.colorTextQuaternary,
    '--wizard-color-text-placeholder': token.colorTextPlaceholder,
    '--wizard-color-bg-container': token.colorBgContainer,
    // The page behind the cards, and the footer when it sticks over it: the other pages' colour, a step
    // under the cards (#101012 under #161617 dark, #fafafa under white light), so the cards stand off it.
    '--wizard-color-bg-page': pageBg ?? token.colorBgLayout,
    '--wizard-color-border': token.colorBorder,
    '--wizard-color-split': token.colorSplit,
    '--wizard-color-fill-tertiary': token.colorFillTertiary,
    '--wizard-color-fill-quaternary': token.colorFillQuaternary,
    // A row's head (Section Card's itemHeaderBg), for rows outside a card (the flow's own); a card sets
    // its own over this, with any the theme gives it.
    '--section-item-head-bg': prepareSectionCardTokens(token).itemHeaderBg,
    '--wizard-color-primary-border': token.colorPrimaryBorder,
    '--wizard-color-error': token.colorError,
    '--wizard-border-radius': `${token.borderRadius}px`,
    '--wizard-border-radius-lg': `${token.borderRadiusLG}px`,
    '--wizard-border-radius-sm': `${token.borderRadiusSM}px`,
    '--wizard-scroll-thumb': token.colorFill,
    '--wizard-scroll-thumb-hover': token.colorTextQuaternary,
  };
}
