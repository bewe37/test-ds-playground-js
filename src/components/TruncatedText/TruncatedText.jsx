'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { Tooltip } from '../Tooltip';

// One line of text, cut with an ellipsis when it doesn't fit, with the whole of it in a tooltip on
// hover (or keyboard focus within). Only when it's actually cut: text that fits gets no tooltip.
// Measured as its box resizes, so a narrower window or a column resize switches it on.

/**
 * @param {object} props
 * @param {string} props.children The text.
 * @param {'top' | 'bottom' | 'left' | 'right'} [props.placement]
 * @param {import('react').CSSProperties} [props.style]
 */
export function TruncatedText({ children, placement = 'top', style }) {
  const ref = useRef(null);
  const [truncated, setTruncated] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setTruncated(el.scrollWidth > el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children]);

  return (
    <Tooltip title={truncated ? children : null} placement={placement}>
      <span ref={ref} style={{ display: 'block', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', ...style }}>
        {children}
      </span>
    </Tooltip>
  );
}
