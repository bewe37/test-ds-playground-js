'use client';

import { useCallback, useLayoutEffect, useRef } from 'react';

/**
 * A function that keeps one identity across renders but always runs the latest render's version, so a
 * row memoized with React.memo isn't re-rendered just because its parent made the callback again.
 * Opening one tag type then re-renders the rows that open and close, not every row's form.
 * @template {(...args: any[]) => any} T
 * @param {T} fn
 * @returns {T}
 */
export function useStableCallback(fn) {
  const ref = useRef(fn);
  useLayoutEffect(() => {
    ref.current = fn;
  });
  return useCallback((...args) => ref.current(...args), []);
}
