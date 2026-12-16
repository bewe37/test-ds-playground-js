'use client';

import { useState } from 'react';
import { Button } from 'antd';
import { Dropdown } from '../Dropdown';
import { Chevron } from '../icons/Chevron';
import { Tooltip } from '../Tooltip';

// How long the frame holds when the drawing shows, or no hold (it plays straight on). In the
// annotation card's toolbar, a plain dropdown: the length (or "No hold") and a chevron. While a voice
// note records, the length counts up with it, as the note will set it.

export const MAX_HOLD = 30;
const lengths = [1, 2, 3, 5, 8, 10, 15, 30];

/**
 * @typedef {{ type: 'hold', seconds: number } | { type: 'none' }} Hold
 */

/**
 * @param {object} props
 * @param {Hold} props.hold
 * @param {(hold: Hold) => void} props.onChange
 * @param {number} props.fitted The length that fits the note (its reading time, or the voice note's length), offered first.
 * @param {boolean} [props.voice] The fitted length is a voice note's.
 * @param {number | null} [props.recording] A voice note's seconds so far, while it records: its length will be the hold's.
 */
export function HoldControl({ hold, onChange, fitted, voice, recording }) {
  const [open, setOpen] = useState(false);
  const holding = hold.type === 'hold';
  // The usual lengths and the one that fits the note; never shorter than a voice note.
  const offered = [...new Set([...lengths, fitted])].filter((n) => !voice || n >= fitted).sort((a, b) => a - b);
  const items = [{ key: 'none', label: 'No hold' }, { type: 'divider' }, ...offered.map((n) => ({ key: String(n), label: `${n} s` }))];

  return (
    <Dropdown
      label="Hold the frame"
      placement="top"
      open={open}
      onOpenChange={setOpen}
      menu={{
        items,
        selectable: true,
        selectedKeys: [holding ? String(hold.seconds) : 'none'],
        onClick: ({ key }) => onChange(key === 'none' ? { type: 'none' } : { type: 'hold', seconds: Number(key) }),
      }}
    >
      {/* The tooltip only when it's closed: open, the menu says what it is. */}
      <Tooltip title={open ? null : 'Hold the frame'}>
        <Button
          type="text"
          className="player-hold"
          data-open={open || undefined}
          aria-label={recording != null ? 'Hold: as long as the voice note' : holding ? `Hold the frame for ${hold.seconds} seconds` : 'No hold'}
        >
          {/* A fixed slot, so "3 s", "15 s", "No hold" and the mic don't move what's beside them. */}
          <span className="player-hold-value">{recording != null ? `${Math.max(1, Math.ceil(recording))} s` : holding ? `${hold.seconds} s` : 'No hold'}</span>
          <Chevron className="player-hold-chevron" />
        </Button>
      </Tooltip>
    </Dropdown>
  );
}
