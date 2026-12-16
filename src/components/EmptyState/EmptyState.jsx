'use client';

import { theme as antdTheme } from 'antd';
import { HairlineFigure } from './HairlineFigure';

// A page with nothing in it yet: a small Hairline figure of what would hold its things, holding none,
// then what's missing, a line on what it's for, and the way to add the first. Centred in the room it's
// given (a table's body, what's left of a page).

/**
 * @param {{
 *   figure: string,
 *   title: import('react').ReactNode,
 *   description?: import('react').ReactNode,
 *   action?: import('react').ReactNode,
 *   plate?: string,
 * }} props `figure`: a Hairline figure's name (public/hairline). `plate`: the colour behind it.
 */
export function EmptyState({ figure, title, description, action, plate }) {
  const { token } = antdTheme.useToken();
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        paddingBlock: `${token.paddingLG}px ${token.paddingXL}px`,
        paddingInline: token.padding,
      }}
    >
      {/* The figure's frame keeps room round the drawing for it to move in (a fifth of it above and below
          at rest), so it's drawn into the padding a little, to sit at the text's distance. */}
      <div style={{ marginBlock: `-${token.marginMD}px -${token.marginLG}px` }}>
        <HairlineFigure name={figure} plate={plate} />
      </div>
      <p style={{ margin: `${token.marginXS}px 0 0`, color: token.colorText, fontSize: token.fontSize, lineHeight: token.lineHeight, fontWeight: token.fontWeightNormal }}>
        {title}
      </p>
      {description && (
        <p
          style={{
            margin: `${token.marginXXS}px 0 0`,
            maxWidth: 360,
            color: token.colorTextSecondary,
            fontSize: token.fontSize,
            lineHeight: token.lineHeight,
            textWrap: 'balance',
          }}
        >
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: token.margin }}>{action}</div>}
    </div>
  );
}
