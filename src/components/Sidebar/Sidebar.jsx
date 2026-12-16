'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BellOutlined, BgColorsOutlined, MoonOutlined, MoreOutlined, SunOutlined } from '@ant-design/icons';
import { Button, ConfigProvider, Drawer, Flex, Menu, Popover, Segmented, theme as antdTheme } from 'antd';
import { Dropdown } from '../Dropdown';
import { Chevron, submenuArrow } from '../icons/Chevron';
import { floatingConfigs, themes, typography } from '../../theme';
import { useComponentTokens } from '../useComponentTokens';
import { useScopedTheme } from '../useScopedTheme';
import { useMediaQuery } from '../useMediaQuery';
import lockupDark from './assets/code-product-lockup-dark.svg';
import lockupLight from './assets/code-product-lockup-light.svg';
import symbol from './assets/code-product-symbol.svg';
import { Tooltip } from '../Tooltip';
import { NotificationPanel } from './Notifications';
import '../Dropdown/Dropdown.css';
import './Sidebar.css';

// Prism "Menu" sidebar (Figma node 1213:28650): logo header, inline antd Menu, and a
// footer row for the signed-in user and current dataset, with the notifications bell.

const themeKey = 'sidebar-theme';
const backKey = 'sidebar-back';
// The logo files (Figma "Code Lockup" and "Code Symbol", 26205:137 / :152) are drawn at 18px on whole
// pixels: the symbol's glyph is 13 × 16, 2px in from the left and 1px from the top, at the same place
// in both, so the lockup lands exactly on the symbol and only its wordmark changes as the sidebar collapses.
const logoSize = 18;
// Above the logo button: 16px, the gutter, a step up from Figma's 10px, which felt cramped against the
// top edge. It puts the shell's top line at 32px, the centre of a 64px top bar, so a page's headers
// (a 64px player header, a 16px-padded panel, a title 20px down) line up with the logo as they are.
const LOGO_TOP = 16;

/**
 * The line the sidebar's logo row centres on (32px down), for a page's own headings and top bars to
 * centre on too, so the shell reads as one row across the top.
 * @param {{ controlHeight: number }} token
 */
export function sidebarTopLine(token) {
  return LOGO_TOP + token.controlHeight / 2;
}
const lockupWidth = 73.9688;
// The footer menu's width when collapsed; expanded, it matches the footer row.
const collapsedUserMenuWidth = 220;
// Leftward pointer speed (px/ms) past the minimum width that collapses the sidebar: a flick, not a drag.
const flickVelocity = 0.5;

// Figma's Icon / DockOutlined (the sidebar toggle), in currentColor so it takes its button's colour.
function DockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden style={{ display: 'block' }}>
      <path
        fill="currentColor"
        d="M3.33 14q-.55 0-.94-.39T2 12.67V3.33q0-.55.39-.94T3.33 2h9.34q.55 0 .94.39t.39.94v9.34q0 .55-.39.94t-.94.39zm2-1.33V3.33h-2v9.34zm1.34 0h6V3.33h-6z"
      />
    </svg>
  );
}

function isSubMenu(item) {
  return !!item && 'children' in item && item.type !== 'group';
}

// Dragged past a limit, the edge keeps following with growing resistance, never more than 40px
// beyond it; let go and it settles back to the limit.
function resist(value, min, max) {
  const over = value > max ? value - max : value < min ? value - min : 0;
  if (!over) return value;
  return (over > 0 ? max : min) + Math.sign(over) * 40 * (1 - 1 / (1 + Math.abs(over) / 80));
}

// Set by AppShell when the sidebar opens over the page on narrow screens. It then shows expanded
// at the overlay's width, and closing it (its toggle, or picking a page) closes the overlay.
/** @type {import('react').Context<{ width: number, onClose: () => void } | null>} */
export const SidebarOverlayContext = createContext(null);

/** @typedef {'light' | 'dark'} SidebarTheme */

/**
 * @typedef {object} SidebarProps
 * @property {import('antd').MenuProps['items']} items
 * @property {SidebarTheme} [theme]
 * @property {boolean} [collapsed]
 * @property {(collapsed: boolean) => void} [onCollapsedChange]
 * @property {number} [width] Width when expanded, until it's resized; collapsed width comes from the Menu `collapsedWidth` token.
 * @property {boolean} [resizable] Lets the right edge be dragged (or arrowed) between `minWidth` and `maxWidth`.
 * @property {number} [minWidth]
 * @property {number} [maxWidth]
 * @property {(width: number) => void} [onWidthChange] Called with the new width when a resize ends, e.g. to remember it.
 * @property {string} [datasetLabel] Shown above the user in the footer; falls back to the tenant name.
 * @property {string} tenantName
 * @property {import('react').ReactNode} tenantLogo
 * @property {string} tenantColor
 * @property {string} userName
 * @property {import('antd').DropdownProps['menu']} [userMenu] Menu the footer row opens above itself, e.g. account settings or a dataset switcher.
 * @property {(theme: SidebarTheme) => void} [onThemeChange] Adds a Theme row to the footer menu, above its last divider (or at the end).
 * @property {import('./Notifications').SidebarNotification[]} [notifications] Adds the bell to the footer row; hovering or pressing it shows them.
 * @property {(notification: import('./Notifications').SidebarNotification) => void} [onNotificationOpen] One was picked; the panel closes.
 * @property {() => void} [onMarkAllNotificationsRead]
 * @property {Omit<import('antd').MenuProps, 'items' | 'mode' | 'theme' | 'inlineCollapsed'>} [menuProps]
 * @property {import('antd').MenuProps['items']} [bottomItems] Items kept at the bottom, just above the footer
 *   (Help, say): styled as the menu's, never selected, apart from the pages above by the space between.
 */

