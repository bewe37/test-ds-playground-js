'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Spin, Table, theme as antdTheme } from 'antd';

// A Table that loads more rows as it's scrolled, in place of pagination. A marker under the last row
// asks for the next batch once it comes within reach of the scrolling area's bottom (or the window's),
// and holds a small spinner while that batch loads. Its room is kept while there's more to load, so
// rows arriving don't make the page jump.
//
// The rules every list page's table follows (Datasets, Code sets, Tags, Matches, Playlists):
// - Above it, one line: the search, then the page's action (PageToolbar).
// - No pagination: it loads more as it's scrolled.
// - Name first, and never filtered: the search above finds by name. Filters are for columns that sort
//   rows into kinds (a match's teams, a playlist's owner), with checkboxes.
// - A count in a column of its own width (120px), in tabular figures.
// - Description last: it takes the room that's left, cut to one line with the rest in a tooltip.
// - Then each row's More menu (⋯, 56px, no heading shown): the row's actions, Delete last and red. Delete
//   asks first only when other things go with it.
// - On narrow screens only the name and the menu stay; the hidden columns' values go under the name.

// How far below the visible area the next batch starts loading, so it's usually there before it's reached.
const prefetch = 400;

/** The nearest ancestor that scrolls vertically: the root for watching the marker (null: the window). */
function scrollParent(el) {
  for (let node = el?.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === 'auto' || overflowY === 'scroll') return node;
  }
  return null;
}

/**
 * Rows fetched a batch at a time, starting over whenever `key` changes (a new search, say).
 * @template T
 * @param {(offset: number) => Promise<{ rows: T[], total: number }>} fetchPage The batch starting at offset.
 * @param {unknown} key
 */
export function useInfiniteRows(fetchPage, key) {
  const [state, setState] = useState({ key, rows: /** @type {T[]} */ ([]), total: /** @type {number | null} */ (null), loading: false });
  // A new key drops what's loaded, during render rather than after, so the old rows never show with it.
  if (state.key !== key) setState({ key, rows: [], total: null, loading: false });
  const current = state.key === key ? state : { key, rows: [], total: null, loading: false };

  const keyRef = useRef(key);
  useEffect(() => {
    keyRef.current = key;
  }, [key]);

  const offset = current.rows.length;
  const loadMore = useCallback(() => {
    const asked = key;
    setState((s) => ({ ...s, loading: true }));
    fetchPage(offset).then(({ rows, total }) => {
      // A batch for an older key (the search has changed since) is dropped.
      if (keyRef.current !== asked) return;
      setState((s) => ({ ...s, rows: [...s.rows, ...rows], total, loading: false }));
    });
  }, [fetchPage, key, offset]);

  return {
    rows: current.rows,
    total: current.total,
    loading: current.loading,
    hasMore: current.total === null || current.rows.length < current.total,
    loadMore,
  };
}

/**
 * @param {import('antd').TableProps & {
 *   hasMore?: boolean,
 *   loading?: boolean,
 *   onLoadMore?: () => void,
 *   placeholderRows?: number,
 * }} props `loading` is a batch on its way. With no rows yet and more to come, the table shows antd's
 *   loading state, as tall as `placeholderRows` rows (a batch), rather than "No data": the rows arrive in
 *   the room kept for them. Pagination is always off. Without `hasMore` it's a plain table of the rows it's given,
 *   all at once (an export's files).
 */
export function DataTable({ hasMore = false, loading = false, onLoadMore, placeholderRows = 12, dataSource, locale, ...tableProps }) {
  const { token } = antdTheme.useToken();
  // Nothing yet, but more to come: the first batch, about to load or loading.
  const firstLoad = hasMore && !dataSource?.length;
  // A one-line row: its text, the cell's padding above and below, and the line under it. The empty
  // cell has that padding and line itself, so the room inside it is a row less those.
  const rowHeight = token.fontSize * token.lineHeight + token.padding * 2 + token.lineWidth;
  const placeholderHeight = placeholderRows * rowHeight - (token.padding * 2 + token.lineWidth);

  return (
    <div>
      <Table
        {...tableProps}
        dataSource={dataSource}
        pagination={false}
        loading={firstLoad}
        // No "No data" flash before the first batch arrives, and no jump when it does.
        locale={firstLoad ? { ...locale, emptyText: <div style={{ height: placeholderHeight }} /> } : locale}
      />
      <LoadMoreMarker hasMore={hasMore} loading={loading} onLoadMore={onLoadMore} spinner={!firstLoad} />
    </div>
  );
}

/**
 * Put under a list that loads more as it's scrolled (a table, a grid): it asks for the next batch once
 * it comes within reach of the scrolling area's bottom, and holds a small spinner while it loads. Its
 * room is kept while there's more to load, so items arriving don't make the page jump.
 * @param {{ hasMore: boolean, loading?: boolean, onLoadMore: () => void, spinner?: boolean }} props
 *   `spinner` false: no spinner of its own (the list shows its first load another way).
 */
export function LoadMoreMarker({ hasMore, loading = false, onLoadMore, spinner = true }) {
  const { token } = antdTheme.useToken();
  const markerRef = useRef(null);

  // Watched afresh after every batch: if the marker is still in reach (a short first batch on a tall
  // screen), the new observer's first report asks for the next one straight away.
  useEffect(() => {
    const marker = markerRef.current;
    if (!marker || !hasMore || loading) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onLoadMore(), {
      root: scrollParent(marker),
      rootMargin: `0px 0px ${prefetch}px 0px`,
    });
    observer.observe(marker);
    return () => observer.disconnect();
  }, [hasMore, loading, onLoadMore]);

  if (!hasMore) return null;
  return (
    <div ref={markerRef} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: token.controlHeightLG + token.padding * 2 }}>
      {loading && spinner && <Spin size="small" aria-label="Loading more" />}
    </div>
  );
}
