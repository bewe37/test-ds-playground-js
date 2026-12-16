'use client';

import { Button, Segmented, theme as antdTheme } from 'antd';
import { Dropdown } from '../Dropdown';
import { Chevron } from '../icons/Chevron';
import { useComponentTokens } from '../useComponentTokens';
import './Player.css';

// The bar above the video (Code V1 "Clip workspace" Top bar, 388:5485): 64px, the view on the left
// (Full match or the open clip), the match on the right, a line along its bottom.

/**
 * @param {object} props
 * @param {'match' | 'clip'} props.mode
 * @param {(mode: 'match' | 'clip') => void} props.onModeChange
 * @param {boolean} [props.clipDisabled] No clip to open yet.
 * @param {{ key: string, label: string }[]} [props.matches] e.g. "Springboks vs New Zealand · Sep 18, 2026".
 * @param {string} [props.match]
 * @param {(key: string) => void} [props.onMatchChange]
 * @param {number} [props.height] Figma's 64px by default, its line included. Beside the sidebar, a page passes twice the
 *   sidebar's top line (sidebarTopLine) so the view switch and the match centre level with the logo.
 */
export function PlayerHeader({ mode, onModeChange, clipDisabled, matches = [], match, onMatchChange, height }) {
  const { token } = antdTheme.useToken();
  const player = useComponentTokens('Player');
  const current = matches.find((m) => m.key === match) ?? matches[0];
  return (
    <header
      className="player-header"
      style={{
        background: player.barBg ?? token.colorBgLayout,
        borderBottomColor: player.barBorderColor ?? token.colorSplit,
        paddingInline: token.padding,
        ...(height && { height }),
        fontFamily: token.fontFamily,
      }}
    >
      <Segmented
        aria-label="View"
        value={mode}
        onChange={onModeChange}
        options={[
          { value: 'match', label: 'Full match' },
          { value: 'clip', label: 'Clip', disabled: clipDisabled },
        ]}
      />
      {current && (
        <Dropdown
          label="Match"
          menu={{
            items: matches.map((m) => ({ key: m.key, label: m.label })),
            selectable: true,
            selectedKeys: [current.key],
            onClick: ({ key }) => onMatchChange?.(key),
          }}
        >
          <Button aria-label={`Match, ${current.label}`} className="player-header-match">
            {current.label}
            <Chevron />
          </Button>
        </Dropdown>
      )}
    </header>
  );
}