/** @param {SidebarProps} props */
export function Sidebar({
  items,
  theme = 'light',
  collapsed: collapsedProp = false,
  onCollapsedChange,
  width: widthProp = 280,
  resizable = true,
  minWidth = 220,
  maxWidth = 400,
  onWidthChange,
  datasetLabel,
  tenantName,
  tenantLogo,
  tenantColor,
  userName,
  userMenu,
  onThemeChange,
  notifications,
  onNotificationOpen,
  onMarkAllNotificationsRead,
  menuProps,
  bottomItems,
}) {
  const { token } = antdTheme.useToken();
  const overlay = useContext(SidebarOverlayContext);
  const collapsed = overlay ? false : collapsedProp;
  const clampWidth = (value) => Math.min(maxWidth, Math.max(minWidth, value));

  // The expanded width: the prop's until the edge is resized, and the live one mid-drag.
  const [ownWidth, setOwnWidth] = useState(widthProp);
  const [prevWidthProp, setPrevWidthProp] = useState(widthProp);
  if (widthProp !== prevWidthProp) {
    setPrevWidthProp(widthProp);
    setOwnWidth(widthProp);
  }
  const [dragWidth, setDragWidth] = useState(null);
  const dragStart = useRef(null);
  const width = overlay?.width ?? dragWidth ?? ownWidth;
  const canResize = resizable && !collapsed && !overlay;
  const commitWidth = (value) => {
    const next = clampWidth(value);
    setOwnWidth(next);
    onWidthChange?.(next);
  };
  const menu = useComponentTokens('Menu');
  const segmented = useComponentTokens('Segmented');
  const dark = theme === 'dark';

  const footerText = dark ? menu.darkFooterTextColor : menu.footerTextColor;
  // The sidebar's icon buttons (collapse, ⋮, bell): the menu items' colour at rest, their hover
  // colour on hover, as a menu item's label. Text buttons in the sidebar's mode, not the page's (a
  // dark sidebar can sit on a light page).
  const iconColor = dark ? menu.darkItemColor : menu.itemColor;
  const iconHoverColor = dark ? menu.darkItemHoverColor : menu.itemHoverColor;
  const iconButtonTheme = useMemo(() => {
    const base = themes[theme];
    return {
      ...base,
      components: {
        ...base.components,
        Button: { ...base.components.Button, textTextColor: iconColor, textTextHoverColor: iconHoverColor, textTextActiveColor: iconHoverColor },
      },
    };
  }, [theme, iconColor, iconHoverColor]);
  // Collapsed, the bell is a rail item: its hover is the menu items' plate (see .sidebar-bell-plate),
  // not the round text-button fill.
  const bellTheme = useMemo(
    () =>
      collapsed
        ? {
            ...iconButtonTheme,
            components: {
              ...iconButtonTheme.components,
              Button: { ...iconButtonTheme.components.Button, textHoverBg: 'transparent', colorBgTextActive: 'transparent' },
            },
          }
        : iconButtonTheme,
    [collapsed, iconButtonTheme],
  );
  // The footer menu as a sheet (phone): Dropdown's sheet rows, 48px and edge to edge, in the sheet's own colours.
  // Its words in the mode's main text colour: the theme's Menu colour is the sidebar's quieter nav one.
  const accountSheetTheme = useMemo(() => {
    const { colorText, marginSM } = antdTheme.getDesignToken(themes[theme]);
    return {
      components: {
        Menu: { itemHeight: 48, itemMarginBlock: 0, itemBg: 'transparent', itemColor: colorText, itemHoverColor: colorText, iconMarginInlineEnd: marginSM },
      },
    };
  }, [theme]);
  // Each nested theme in a CSS-variable scope of its own, named for the mode and its values (see useScopedTheme).
  const bellScope = useScopedTheme(bellTheme);
  const iconButtonScope = useScopedTheme(iconButtonTheme);
  const accountSheetScope = useScopedTheme(accountSheetTheme);
  // The unread dot's green, as antd derives it in the sidebar's mode (the same as the panel's dots).
  const sidebarSuccess = useMemo(() => antdTheme.getDesignToken(themes[theme]).colorSuccess, [theme]);
  const footerSecondaryText = dark ? menu.darkFooterSecondaryTextColor : menu.footerSecondaryTextColor;
  const subItemIndent = Number(menu.itemPaddingInline) + Number(menu.iconSize) + Number(menu.iconMarginInlineEnd);

  // antd swaps the Menu to its collapsed layout the moment inlineCollapsed flips. Keep it
  // inline while the width animates (icons already sit where the rail needs them), then
  // hand over once the sidebar has settled.
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const animates = token.motion && !reducedMotion;
  const [animating, setAnimating] = useState(false);
  const [prevCollapsed, setPrevCollapsed] = useState(collapsed);
  const [openKeys, setOpenKeys] = useState(menuProps?.defaultOpenKeys ?? []);
  const [popupKeys, setPopupKeys] = useState([]);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const keepUserMenuOpen = useRef(false);
  const accountRef = useRef(null);
  // Opened from the keyboard, focus moves into the menu; by pointer it stays put, so the first
  // item doesn't open highlighted under a mouse or finger that's elsewhere.
  const [focusMenuOnOpen, setFocusMenuOnOpen] = useState(false);
  // Over the page, the footer menu's submenu it has drilled into, and which way it last moved.
  const [drill, setDrill] = useState(null);
  // The focused item leaves with the list it was in, so focus follows the drill: onto the back row
  // going in, back onto the submenu's row coming out. Drilling only happens over the page, in the sheet.
  useEffect(() => {
    if (!drill) return;
    const list = document.querySelector('.sidebar-account-sheet .ant-menu-root');
    const key = drill.key ? backKey : drill.from;
    list?.querySelector(`[data-menu-id$="-${key}"]`)?.focus();
  }, [drill]);
  const closeUserMenu = () => {
    setUserMenuOpen(false);
    setDrill(null);
  };

  // The bell's panel opens when the bell is pressed, and closes on pressing it again, a press
  // outside, Escape, or picking a notification.
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const focusPanelOnOpen = useRef(false);
  const panelRef = useRef(null);
  const rowRef = useRef(null);
  const unread = notifications?.filter((n) => n.unread).length ?? 0;
  const closeNotifications = () => setNotificationsOpen(false);
  // antd's Popover takes over its child's ref, so the bell is found through the row.
  const focusBell = () => rowRef.current?.querySelector('.sidebar-bell')?.focus();

  if (collapsed !== prevCollapsed) {
    setPrevCollapsed(collapsed);
    setAnimating(animates);
    setPopupKeys([]);
    closeUserMenu();
    closeNotifications();
  }
  const menuCollapsed = collapsed && !animating;
  // Inline submenus close (with antd's own height motion) as the sidebar narrows, and reopen on expand.
  const mergedOpenKeys = !collapsed ? openKeys : menuCollapsed ? popupKeys : [];

  const borderWidth = Number(menu.activeBarBorderWidth);
  const innerWidth = width - borderWidth;
  // Everything lines up on the menu icons: left edges at iconInset expanded, centred on the
  // icon column when collapsed, and trailing glyphs end at the same inset from the right.
  const iconInset = token.marginXS + Number(menu.itemPaddingInline);
  const iconCenter = iconInset + Number(menu.iconSize) / 2;
  const logoButton = token.controlHeight;
  // The logo button centres the symbol on the icon column, expanded and collapsed alike, so the
  // symbol holds still while the sidebar collapses.
  const logoInset = iconCenter - logoButton / 2;
  // Between controlHeight (32) and controlHeightLG (40); no token sits at 36.
  const avatarSize = 36;
  const collapsedAccountPadding = iconCenter - avatarSize / 2 - token.marginXS;
  // 16px above the logo button (see LOGO_TOP), and Figma's 8px and 1px divider under it: a 57px row.
  const logoTop = LOGO_TOP;
  const logoBottom = token.paddingXS;
  // The footer row (Figma "Menu / Menu Item / Footer"): 52px tall, 8px around the avatar, its two
  // 20px lines centred; at the end, the ⋮ and the bell, 32px text buttons 4px apart. Collapsed, the
  // bell is centred in the 40px rail item (4px each side). Expanded, it sits 8px in from the row's
  // end, as the avatar does from its start, so its hover fill is inset the same on both sides; the
  // header's collapse button lines up over it (see trailingInset).
  const rowWidth = width - 2 * token.marginXS;
  const rowPaddingBlock = (52 - 40) / 2;
  const iconButton = token.controlHeight;
  const bellInset = collapsed ? (Number(menu.collapsedWidth) - 2 * token.marginXS - iconButton) / 2 : token.paddingXS;
  // The account button runs under the bell, keeping its place clear.
  const accountPaddingEnd = bellInset + (notifications ? iconButton + token.marginXXS : 0);
  // Collapsed, the bell is a rail item (Figma: a 40px Navigation Item right on top of the footer
  // row), centred in it. The footer's top padding becomes that item.
  const railItem = Number(menu.collapsedWidth) - 2 * token.marginXS;
  const bellLift = (52 - iconButton) / 2 + (railItem + iconButton) / 2;
  // Expanded, Figma's 72px footer centres the 52px row: 10px above and below it. Collapsed, the 48px
  // row sits on the rail's 8px, with the bell's 40px item right on top of it.
  const footerGap = (72 - 52) / 2;
  // With bottom items (Help) above it, the row follows them as one item follows another: just their
  // own 4px margin below, rather than the footer's 10px on top of that.
  const footerPaddingTop = collapsed ? (notifications ? railItem : token.marginXS) : bottomItems?.length ? 0 : footerGap;
  const footerPaddingBottom = collapsed ? token.marginXS : footerGap;
  const secondaryLabel = datasetLabel ?? tenantName;

  const rootStyle = {
    width: collapsed ? menu.collapsedWidth : width,
    height: '100%',
    boxSizing: 'border-box',
    fontFamily: token.fontFamily,
    position: 'relative',
    background: dark ? menu.darkItemBg : menu.itemBg,
    // The right edge (see .sidebar-edge): lighter than Figma's colorSplit (#d9d9d9 / #27272a), and
    // translucent so it reads on any page colour. Hovering or dragging it shows the stronger line,
    // in the logo mark's green (#21C55D) on dark, and a step lighter on light, where it's otherwise loud.
    '--sidebar-edge': dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.08)',
    '--sidebar-edge-active': dark ? '#21c55d' : '#4ade80',
    fontWeight: token.fontWeightNormal,
    letterSpacing: typography.style.letterSpacing,
    '--sidebar-sub-indent': `${subItemIndent}px`,
    '--sidebar-item-padding': `${menu.itemPaddingInline}px`,
    '--sidebar-dark-submenu-selected': menu.darkItemColor,
    '--sidebar-account-hover-bg': dark ? menu.darkItemHoverBg : menu.itemHoverBg,
    // The ⋮ lights up like the bell beside it, a text button in the sidebar's own mode.
    '--sidebar-more-hover-bg': themes[theme].components.Button?.textHoverBg,
    '--sidebar-icon': iconColor,
    '--sidebar-icon-hover': iconHoverColor,
    '--sidebar-item-hover-color': iconHoverColor,
    '--sidebar-more-duration': token.motionDurationMid,
    '--sidebar-dot': sidebarSuccess,
    '--sidebar-selected-bg': dark ? menu.darkItemSelectedBg : menu.itemSelectedBg,
    '--sidebar-selected-color': dark ? menu.darkItemSelectedColor : menu.itemSelectedColor,
    '--sidebar-hover-duration': token.motionDurationSlow,
    '--sidebar-focus-ring': `${token.lineWidthFocus}px solid ${token.colorPrimaryBorder}`,
    // antd motion tokens, on the quick end: a strong ease-out so the edge moves the instant you click.
    '--sidebar-duration': token.motionDurationMid,
    '--sidebar-duration-fast': token.motionDurationFast,
    '--sidebar-ease': token.motionEaseOutQuint,
    '--sidebar-fade-ease': token.motionEaseOut,
  };

  // Collapsed, the logo is the expand button: on hover or focus it swaps to the sidebar icon.
  // Expanded, the lockup covers it, its own symbol exactly on top of this one.
  const mark = (
    <span className="sidebar-logo-icon">
      <img className="sidebar-logo-mark" src={symbol.src} width={logoSize} height={logoSize} alt="" />
      <span className="sidebar-logo-expand">
        <DockIcon />
      </span>
    </span>
  );

  // One pressable row, styled like a menu item. Its padding eases between states: to 0 at the
  // sides so the avatar centres on the icon column, and down to Figma's collapsed spacing.
  // The ⋮ belongs to it: it lights up while the row is hovered, and pressing anywhere on the row
  // (the ⋮ included) opens the menu. The bell is a button of its own, laid over the row's end.
  const account = (
    <button
      ref={accountRef}
      type="button"
      className="sidebar-account"
      // Both land before the click that opens the menu.
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') setFocusMenuOnOpen(true);
      }}
      onPointerDown={() => setFocusMenuOnOpen(false)}
      // On a phone there's no Dropdown around it to do the opening, so the row does (one surface at a time).
      onClick={
        overlay && userMenu
          ? () => {
              if (userMenuOpen) return closeUserMenu();
              closeNotifications();
              setUserMenuOpen(true);
            }
          : undefined
      }
      aria-haspopup={userMenu ? (overlay ? 'dialog' : 'menu') : undefined}
      aria-expanded={userMenu ? userMenuOpen : undefined}
      data-open={userMenuOpen || undefined}
      style={{
        width: '100%',
        // Expanded, 52px: 8px around the avatar. Collapsed, Figma's 48px rail row (with the footer's
        // own marginXS, 12px under the avatar).
        paddingBlock: collapsed ? token.paddingXXS : rowPaddingBlock,
        paddingInlineStart: collapsed ? collapsedAccountPadding : token.paddingXS,
        paddingInlineEnd: collapsed ? collapsedAccountPadding : accountPaddingEnd,
        borderRadius: Number(menu.itemBorderRadius),
      }}
    >
      <Flex align="center" gap={token.marginXS} style={{ width: rowWidth - token.paddingXS - accountPaddingEnd, flexShrink: 0 }}>
        <Flex align="center" gap={token.marginXS} style={{ flex: 1, minWidth: 0 }}>
          {/* Not antd Avatar: it stretches images to fill, and the tenant mark keeps its own size. */}
          <Flex
            align="center"
            justify="center"
            aria-hidden
            style={{ width: avatarSize, height: avatarSize, background: tenantColor, borderRadius: '50%', flexShrink: 0 }}
          >
            {tenantLogo}
          </Flex>
          {/* Names the button, collapsed too: there it's faded out, not removed. */}
          <Flex vertical className="sidebar-fade" style={{ flex: 1, minWidth: 0, textAlign: 'start' }}>
            <span className="sidebar-ellipsis" style={{ color: footerSecondaryText, fontSize: token.fontSizeSM, lineHeight: `${token.fontSizeSM * token.lineHeightSM}px` }}>
              {secondaryLabel}
            </span>
            <span className="sidebar-ellipsis" style={{ color: footerText, fontSize: token.fontSize, lineHeight: '20px' }}>
              {userName}
            </span>
          </Flex>
        </Flex>
        <span className="sidebar-fade sidebar-account-more" aria-hidden style={{ width: iconButton, height: iconButton, fontSize: Number(menu.iconSize) }}>
          <MoreOutlined />
        </span>
      </Flex>
    </button>
  );

  const notificationPanel = notifications && (
    <NotificationPanel
      notifications={notifications}
      panelRef={panelRef}
      onMarkAllRead={onMarkAllNotificationsRead}
      onOpen={(notification) => {
        closeNotifications();
        onNotificationOpen?.(notification);
        overlay?.onClose();
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        // Not the overlay's Escape too: this closes the panel, and focus goes back to the bell.
        e.stopPropagation();
        closeNotifications();
        focusBell();
      }}
    />
  );

  // One floating surface at a time: the panel takes over from the footer menu.
  const toggleNotifications = (open) => {
    if (open && userMenuOpen) closeUserMenu();
    setNotificationsOpen(open);
  };

  // Collapsed, it rises onto the rail item above the avatar, riding the closing edge across to the
  // icon column as it goes.
  const bellButton = notifications && (
    // Not while its panel is open; collapsed, beside the rail like the rest of it.
    <Tooltip title={notificationsOpen ? null : 'Notifications'} placement={collapsed ? 'right' : 'top'}>
      <Button
        type="text"
        shape="circle"
        className="sidebar-bell"
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-haspopup="dialog"
        aria-expanded={notificationsOpen}
        data-open={notificationsOpen || undefined}
        icon={
          <>
            {/* A rail item's size, measured from inside the button's 1px border. */}
            <span
              className="sidebar-bell-plate"
              style={{ inset: -((railItem - iconButton) / 2 + token.lineWidth), borderRadius: Number(menu.itemBorderRadius) }}
            />
            <span className="sidebar-bell-icon">
              <BellOutlined />
              {unread > 0 && <span className="sidebar-bell-dot" />}
            </span>
          </>
        }
        // As with the footer menu: opened from the keyboard, focus moves into the panel.
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') focusPanelOnOpen.current = true;
          if (e.key === 'Escape' && notificationsOpen) closeNotifications();
        }}
        onPointerDown={() => {
          focusPanelOnOpen.current = false;
        }}
        // On a phone there's no Popover around it to do the opening, so the bell does.
        onClick={overlay ? () => toggleNotifications(!notificationsOpen) : undefined}
        // Anchored to the row's end, it lands on the icon column as the row narrows to the rail.
        style={{ position: 'absolute', insetInlineEnd: bellInset, top: (52 - iconButton) / 2, translate: collapsed ? `0 ${-bellLift}px` : undefined }}
      />
    </Tooltip>
  );

  // The panel is in the sidebar's mode too. On wider screens it opens beside the bell. On a phone (the
  // sidebar over the page) it's a sheet up from the bottom, the screen's width: a popover there is wider
  // than the sidebar it opens from, and was cut off at the screen's edge. A fixed height, as the
  // popover's list has, so switching tabs doesn't resize it.
  const bell =
    notifications &&
    (overlay ? (
      <ConfigProvider theme={bellScope} {...floatingConfigs[theme]}>
        {bellButton}
        <Drawer
          placement="bottom"
          size="min(640px, 85dvh)"
          open={notificationsOpen}
          onClose={closeNotifications}
          afterOpenChange={(open) => {
            if (open && focusPanelOnOpen.current) panelRef.current?.focus();
          }}
          closable={false}
          aria-label="Notifications"
          rootClassName="sidebar-notifications-sheet"
          styles={{
            section: { borderStartStartRadius: token.borderRadiusLG, borderStartEndRadius: token.borderRadiusLG },
            body: { padding: 0, display: 'flex', flexDirection: 'column', minHeight: 0 },
          }}
        >
          <span className="sidebar-sheet-handle" aria-hidden />
          {notificationPanel}
        </Drawer>
      </ConfigProvider>
    ) : (
      <ConfigProvider theme={bellScope} {...floatingConfigs[theme]}>
        <Popover
          content={notificationPanel}
          arrow={false}
          // Expanded, above the bell and centred on it, so it grows out of it; clear of the row, the
          // usual 4px above it. Collapsed, beside the rail like the footer menu, level with the bell.
          placement={collapsed ? 'rightBottom' : 'top'}
          align={{
            offset: collapsed ? [token.marginXS + bellInset + borderWidth + token.marginXXS, 0] : [0, -((52 - iconButton) / 2 + token.marginXXS)],
          }}
          trigger="click"
          open={notificationsOpen}
          onOpenChange={toggleNotifications}
          afterOpenChange={(open) => {
            if (open && focusPanelOnOpen.current) panelRef.current?.focus();
          }}
          styles={{ container: { padding: 0 } }}
        >
          {bellButton}
        </Popover>
      </ConfigProvider>
    ));

  // keepUserMenuOpen is only set in the menu's onClick handlers below, which antd calls on click.
  // react-hooks/refs can't tell they're event handlers inside a menu config object (rather than an
  // onClick prop), and reports them as reading the ref during render.
  /* eslint-disable react-hooks/refs */

  // The Theme row: its switch picks a mode, a click anywhere else on the row flips it. Either way
  // the menu stays open, so you see the change land.
  let accountMenu = userMenu;
  if (userMenu && onThemeChange) {
    const themeItem = {
      key: themeKey,
      icon: <BgColorsOutlined />,
      label: 'Theme',
      extra: (
        // Stops the row's click too, which would flip the mode straight back. The switch is 2px
        // taller than the row's line box; the negative block margin keeps every row the same height.
        // The track bleeds past the content edge by its padding, so the thumb (what reads as the
        // edge, the dark track barely shows) lines up with the chevron above and the check marks.
        <span onClick={(e) => e.stopPropagation()} style={{ display: 'inline-flex', marginBlock: -1, marginInlineEnd: -Number(segmented.trackPadding ?? 2) }}>
          <Segmented
            size="small"
            value={theme}
            onChange={onThemeChange}
            // Icon-only: the icons' labels name each option for screen readers ("Light", not "sun"). Not
            // a hidden text label: any label makes antd space it from the icon, widening the segment.
            options={[
              { value: 'light', icon: <SunOutlined aria-label="Light" />, title: 'Light' },
              { value: 'dark', icon: <MoonOutlined aria-label="Dark" />, title: 'Dark' },
            ]}
          />
        </span>
      ),
    };
    const accountItems = [...(userMenu.items ?? [])];
    const lastDivider = accountItems.findLastIndex((item) => item?.type === 'divider');
    accountItems.splice(lastDivider === -1 ? accountItems.length : lastDivider, 0, themeItem);
    accountMenu = {
      ...userMenu,
      items: accountItems,
      onClick: (info) => {
        if (info.key !== themeKey) return userMenu.onClick?.(info);
        keepUserMenuOpen.current = true;
        onThemeChange(dark ? 'light' : 'dark');
      },
    };
  }

  // Over the page (mobile) there's no room beside the menu for a submenu's flyout, so a submenu
  // drills in instead: its items replace the menu's, under a row that leads back out.
  if (accountMenu && overlay) {
    const base = accountMenu;
    const baseItems = base.items ?? [];
    const parent = baseItems.find((item) => isSubMenu(item) && item.key === drill?.key);
    accountMenu = {
      ...base,
      items: parent
        ? [{ key: backKey, icon: <Chevron direction="left" />, label: parent.label }, { type: 'divider' }, ...parent.children]
        : baseItems.map((item) =>
            isSubMenu(item)
              ? {
                  key: item.key,
                  icon: item.icon,
                  label: item.label,
                  // Sized and placed like the desktop flyout's chevron: the glyph sits 3px inside its
                  // box, so pull it out to end on the content edge with the Theme switch.
                  extra: <Chevron direction="right" style={{ fontSize: token.fontSizeIcon, color: token.colorIcon, marginInlineEnd: -3 }} />,
                }
              : item,
          ),
      onClick: (info) => {
        const opens = !parent && baseItems.some((item) => isSubMenu(item) && item.key === info.key);
        if (info.key !== backKey && !opens) return base.onClick?.(info);
        keepUserMenuOpen.current = true;
        setDrill(opens ? { key: info.key, direction: 'forward' } : { key: null, direction: 'back', from: drill?.key ?? undefined });
      },
    };
  }
  /* eslint-enable react-hooks/refs */

  return (
    <Flex
      vertical
      component="nav"
      aria-label="Main"
      className="sidebar"
      data-collapsed={collapsed || undefined}
      data-animating={animating || undefined}
      data-resizing={dragWidth !== null || undefined}
      style={rootStyle}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === 'width') setAnimating(false);
      }}
    >
      {/* Rows keep their expanded width so the closing edge clips them instead of reflowing them. */}
      <Flex
        align="center"
        className="sidebar-header"
        style={{
          width: innerWidth,
          boxSizing: 'border-box',
          flexShrink: 0,
          // 57px tall (around the 32px logo button) in both states, so neither the logo nor the menu
          // below moves as the sidebar collapses. Only the top grew: the menu stays close under the logo.
          paddingTop: logoTop,
          paddingBottom: logoBottom,
          // Figma's "Divider Horizontal" under the logo: no colour, but it takes up 1px.
          borderBottom: `${token.lineWidth}px solid transparent`,
          paddingInlineStart: logoInset,
          // The collapse button sits straight over the footer's bell: 8px in from the rows' end, 16px
          // from the sidebar's edge. The header stops short of the edge line, so that's taken off.
          paddingInlineEnd: token.marginXS + token.paddingXS - borderWidth,
        }}
      >
        {/* Collapsed, the logo is the way back out. */}
        <Tooltip title={collapsed ? 'Expand sidebar' : null} placement="right">
          <Button
            type="text"
            className="sidebar-logo"
            icon={mark}
            aria-label={collapsed ? 'Expand sidebar' : undefined}
            aria-expanded={collapsed ? false : undefined}
            aria-hidden={collapsed ? undefined : true}
            tabIndex={collapsed ? 0 : -1}
            onClick={collapsed ? () => onCollapsedChange?.(false) : undefined}
          />
        </Tooltip>
        {/* Pulled back over the button so its symbol lands on the button's: collapsing fades only the wordmark. */}
        <img
          className="sidebar-fade sidebar-lockup"
          src={dark ? lockupDark.src : lockupLight.src}
          width={lockupWidth}
          height={logoSize}
          alt="Code"
          style={{ marginInlineStart: -(logoButton + logoSize) / 2 }}
        />
        <ConfigProvider theme={iconButtonScope}>
          <Tooltip title={collapsed ? null : overlay ? 'Close sidebar' : 'Collapse sidebar'} placement="bottom">
            <Button
              type="text"
              className="sidebar-fade"
              aria-label={overlay ? 'Close sidebar' : 'Collapse sidebar'}
              aria-expanded={collapsed ? undefined : true}
              aria-hidden={collapsed || undefined}
              tabIndex={collapsed ? -1 : 0}
              icon={<DockIcon />}
              onClick={overlay ? overlay.onClose : () => onCollapsedChange?.(true)}
              style={{ marginInlineStart: 'auto' }}
            />
          </Tooltip>
        </ConfigProvider>
      </Flex>

      <ConfigProvider
        theme={useScopedTheme({
          components: {
            Menu: {
              // The design insets items by marginXS and gives open submenus the item background.
              itemMarginInline: token.marginXS,
              subMenuItemBg: menu.itemBg,
              darkSubMenuItemBg: menu.darkItemBg,
              // Collapsed submenus open as flyouts, styled like every other floating surface (antd's
              // default for the dark one is navy #001529). Dark mode's, so a dark sidebar on a light page matches too.
              darkPopupBg: themes.dark.token?.colorBgElevated,
              activeBarBorderWidth: 0,
            },
          },
        })}
      >
        <Menu
          mode="inline"
          theme={theme}
          inlineCollapsed={menuCollapsed}
          inlineIndent={Number(menu.itemPaddingInline)}
          expandIcon={
            menuCollapsed
              ? () => null
              : ({ isOpen }) => <Chevron className="sidebar-chevron" direction={isOpen ? 'up' : 'down'} style={{ fontSize: token.fontSizeIcon }} />
          }
          items={items}
          {...menuProps}
          // antd puts it on the collapsed submenus' flyouts too, which Sidebar.css spaces like the footer menu.
          rootClassName={['sidebar-menu', menuProps?.rootClassName].filter(Boolean).join(' ')}
          openKeys={mergedOpenKeys}
          onOpenChange={(keys) => {
            (menuCollapsed ? setPopupKeys : setOpenKeys)(keys);
            menuProps?.onOpenChange?.(keys);
          }}
          // Over the page, picking a page is done with the sidebar.
          onClick={(info) => {
            menuProps?.onClick?.(info);
            overlay?.onClose();
          }}
          // No padding of its own: the items' itemMarginBlock already gives Figma's 4px above the first one.
          style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: 'transparent', ...menuProps?.style }}
        />
        {bottomItems?.length > 0 && (
          // The bottom items, as the menu's (collapsed, icons with a tooltip), but never selected: they
          // aren't pages here. The menu above grows to fill, so they sit on the footer.
          <Menu
            mode="inline"
            theme={theme}
            inlineCollapsed={menuCollapsed}
            inlineIndent={Number(menu.itemPaddingInline)}
            items={bottomItems}
            selectable={false}
            rootClassName="sidebar-menu sidebar-bottom-menu"
            onClick={() => overlay?.onClose()}
            style={{ flexShrink: 0, background: 'transparent' }}
          />
        )}
      </ConfigProvider>

      <div
        className="sidebar-footer"
        style={{ flexShrink: 0, paddingInline: token.marginXS, paddingBottom: footerPaddingBottom, paddingTop: footerPaddingTop }}
      >
        {/* The row's fill is here, under both buttons: it stays while the pointer moves on to the bell. */}
        <div
          ref={rowRef}
          className="sidebar-account-row"
          data-open={userMenuOpen || notificationsOpen || undefined}
          style={{ borderRadius: Number(menu.itemBorderRadius) }}
        >
          {/* eslint-disable-next-line react-hooks/refs -- the same click handlers (see above). */}
          {accountMenu && overlay ? (
            // On a phone, a sheet up from the bottom, as the notifications and every ⋯ menu are: the
            // screen's width, 48px rows in reach of the thumb. Switch dataset drills in inside it.
            <>
              {account}
              <ConfigProvider {...floatingConfigs[theme]}>
                <Drawer
                  placement="bottom"
                  size="auto"
                  open={userMenuOpen}
                  onClose={closeUserMenu}
                  closable={false}
                  aria-label="Account"
                  // The drill class slides a drilled-in (or backed-out) list in from the side it came from.
                  rootClassName={`action-sheet sidebar-account-sheet${drill ? ` sidebar-drill-${drill.direction}` : ''}`}
                  styles={{
                    section: { borderStartStartRadius: token.borderRadiusLG, borderStartEndRadius: token.borderRadiusLG },
                    body: { display: 'flex', flexDirection: 'column', padding: `0 ${token.paddingXXS}px ${token.paddingXS}px` },
                  }}
                >
                  <span className="sidebar-sheet-handle" aria-hidden />
                  <ConfigProvider theme={accountSheetScope}>
                    <Menu
                      mode="vertical"
                      selectable={false}
                      items={accountMenu.items}
                      style={{ border: 'none', marginTop: token.marginXS, fontSize: token.fontSizeLG, background: 'transparent' }}
                      onClick={(info) => {
                        accountMenu.onClick?.(info);
                        // The Theme row and drilling in or out keep it open; anything else is done with it.
                        if (keepUserMenuOpen.current) keepUserMenuOpen.current = false;
                        else closeUserMenu();
                      }}
                    />
                  </ConfigProvider>
                </Drawer>
              </ConfigProvider>
            </>
          ) : // eslint-disable-next-line react-hooks/refs -- the same click handlers (see above).
          accountMenu ? (
            // Opens above the row, ending at its right edge.
            <Dropdown
              // A phone has its own sheet for this menu (below), so never Dropdown's.
              sheet={false}
              // Our chevron on its submenus (Switch dataset), not antd's.
              // eslint-disable-next-line react-hooks/refs -- the same click handlers (see above).
              menu={accountMenu && { expandIcon: submenuArrow, ...accountMenu }}
              // The drill class slides a drilled-in (or backed-out) list in from the side it came from.
              rootClassName={`sidebar-account-menu${drill ? ` sidebar-drill-${drill.direction}` : ''}`}
              trigger={['click']}
              autoFocus={focusMenuOnOpen}
              // Over the page, the overlay traps focus; the menu renders inside it so focus can move through it.
              getPopupContainer={overlay ? (node) => node.closest('[role="dialog"]') ?? document.body : undefined}
              // Collapsed, beside the rail, its bottom level with the avatar row: past the footer's
              // margin and the rail's border, then antd's usual 4px gap from what opened it.
              placement={collapsed ? 'rightBottom' : 'topRight'}
              align={collapsed ? { offset: [token.marginXS + borderWidth + token.marginXXS, 0] } : undefined}
              open={userMenuOpen}
              onOpenChange={(open, { source }) => {
                if (!open && source === 'menu' && keepUserMenuOpen.current) {
                  keepUserMenuOpen.current = false;
                  return;
                }
                if (open) {
                  closeNotifications();
                  return setUserMenuOpen(true);
                }
                // Focus was in the menu (Escape, or picking an item): hand it back to the row, not the page.
                const active = document.activeElement;
                const focusInMenu = active === document.body || !!active?.closest('.sidebar-account-menu');
                closeUserMenu();
                // Next frame: focused now, the Enter that picked an item would go on to click the row and reopen the menu.
                if (focusInMenu) requestAnimationFrame(() => accountRef.current?.focus());
              }}
              // As wide as the footer row, following it as the sidebar resizes. Collapsed, a little
              // roomier than its content (which crowds the Theme switch against its label).
              styles={{ root: { minWidth: collapsed ? collapsedUserMenuWidth : width - 2 * token.marginXS } }}
            >
              {account}
            </Dropdown>
          ) : (
            account
          )}
          {bell}
        </div>
      </div>

      <div className="sidebar-edge" aria-hidden />
      {canResize && (
        // A window splitter: drag it (flick it left and it collapses), click it to collapse, arrow it
        // (Shift for bigger steps), Home/End for the limits, Enter to collapse.
        <div
          className="sidebar-resize"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
          aria-valuenow={Math.round(width)}
          aria-valuemin={minWidth}
          aria-valuemax={maxWidth}
          tabIndex={0}
          onPointerDown={(e) => {
            if (e.button !== 0 || dragStart.current) return;
            // No text selection while dragging; capture keeps the drag going off the handle.
            // Preventing the default also stops the mousedown antd closes popups on, so close the
            // footer menu here, as any press outside it would.
            e.preventDefault();
            if (userMenuOpen) closeUserMenu();
            e.currentTarget.setPointerCapture(e.pointerId);
            dragStart.current = { x: e.clientX, width: ownWidth, samples: [{ x: e.clientX, t: e.timeStamp }] };
            setDragWidth(ownWidth);
          }}
          onPointerMove={(e) => {
            const start = dragStart.current;
            if (!start) return;
            const next = start.width + e.clientX - start.x;
            // The pointer's speed over its last 100ms: a slow drag past the minimum just meets
            // resistance, a quick flick past it collapses the sidebar there and then, easing in from
            // wherever the edge was. Expanding brings back the width it had before the drag.
            const samples = [...start.samples.filter((s) => e.timeStamp - s.t < 100), { x: e.clientX, t: e.timeStamp }];
            start.samples = samples;
            const elapsed = samples[samples.length - 1].t - samples[0].t;
            const velocity = elapsed > 0 ? (samples[samples.length - 1].x - samples[0].x) / elapsed : 0;
            if (onCollapsedChange && next < minWidth && velocity < -flickVelocity) {
              dragStart.current = null;
              e.currentTarget.releasePointerCapture(e.pointerId);
              setDragWidth(null);
              onCollapsedChange(true);
              return;
            }
            setDragWidth(resist(next, minWidth, maxWidth));
          }}
          onPointerUp={(e) => {
            const start = dragStart.current;
            if (!start) return;
            dragStart.current = null;
            setDragWidth(null);
            const moved = e.clientX - start.x;
            // Pressed and let go without dragging: a click, which collapses it.
            if (Math.abs(moved) < 3 && onCollapsedChange) onCollapsedChange(true);
            else commitWidth(start.width + moved);
          }}
          onPointerCancel={() => {
            dragStart.current = null;
            setDragWidth(null);
          }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 64 : 16;
            const next = { ArrowLeft: ownWidth - step, ArrowRight: ownWidth + step, Home: minWidth, End: maxWidth }[e.key];
            if (next !== undefined) {
              e.preventDefault();
              commitWidth(next);
            } else if (e.key === 'Enter') {
              onCollapsedChange?.(true);
            }
          }}
        />
      )}
    </Flex>
  );
}
