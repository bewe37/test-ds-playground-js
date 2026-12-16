'use client';

import { useLayoutEffect, useRef, useState } from 'react';

// The dialog's content. When it's longer than the room left between the title and the buttons, it
// scrolls there, and a hairline shows at whichever edge has more behind it: the top once it's scrolled,
// the bottom until it reaches the end. Short content has neither.
export function DialogBody({ color, children }) {
  const ref = useRef(null);
  const [edges, setEdges] = useState({ above: false, below: false });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const above = el.scrollTop > 0;
      const below = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      setEdges((e) => (e.above === above && e.below === below ? e : { above, below }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    el.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', measure);
    };
  }, []);

  const scrolls = edges.above || edges.below;
  return (
    <div
      ref={ref}
      className="prism-dialog-body"
      data-above={edges.above || undefined}
      data-below={edges.below || undefined}
      // Focusable when it scrolls, so the keyboard can scroll it too.
      tabIndex={scrolls ? 0 : undefined}
      style={{ color }}
    >
      {children}
    </div>
  );
}
