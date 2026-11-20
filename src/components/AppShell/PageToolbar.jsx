'use client';

import { SearchOutlined } from '@ant-design/icons';
import { Flex, Input, theme as antdTheme } from 'antd';

// Code-V1 "Application Shell" with a table (Figma 166:19176): the row above a page's table. Search
// takes the width, the page's actions (usually one primary button, like Add New Dataset) sit at the
// end, 12px apart. Put it first among the shell's children; the shell's 16px gap sets it off the table.

/**
 * @param {object} props
 * @param {import('antd').InputProps} [props.search] The search box: value, onChange, placeholder. Leave it out for no search.
 * @param {import('react').ReactNode} [props.actions]
 * @param {import('react').ReactNode} [props.children] Anything between them, such as filters.
 */
export function PageToolbar({ search, actions, children }) {
  const { token } = antdTheme.useToken();
  return (
    <Flex gap={token.marginSM} align="center" wrap>
      {search && (
        <Input
          allowClear
          placeholder="Search"
          aria-label={search.placeholder ?? 'Search'}
          {...search}
          prefix={<SearchOutlined style={{ color: token.colorTextPlaceholder }} />}
          style={{ flex: '1 1 240px', minWidth: 0, ...search.style }}
        />
      )}
      {children}
      {actions && (
        <Flex gap={token.marginXS} style={{ marginInlineStart: search ? undefined : 'auto' }}>
          {actions}
        </Flex>
      )}
    </Flex>
  );
}
