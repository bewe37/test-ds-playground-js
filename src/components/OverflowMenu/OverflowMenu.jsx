'use client';

import { cloneElement, isValidElement, useState } from 'react';
import { ConfigProvider, Drawer, Dropdown, Menu, theme as antdTheme } from 'antd';
import { useMediaQuery } from '../useMediaQuery';
import './OverflowMenu.css';

// A ⋯ menu (More actions): antd's Dropdown beside the button on wider screens; on a phone, a sheet up
// from the bottom of the screen, its rows the full width and 48px tall, in reach of the thumb that
// tapped the button, rather than a small menu pinned to a small button. Same `menu` as a Dropdown's
// (items with key, icon, label, danger, disabled; dividers), so a ⋯ button becomes one by renaming.
// Just the actions: what they're for (the row's name) is the sheet's name for screen readers, not a
// heading over them, since the row that was tapped still shows above the sheet.

/**
 * @param {object} props
 * @param {import('antd').MenuProps} props.menu Items and onClick, as for a Dropdown.
 * @param {string} [props.title] What the actions are for (the row's name): the sheet's name for screen readers.
 * @param {import('antd').DropdownProps['placement']} [props.placement]
 * @param {(open: boolean) => void} [props.onOpenChange]
 * @param {import('react').ReactElement} props.children The button that opens it.
 */
export function OverflowMenu({ menu, title, placement = 'bottomRight', onOpenChange, children, ...dropdown }) {
  const { token } = antdTheme.useToken();
  // The phone layout's breakpoint, as the app shell's.
  const sheet = useMediaQuery(`(max-width: ${token.screenSMMax}px)`);
  const [open, setOpen] = useState(false);

  if (!sheet || !isValidElement(children)) {
    return (
      <Dropdown trigger={['click']} placement={placement} menu={menu} onOpenChange={onOpenChange} {...dropdown}>
        {children}
      </Dropdown>
    );
  }

  const change = (next) => {
    setOpen(next);
    onOpenChange?.(next);
  };
  const items = (menu.items ?? []).filter(Boolean);

  return (
    <>
      {cloneElement(children, {
        'aria-haspopup': 'dialog',
        'aria-expanded': open,
        onClick: (e) => {
          children.props.onClick?.(e);
          change(true);
        },
      })}
      <Drawer
        placement="bottom"
        size="auto"
        open={open}
        onClose={() => change(false)}
        closable={false}
        aria-label={title ? `Actions for ${title}` : 'Actions'}
        rootClassName="action-sheet"
        styles={{
          section: { borderStartStartRadius: token.borderRadiusLG, borderStartEndRadius: token.borderRadiusLG },
          // Close to the sheet's sides: the rows' own 4px margin and 12px padding keep their words off the edge.
          body: { padding: `${token.paddingXS}px ${token.paddingXXS}px` },
        }}
      >
        <ConfigProvider
          theme={{
            components: {
              Menu: {
                itemHeight: 48,
                itemMarginBlock: 0,
                itemBg: 'transparent',
                itemColor: token.colorText,
                itemHoverColor: token.colorText,
                iconMarginInlineEnd: token.marginSM,
              },
            },
          }}
        >
          <Menu
            mode="vertical"
            selectable={false}
            items={items}
            style={{ border: 'none', fontSize: token.fontSizeLG }}
            onClick={(info) => {
              // The sheet goes first, so whatever the action opens (a confirm, a rename) isn't under it.
              change(false);
              menu.onClick?.(info);
            }}
          />
        </ConfigProvider>
      </Drawer>
    </>
  );
}
