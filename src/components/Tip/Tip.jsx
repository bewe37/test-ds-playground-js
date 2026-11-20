'use client';

import { Children, cloneElement, isValidElement, useEffect, useLayoutEffect, useRef } from 'react';
import { tipStore } from './tipStore';

// A tooltip for the element it wraps, drawn by TipLayer: the page's one tooltip, which moves to
// whatever is hovered or focused and changes its label, rather than a new one per element. Takes
// one element; it forwards whatever a Dropdown or Popover around it passes down (its ref, its
// handlers), so it can sit between them and their trigger. A disabled button gets no pointer
// events, so it's wrapped to still have its label (saying why it's off, when that helps).

const compose =
  (...handlers) =>
  (e) =>
    handlers.forEach((handler) => handler?.(e));
const setRef = (ref, node) => {
  if (typeof ref === 'function') ref(node);
  else if (ref) ref.current = node;
};

/**
 * @param {object} props
 * @param {import('react').ReactNode} props.title What it says. Nothing, and there's no tip.
 * @param {'top' | 'bottom' | 'left' | 'right'} [props.placement] Above by default; it flips if there's no room.
 * @param {boolean} [props.disabled] No tip for now (while the element's menu or popover is open, say).
 * @param {import('react').ReactElement} props.children
 */
export function Tip({ title, placement = 'top', disabled = false, children, ref, ...passed }) {
  const anchor = useRef(null);
  const active = !disabled && title != null && title !== false && title !== '';

  // While it's showing, it says what it says now (Play becomes Pause), and it goes when there's
  // nothing to say, or the element goes.
  useLayoutEffect(() => {
    if (!anchor.current) return;
    if (active) tipStore.update(anchor.current, title, placement);
    else tipStore.release(anchor.current);
  });
  useEffect(() => () => anchor.current && tipStore.release(anchor.current), []);

  const child = Children.only(children);
  const own = {
    onMouseEnter: (e) => {
      anchor.current = e.currentTarget;
      if (active) tipStore.request(e.currentTarget, title, placement);
    },
    onMouseLeave: (e) => tipStore.release(e.currentTarget),
    // From the keyboard only: a click's focus doesn't show it.
    onFocus: (e) => {
      anchor.current = e.currentTarget;
      if (active && e.target.matches(':focus-visible')) tipStore.request(e.currentTarget, title, placement, { now: true });
    },
    onBlur: (e) => tipStore.release(e.currentTarget),
    onPointerDown: (e) => tipStore.press(e.currentTarget),
  };
  // What's passed down (a Dropdown's onClick, its className) joins the element's own, rather than
  // replacing it; then the tip's handlers.
  const merge = (props) => {
    const merged = { ...props };
    for (const [key, value] of Object.entries(passed)) {
      if (key.startsWith('on') && typeof value === 'function' && typeof merged[key] === 'function') merged[key] = compose(merged[key], value);
      else if (key === 'className' && merged.className) merged.className = `${merged.className} ${value}`;
      else merged[key] = value;
    }
    for (const [key, handler] of Object.entries(own)) merged[key] = compose(merged[key], handler);
    return merged;
  };

  if (!isValidElement(child)) return child;
  const childRef = child.props.ref;

  if (child.props.disabled) {
    return (
      <span
        className="tip-disabled"
        {...merge({})}
        // The button inside takes no pointer events, so these reach the wrapper.
        ref={(node) => {
          anchor.current = node;
          setRef(ref, node);
        }}
      >
        {child}
      </span>
    );
  }
  return cloneElement(child, {
    ...merge(child.props),
    ref: (node) => {
      anchor.current = node;
      setRef(childRef, node);
      setRef(ref, node);
    },
  });
}
