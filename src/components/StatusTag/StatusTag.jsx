'use client';

import { Tag, theme as antdTheme } from 'antd';
import './StatusTag.css';

/** @typedef {'success' | 'info' | 'warning' | 'error' | 'neutral'} StatusTone */

// The colour each tone starts from. Info is the blue for something under way (the theme's own info colour is
// its black and white).
const bases = { success: 'colorSuccess', info: 'colorInfoText', warning: 'colorWarning', error: 'colorError' };

// Whether the theme is dark, from its surface: the chip works out its colours the same in Storybook and the app.
function isDark(hex) {
  const value = hex.replace('#', '');
  if (value.length < 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
}

/**
 * Prism "Status tag": a thing's state in a word or two, as a pill in its tone. A tint of the colour behind it,
 * the colour itself, darkened on light and lightened on dark, for the words, so they read at 4.5:1 or more.
 * Neutral, for a state that's over or doesn't need anything (Expired, Draft), in the theme's greys.
 *
 * @param {{ tone?: StatusTone, icon?: import('react').ReactNode, children: import('react').ReactNode,
 *   className?: string, style?: import('react').CSSProperties }} props
 */
export function StatusTag({ tone = 'neutral', icon, children, className, style, ...rest }) {
  const { token } = antdTheme.useToken();
  const dark = isDark(token.colorBgContainer);
  const base = bases[tone] && token[bases[tone]];
  const colors = base
    ? {
        '--status-tag-bg': `color-mix(in srgb, ${base} ${dark ? 18 : 12}%, ${token.colorBgContainer})`,
        '--status-tag-color': dark ? `color-mix(in srgb, ${base} 62%, #fff)` : `color-mix(in srgb, ${base} 56%, #000)`,
      }
    : { '--status-tag-bg': token.colorFillSecondary, '--status-tag-color': token.colorTextSecondary };
  return (
    <Tag
      variant="filled"
      icon={icon}
      className={['status-tag', className].filter(Boolean).join(' ')}
      data-tone={tone}
      style={{ ...colors, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
