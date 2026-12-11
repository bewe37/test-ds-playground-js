'use client';

import { useRef, useState } from 'react';
import { Button, Popover, theme as antdTheme } from 'antd';
import { Chevron } from '../icons/Chevron';
import { Tooltip, tooltipStore } from '../Tooltip';
import './ColorPicker.css';

// A colour, picked from a dropdown: the trigger shows the colour with a chevron; it opens a grid of
// swatches, the picked one ringed. Picking one closes it. Arrow keys move around the grid, as in
// any grid of choices; Enter or Space picks. Each swatch's name is its tooltip: after a moment's
// hover, then following the pointer from swatch to swatch; arrowing onto one names it at once.

// Drawing colours: a strong row (from black to white) over a light row of the same hues, all
// fixed rather than themed, since they're drawn on video.
export const presetColors = [
  { label: 'Black', value: '#141414' },
  { label: 'Grey', value: '#8C8C8C' },
  { label: 'Red', value: '#FF4D4F' },
  { label: 'Orange', value: '#FA8C16' },
  { label: 'Yellow', value: '#FADB14' },
  { label: 'Green', value: '#52C41A' },
  { label: 'Cyan', value: '#13C2C2' },
  { label: 'Blue', value: '#4096FF' },
  { label: 'Purple', value: '#9254DE' },
  { label: 'Magenta', value: '#F759AB' },
  { label: 'White', value: '#FFFFFF' },
  { label: 'Light grey', value: '#BFBFBF' },
  { label: 'Pale grey', value: '#E8E8E8' },
  { label: 'Light red', value: '#FFCCC7' },
  { label: 'Light orange', value: '#FFE7BA' },
  { label: 'Light yellow', value: '#FFFFB8' },
  { label: 'Light green', value: '#D9F7BE' },
  { label: 'Light cyan', value: '#B5F5EC' },
  { label: 'Light blue', value: '#BAE0FF' },
  { label: 'Light purple', value: '#EFDBFF' },
  { label: 'Light magenta', value: '#FFD6E7' },
];

/**
 * @param {object} props
 * @param {string} props.value The picked colour.
 * @param {(color: string) => void} props.onChange
 * @param {{ label: string, value: string }[]} [props.colors] The choices, presetColors by default.
 * @param {number} [props.columns] Swatches per row, 11 by default.
 * @param {string} [props.label] What's being coloured, for its tooltip and screen readers. "Colour" by default.
 * @param {import('antd').PopoverProps['placement']} [props.placement] Where the grid opens, above by default.
 */
export function ColorPicker({ value, onChange, colors = presetColors, columns = 11, label = 'Colour', placement = 'top' }) {
  const { token } = antdTheme.useToken();
  const [open, setOpen] = useState(false);
  // The trigger, found through this: antd's Popover takes over the button's own ref.
  const rootRef = useRef(null);
  const focusTrigger = () => rootRef.current?.querySelector('.color-picker-trigger')?.focus();
  const gridRef = useRef(null);
  const picked = colors.find((c) => c.value.toLowerCase() === value?.toLowerCase());

  const pick = (color) => {
    onChange(color);
    setOpen(false);
    focusTrigger();
  };

  // Arrows move between swatches, wrapping at the ends of a row; Home and End go to the first and last.
  const onGridKeyDown = (e) => {
    const swatches = [...gridRef.current.querySelectorAll('.color-picker-swatch')];
    const at = swatches.indexOf(document.activeElement);
    if (at < 0) return;
    const moves = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns,
      ArrowUp: -columns,
    };
    let next;
    if (e.key in moves) next = at + moves[e.key];
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = swatches.length - 1;
    else if (e.key === 'Escape') {
      e.stopPropagation();
      setOpen(false);
      focusTrigger();
      return;
    } else return;
    e.preventDefault();
    swatches[Math.min(swatches.length - 1, Math.max(0, next))].focus();
  };

  const grid = (
    <div
      ref={gridRef}
      className="color-picker-grid"
      role="radiogroup"
      aria-label={label}
      onKeyDown={onGridKeyDown}
      style={{
        gridTemplateColumns: `repeat(${columns}, 28px)`,
        '--color-picker-ring': token.colorText,
        '--color-picker-edge': token.colorBorder,
        '--color-picker-hover': token.colorFillSecondary,
      }}
    >
      {colors.map((c, i) => {
        const checked = c === picked;
        const rows = Math.ceil(colors.length / columns);
        // Its name on hover, or as the arrows reach it (not when the grid opens on a click). Out from
        // the grid: above the top row, below the bottom one, so it never covers another colour.
        const side = Math.floor(i / columns) < rows / 2 ? 'top' : 'bottom';
        return (
          <Tooltip key={c.value} title={c.label} placement={side}>
            <button
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={c.label}
              // Only the picked one is a tab stop; the arrows do the rest.
              tabIndex={checked || (!picked && c === colors[0]) ? 0 : -1}
              className="color-picker-swatch"
              style={{ '--swatch': c.value }}
              onClick={() => pick(c.value)}
            />
          </Tooltip>
        );
      })}
    </div>
  );

  return (
    <span ref={rootRef} className="color-picker">
      <Popover
        content={grid}
        trigger="click"
        placement={placement}
        arrow={false}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          // A swatch's name goes with the grid.
          if (!next) tooltipStore.hide();
        }}
        afterOpenChange={(visible) => {
          // Next frame: not from inside the popover's own update.
          if (visible) requestAnimationFrame(() => gridRef.current?.querySelector('[tabindex="0"]')?.focus());
        }}
      >
        {/* The tooltip only when it's closed: open, the grid says what it is. */}
        <Tooltip title={open ? null : label}>
          <Button
            type="text"
            className="color-picker-trigger"
            data-open={open || undefined}
            aria-label={`${label}: ${picked?.label ?? value}`}
            aria-haspopup="dialog"
            aria-expanded={open}
            style={{
              '--swatch': value,
              '--color-picker-edge': token.colorBorder,
              '--color-picker-open-bg': token.colorFillSecondary,
              '--color-picker-chevron': token.colorTextSecondary,
            }}
          >
            <span className="color-picker-current" aria-hidden />
            <Chevron className="color-picker-chevron" />
          </Button>
        </Tooltip>
      </Popover>
    </span>
  );
}
