'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// A settings card's changes, kept apart from what's saved until its Save is pressed (Cancel drops them):
// the card shows its draft, and knows it has unsaved changes while the draft differs from what's saved.

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * @template T
 * @param {T} saved What's saved now.
 * @returns {{ value: T, dirty: boolean, set: (next: T | ((value: T) => T)) => void, reset: () => void }}
 *   value: the draft, or what's saved when there's none. set: changes the draft. reset: drops it.
 */
export function useDraft(saved) {
  const [draft, setDraft] = useState(null);
  const value = draft ?? saved;
  const dirty = draft !== null && !same(draft, saved);
  return {
    value,
    dirty,
    set: (next) => setDraft((d) => (typeof next === 'function' ? next(d ?? saved) : next)),
    reset: () => setDraft(null),
  };
}

/**
 * A settings page's unsaved changes, across its cards: Ctrl/⌘+S saves every card that has them; leaving
 * (Back, a link in the sidebar, closing the tab) asks first, naming the cards that would lose theirs.
 * @param {{ name: string, dirty: boolean, save: () => void }[]} cards
 * @param {{ confirm: Function, router: { push: (href: string) => void } }} options
 * @returns {(go: () => void) => void} Runs `go` (leaving the page), asking first when anything's unsaved.
 */
export function useUnsavedChanges(cards, { confirm, router }) {
  const latest = useRef({ cards, confirm, router });
  useLayoutEffect(() => {
    latest.current = { cards, confirm, router };
  });

  const guard = (go) => {
    const { cards: now, confirm: ask } = latest.current;
    const unsaved = now.filter((c) => c.dirty).map((c) => c.name);
    if (!unsaved.length) return go();
    const names = unsaved.length > 1 ? `${unsaved.slice(0, -1).join(', ')} and ${unsaved.at(-1)}` : unsaved[0];
    ask({
      title: 'Discard changes?',
      content: `${names} ${unsaved.length > 1 ? 'have' : 'has'} unsaved changes.`,
      okText: 'Discard',
      okButtonProps: { danger: true },
      onOk: go,
    });
  };
  const guardRef = useRef(guard);
  useLayoutEffect(() => {
    guardRef.current = guard;
  });

  const anyDirty = cards.some((c) => c.dirty);
  useEffect(() => {
    if (!anyDirty) return undefined;
    // Ctrl/⌘+S: every card with changes saves them (instead of the browser saving the page).
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        latest.current.cards.filter((c) => c.dirty).forEach((c) => c.save());
      }
    };
    // A link to another page in the app (the sidebar's): ask before following it.
    const onClick = (e) => {
      const link = e.target.closest?.('a[href]');
      if (!link || link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const href = link.getAttribute('href');
      if (!href.startsWith('/')) return;
      e.preventDefault();
      e.stopPropagation();
      guardRef.current(() => latest.current.router.push(href));
    };
    // Closing the tab or reloading: the browser's own question.
    const onUnload = (e) => e.preventDefault();
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick, true);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('beforeunload', onUnload);
    };
  }, [anyDirty]);

  return guard;
}
