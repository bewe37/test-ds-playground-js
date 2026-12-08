'use client';

import { SearchOutlined } from '@ant-design/icons';
import { Flex, Input, theme as antdTheme } from 'antd';

// Code-V1 "Application Shell" with a table (Figma 166:19176): the row above a page's content. Search
// takes the width, the page's actions (usually one primary button, like Add New Dataset; on Playlists,
// the view switch too) sit at its end, on one line on any screen. Put it first among the shell's
// children; the shell's 16px gap sets it off the content. On a phone, a button with an icon shows just
// its icon (its words stay, for screen readers; narrowActions.css), so the search keeps most of the line and
// is easy to hit.

/**
 * @param {object} props
 * @param {import('antd').InputProps} [props.search] The search box: value, onChange, placeholder. Leave it out for no search.
 * @param {import('react').ReactNode} [props.actions] At the end, 8px apart, keeping their size.
 */
export function PageToolbar({ search, actions }) {
  const { token } = antdTheme.useToken();
  return (
    <Flex gap={token.marginSM} align="center">
      {search && (
        <Input
          allowClear
          placeholder="Search"
          aria-label={search.placeholder ?? 'Search'}
          {...search}
          prefix={<SearchOutlined style={{ color: token.colorTextPlaceholder }} />}
          style={{ flex: '1 1 0', minWidth: 0, ...search.style }}
        />
      )}
      {actions && (
        <Flex className="icon-actions-narrow" gap={token.marginXS} align="center" style={{ flexShrink: 0, marginInlineStart: search ? undefined : 'auto' }}>
          {actions}
        </Flex>
      )}
    </Flex>
  );
}
