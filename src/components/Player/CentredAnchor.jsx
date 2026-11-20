'use client';

import { useLayoutEffect, useState } from 'react';

// A floating card's anchor, centred in what it's placed in on a whole pixel. Centring by margins or
// translate(-50%) leaves it on half a pixel whenever its width is odd or fractional (its text makes
// it so), which blurs its icons and text. This rounds where it starts, and keeps it rounded as either
// resizes. Its CSS places it vertically and sets its maximum width; it starts centred by margins.

/**
 * @param {{ className: string, children: import('react').ReactNode }} props
 */
export function CentredAnchor({ className, children }) {
  const [el, setEl] = useState(null);
  useLayoutEffect(() => {
    const parent = el?.offsetParent;
    if (!el || !parent) return undefined;
    const place = () => {
      // Measured as the CSS centres it (so with its maximum width), then pinned at a rounded left.
      el.style.removeProperty('left');
      el.style.removeProperty('right');
      el.style.removeProperty('margin-inline');
      const left = Math.round((parent.clientWidth - el.getBoundingClientRect().width) / 2);
      el.style.marginInline = '0';
      el.style.left = `${left}px`;
      el.style.right = 'auto';
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [el]);
  return (
    <div ref={setEl} className={className}>
      {children}
    </div>
  );
}
