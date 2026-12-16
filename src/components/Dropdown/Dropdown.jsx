'use client';

import { cloneElement, isValidElement, useRef, useState } from 'react';
import { CheckOutlined } from '@ant-design/icons';
import { ConfigProvider, Drawer, Dropdown as AntdDropdown, Menu, theme as antdTheme } from 'antd';
import { useMediaQuery } from '../useMediaQuery';
import './Dropdown.css';

// A menu opened from a button: a row's ⋯ More actions, an Add button's list, the player's speed.
// antd's Dropdown beside the button on wider screens; on a phone, a sheet up from the bottom of the
// screen, its rows the full width and 48px tall, in reach of the thumb that tapped the button, rather
// than a small menu pinned to a small button. It takes antd's Dropdown props as they are, opens on a
// click by default, and keeps a menu's choice (selectable, selectedKeys) and submenus (inline) in the
// sheet. A right-click menu, or one with its own popup content (popupRender), stays a menu, as does
// any with sheet={false}.
//
// Beyond antd's items, three of its own (see prepareItems): a `shortcut` shown at the row's end, a
// `checked` item that toggles (a tick at the row's end, and the menu stays open), and a
// `{ type: 'radio', value }` group of which one is picked (the same tick; picking closes the menu).
// Every row ends on one edge, whatever it ends with (a shortcut, a tick, a submenu's chevron), and a
// menu is at least 160px wide: see Dropdown.css.
//
// Just the actions: what they're for (the row's name) is the sheet's name for screen readers, not a
// heading over them, since the row that was tapped still shows above the sheet.

/**
 * @param {object} props
 * @param {import('antd').MenuProps} [props.menu] Items and onClick, as for antd's Dropdown, plus each item's
 *   `shortcut` (string), `checked` (boolean: a toggle) and `{ type: 'radio', value, children }` groups.
 * @param {string} [props.title] What the actions are for (the row's name): the sheet is named "Actions for {title}".
 * @param {string} [props.label] The sheet's whole name, for a menu that isn't actions on a thing ("Playback speed").
 * @param {boolean} [props.sheet] On a phone, open as a sheet. True by default.
 * @param {import('antd').DropdownProps['trigger']} [props.trigger] ['click'] by default.
 * @param {boolean} [props.open] Controlled: whether it's open.
 * @param {(open: boolean, info: { source: 'trigger' | 'menu' }) => void} [props.onOpenChange] As antd's: a pick says source 'menu', so a menu can stay open while several are picked.
 * @param {boolean} [props.disabled]
 * @param {import('react').ReactElement} props.children The button that opens it.
 * Anything else (placement, rootClassName, getPopupContainer…) goes to antd's Dropdown, on wider screens.
 */
// What a row ends with: its shortcut, then, for a toggle that's on or the picked radio, a tick. At the row's
// end rather than in the icon's place, so a row keeps its own icon and the words never shift to make room.
function trailing(shortcut, on) {
  const check = on && <CheckOutlined className="dropdown-check" aria-hidden="true" />;
  if (shortcut && check) {
    return (
      <span className="dropdown-trailing">
        {shortcut}
        {check}
      </span>
    );
  }
  return check || shortcut;
}

// antd's items, with Prism's three additions turned into what antd draws. Toggles' keys go in `toggles`,
// so a click on one leaves the menu open.
function prepareItems(items = [], toggles) {
  return items.filter(Boolean).flatMap((item) => {
    if (item.type === 'divider') return [item];
    if (item.type === 'radio') {
      const { type: _type, value, label, children = [], ...group } = item;
      const radios = children.filter(Boolean).map(({ shortcut, ...radio }) => ({
        ...radio,
        role: 'menuitemradio',
        'aria-checked': radio.key === value,
        extra: trailing(shortcut ?? radio.extra, radio.key === value),
      }));
      // With no heading, the choices sit in the menu as they are: an empty group title would leave a gap.
      return label ? [{ ...group, type: 'group', label, children: radios }] : radios;
    }
    const { shortcut, checked, children, ...rest } = item;
    const prepared = { ...rest, extra: shortcut ?? rest.extra };
    if (children) prepared.children = prepareItems(children, toggles);
    if (typeof checked === 'boolean') {
      toggles.add(item.key);
      prepared.role = 'menuitemcheckbox';
      prepared['aria-checked'] = checked;
      prepared.extra = trailing(prepared.extra, checked);
    }
    return [prepared];
  });
}

