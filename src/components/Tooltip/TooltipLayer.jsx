'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { theme as antdTheme } from 'antd';
import { useComponentTokens } from '../useComponentTokens';
import { tooltipStore } from './tooltipStore';
import './Tooltip.css';

// The page's one tooltip (see Tooltip): put once inside the theme's ConfigProvider. It stays mounted;
// moving to another element, it slides there and its size eases to the new label, and the label
// fades in, so a run along a toolbar reads as one tooltip following the pointer. From nothing it
// fades and lifts in; it fades out faster than it came.

// Between the element and the tooltip, and kept from the window's edges.
const GAP = 6;
const MARGIN = 8;
// Longer than this, a label wraps (an annotation's comment).
const MAX_WIDTH = 280;

const noop = () => () => {};

// Where it goes for an element: centred on its side, flipped to the other side if there's no room,
// kept inside the window. Whole pixels, so its text stays sharp.
function place(rect, width, height, placement) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let side = placement;
  if (side === 'top' && rect.top - GAP - height < MARGIN) side = 'bottom';
  else if (side === 'bottom' && rect.bottom + GAP + height > vh - MARGIN) side = 'top';
  else if (side === 'right' && rect.right + GAP + width > vw - MARGIN) side = 'left';
  else if (side === 'left' && rect.left - GAP - width < MARGIN) side = 'right';
  const vertical = side === 'top' || side === 'bottom';
  let left = vertical ? rect.left + rect.width / 2 - width / 2 : side === 'right' ? rect.right + GAP : rect.left - GAP - width;
  let top = vertical ? (side === 'top' ? rect.top - GAP - height : rect.bottom + GAP) : rect.top + rect.height / 2 - height / 2;
  left = Math.round(Math.min(vw - MARGIN - width, Math.max(MARGIN, left)));
  top = Math.round(Math.min(vh - MARGIN - height, Math.max(MARGIN, top)));
  return { left, top, side };
}

export function TooltipLayer() {
  const tip = useSyncExternalStore(tooltipStore.subscribe, tooltipStore.get, tooltipStore.get);
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const { token } = antdTheme.useToken();
  const tooltip = useComponentTokens('Tooltip');
  const measureRef = useRef(null);
  const [box, setBox] = useState(null);

  // Measure the label as it'll be drawn, then place it on its element. Again as the page scrolls or resizes.
  useLayoutEffect(() => {
    if (!tip.anchor || !measureRef.current) return undefined;
    const measure = () => {
      if (!tip.anchor.isConnected) return tooltipStore.hide();
      const label = measureRef.current.getBoundingClientRect();
      const width = Math.ceil(label.width);
      const height = Math.ceil(label.height);
      setBox({ width, height, ...place(tip.anchor.getBoundingClientRect(), width, height, tip.placement) });
    };
    measure();
    if (!tip.open) return undefined;
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [tip]);

  // Esc puts it away, as it would any tooltip.
  useEffect(() => {
    if (!tip.open) return undefined;
    const onKeyDown = (e) => e.key === 'Escape' && tooltipStore.hide();
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [tip.open]);

  if (!mounted) return null;
  const padding = `${token.paddingXXS + 2}px ${token.paddingXS}px`;
  const style = {
    '--tooltip-bg': tooltip.colorBgSpotlight ?? token.colorBgSpotlight,
    // Body text: Figma's colorTextLightSolid is near-black on the dark tooltip (see theme.js).
    '--tooltip-color': token.colorText,
    // The theme's Tooltip radius when it sets one (theme.js), antd's own otherwise.
    '--tooltip-radius': `${tooltip.borderRadius ?? token.borderRadius}px`,
    '--tooltip-shadow': token.boxShadowSecondary,
    '--tooltip-padding': padding,
    '--tooltip-max': `${MAX_WIDTH}px`,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
  };
  return createPortal(
    <div className="tooltip-layer" style={style} aria-hidden>
      {/* The label laid out as it will be, out of sight, for the tooltip's size. */}
      <div ref={measureRef} className="tooltip-measure">
        {tip.content}
      </div>
      <div
        role="tooltip"
        className="tooltip"
        data-open={tip.open || undefined}
        data-warm={tip.warm || undefined}
        data-side={box?.side}
        style={box ? { left: box.left, top: box.top, width: box.width, height: box.height } : undefined}
      >
        {/* Keyed to the element it's for, so each new label fades in over the move. */}
        <div key={tip.seq} className="tooltip-label" style={box ? { width: box.width } : undefined}>
          {tip.content}
        </div>
      </div>
    </div>,
    document.body,
  );
}
