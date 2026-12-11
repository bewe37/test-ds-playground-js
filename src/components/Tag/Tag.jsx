'use client';

import { Tag as AntTag, theme as antdTheme } from 'antd';
import './Tag.css';

/** @typedef {'success' | 'info' | 'warning' | 'error' | 'neutral'} TagTone */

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
 * Prism "Tag": a short word or two attached to something.
 *
 * - filled (the default): its state, as a pill in its tone ("Ready", "2 failed"). A tint of the tone's colour
 *   behind, the colour itself, darkened on light and lightened on dark, for the words, so they read at 4.5:1
 *   or more. Neutral for a state that's over or needs nothing (Expired, Draft), in the theme's greys.
 * - outlined: what it is, as a label (a team, a type, one of a set): antd's outlined tag, in the theme's
 *   greys unless given a tone. No margin of its own: space a row with a gap.
 *
 * Anything else antd's Tag takes (closable, onClose…) passes through.
 *
 * @param {{ variant?: 'filled' | 'outlined', tone?: TagTone, icon?: import('react').ReactNode,
 *   children: import('react').ReactNode, className?: string, style?: import('react').CSSProperties }} props
 */
export function Tag({ variant = 'filled', tone = 'neutral', icon, children, className, style, ...rest }) {
  const { token } = antdTheme.useToken();
  const dark = isDark(token.colorBgContainer);
  const base = bases[tone] && token[bases[tone]];
  const words = base && (dark ? `color-mix(in srgb, ${base} 62%, #fff)` : `color-mix(in srgb, ${base} 56%, #000)`);
  let colors;
  if (variant === 'outlined') {
    // antd's own outline and greys; a tone colours the words and the line.
    colors = base ? { '--tag-color': words, '--tag-border': `color-mix(in srgb, ${base} 45%, ${token.colorBgContainer})` } : {};
  } else {
    colors = base
      ? { '--tag-bg': `color-mix(in srgb, ${base} ${dark ? 18 : 12}%, ${token.colorBgContainer})`, '--tag-color': words }
      : { '--tag-bg': token.colorFillSecondary, '--tag-color': token.colorTextSecondary };
  }
  return (
    <AntTag
      variant={variant}
      icon={icon}
      className={['tag', className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-tone={tone}
      style={{ ...colors, ...style }}
      {...rest}
    >
      {children}
    </AntTag>
  );
}