export function Dropdown({ menu, title, label, sheet = true, trigger = ['click'], open, onOpenChange, disabled, children, ...dropdown }) {
  const { token } = antdTheme.useToken();
  // The phone layout's breakpoint, as the app shell's.
  const phone = useMediaQuery(`(max-width: ${token.screenSMMax}px)`);
  const [ownOpen, setOwnOpen] = useState(false);
  // Whether the last pick was a toggle: antd's close after it is then skipped.
  const toggledRef = useRef(false);
  const asSheet =
    sheet &&
    phone &&
    Boolean(menu) &&
    isValidElement(children) &&
    trigger.length === 1 &&
    trigger[0] === 'click' &&
    !dropdown.popupRender &&
    !dropdown.dropdownRender;

  const isOpen = open ?? ownOpen;
  const change = (next, source) => {
    if (open === undefined) setOwnOpen(next);
    onOpenChange?.(next, { source });
  };
  const toggles = new Set();
  const items = menu && prepareItems(menu.items, toggles);
  // antd's Menu calls this before the Dropdown's own close, so the close can tell a toggle was picked.
  const onMenuClick = (info) => {
    toggledRef.current = toggles.has(info.key);
    menu.onClick?.(info);
  };

  // The name screen readers give the menu or the sheet.
  const name = label ?? (title ? `Actions for ${title}` : 'Actions');

  if (!asSheet) {
    return (
      <AntdDropdown
        menu={menu && { 'aria-label': name, ...menu, items, onClick: onMenuClick }}
        trigger={trigger}
        open={isOpen}
        onOpenChange={(next, info) => {
          if (!next && info?.source === 'menu' && toggledRef.current) return;
          change(next, info?.source ?? 'trigger');
        }}
        disabled={disabled}
        {...dropdown}
      >
        {/* Says it opens a menu, and whether it's open; antd adds its own handlers over these. */}
        {menu && isValidElement(children)
          ? cloneElement(children, { 'aria-haspopup': 'menu', 'aria-expanded': isOpen })
          : children}
      </AntdDropdown>
    );
  }

  return (
    <>
      {cloneElement(children, {
        'aria-haspopup': 'dialog',
        'aria-expanded': isOpen,
        onClick: (e) => {
          children.props.onClick?.(e);
          if (!disabled) change(true, 'trigger');
        },
      })}
      <Drawer
        placement="bottom"
        size="auto"
        open={isOpen}
        onClose={() => change(false, 'trigger')}
        closable={false}
        aria-label={name}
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
                subMenuItemBg: 'transparent',
                itemColor: token.colorText,
                itemHoverColor: token.colorText,
                // A choice (selectable) as the menu shows it: the neutral picked fill, the words at full strength.
                itemSelectedBg: token.controlItemBgActive,
                itemSelectedColor: token.colorText,
                iconMarginInlineEnd: token.marginSM,
              },
            },
          }}
        >
          <Menu
            selectable={false}
            {...menu}
            // Submenus open in place, under their row: there's no room beside a sheet. Its own arrow turns
            // as the submenu opens; a menu's sideways chevron (submenuArrow) would stay pointing right.
            mode="inline"
            expandIcon={undefined}
            items={items}
            style={{ border: 'none', fontSize: token.fontSizeLG }}
            onClick={(info) => {
              // The sheet goes first, so whatever the action opens (a confirm, a rename) isn't under it.
              // A toggle leaves it open, to flip several.
              if (!toggles.has(info.key)) change(false, 'menu');
              menu.onClick?.(info);
            }}
          />
        </ConfigProvider>
      </Drawer>
    </>
  );
}
