'use client';

import { Typography, theme as antdTheme } from 'antd';
import './KeyboardShortcut.css';

// A label with its keyboard shortcut, for tooltips and menus. The keys use Typography's keyboard
// style, which is Figma's "Keyboard" component (Typography page, 1233:59039).

// Apple keyboards label their modifiers ⌘ and ⌥; others say Ctrl and Alt. Only call it in the
// browser (an event handler, or UI that only appears after one), so the server's guess never shows.
export function isApplePlatform() {
  return typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent);
}

/**
 * @param {object} props
 * @param {import('react').ReactNode} props.children The label.
 * @param {string | string[]} props.keys One key ("Esc") or a combination (["⌘", "Z"]).
 */
export function KeyboardShortcut({ children, keys }) {
  const { token } = antdTheme.useToken();
  return (
    <span className="keyboard-shortcut" style={{ gap: token.marginXS }}>
      {children}
      <span className="keyboard-shortcut-keys" style={{ gap: token.marginXXS }}>
        {[].concat(keys).map((key) => (
          <Typography.Text keyboard key={key}>
            {key}
          </Typography.Text>
        ))}
      </span>
    </span>
  );
}
