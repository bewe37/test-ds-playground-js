'use client';

import { useState } from 'react';
import { Button } from 'antd';
import { Dropdown } from '../Dropdown';
import { Chevron } from '../icons/Chevron';
import { Tooltip } from '../Tooltip';
import { SHAPE_SIZES } from './AnnotationDrawing';

// The drawing's size, beside its colour in the annotation card: Small, Medium or Large. For text,
// the type's size; for the rest, the stroke's weight. It sets the next shape's, or the selected one's.
// A plain dropdown, as the hold is: the size, drawn, and a chevron.

const keys = Object.keys(SHAPE_SIZES);

// What a size looks like: "Aa" at that size for text, a stroke of that weight for the rest. Drawn at
// screen sizes, in proportion to the drawing's own.
function SizeGlyph({ size, text }) {
  if (text) {
    const px = { s: 11, m: 14, l: 18 }[size];
    return (
      <span className="player-size-glyph player-size-glyph-text" style={{ fontSize: px }} aria-hidden>
        Aa
      </span>
    );
  }
  const weight = { s: 1.5, m: 2.5, l: 4 }[size];
  return (
    <svg className="player-size-glyph" viewBox="0 0 16 16" width="16" height="16" aria-hidden>
      <line x1="3" y1="8" x2="13" y2="8" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" />
    </svg>
  );
}

/**
 * @param {object} props
 * @param {'s' | 'm' | 'l'} props.value
 * @param {(size: 's' | 'm' | 'l') => void} props.onChange
 * @param {boolean} [props.text] It's text's size (the Text tool, or a text selected): shown as type.
 */
export function SizeControl({ value, onChange, text = false }) {
  const [open, setOpen] = useState(false);
  const what = text ? 'Text size' : 'Size';
  return (
    <Dropdown
      label={what}
      placement="top"
      open={open}
      onOpenChange={setOpen}
      menu={{
        items: keys.map((key) => ({
          key,
          label: (
            <span className="player-size-item">
              <span className="player-size-item-glyph">
                <SizeGlyph size={key} text={text} />
              </span>
              {SHAPE_SIZES[key].label}
            </span>
          ),
        })),
        selectable: true,
        selectedKeys: [value],
        onClick: ({ key }) => onChange(key),
      }}
    >
      {/* The tooltip only when it's closed: open, the menu says what it is. */}
      <Tooltip title={open ? null : what}>
        <Button type="text" className="player-size" data-open={open || undefined} aria-label={`${what}: ${SHAPE_SIZES[value].label}`}>
          {/* A fixed slot, so Aa and the strokes don't move the chevron. */}
          <span className="player-size-value">
            <SizeGlyph size={value} text={text} />
          </span>
          <Chevron className="player-hold-chevron" />
        </Button>
      </Tooltip>
    </Dropdown>
  );
}
