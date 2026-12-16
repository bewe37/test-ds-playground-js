'use client';

import { useState } from 'react';
import { Avatar, Button, ConfigProvider, Tabs, theme as antdTheme } from 'antd';

// Prism "Notifications / Panel" (Figma 26376:1274): what the sidebar's bell opens. A header with Mark
// all as read, All / Mentions / Unread tabs, then the notifications under day headings. Each one is a
// "Notifications / Item" (Figma 26371:6763): from a person (their avatar) or from the app (an icon),
// unread ones on a fill with a dot, some with an action under them.

/**
 * @typedef {object} SidebarNotification
 * @property {string} id
 * @property {import('react').ReactNode} message What happened. Who and what go in <strong>; the rest reads secondary.
 * @property {string} meta When, and where: "2m · New Playlist".
 * @property {string} group The heading it's under, e.g. "Today". Groups keep the order they first appear in.
 * @property {boolean} [unread]
 * @property {boolean} [mention] Also listed under Mentions.
 * @property {{ name: string, src?: string }} [from] The person it's from; without one it's from the app, and shows `icon`.
 * @property {import('react').ReactNode} [icon]
 * @property {{ label: string, icon?: import('react').ReactNode, onClick: () => void }} [action]
 * @property {string} [href] Where opening it goes (the app does the going: Sidebar only reports it).
 */

const tabs = [
  { key: 'all', label: 'All', filter: () => true },
  { key: 'mentions', label: 'Mentions', filter: (n) => n.mention },
  { key: 'unread', label: 'Unread', filter: (n) => n.unread },
];

const initials = (name) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

function NotificationItem({ notification, onOpen }) {
  const { token } = antdTheme.useToken();
  const { from, unread, action } = notification;
  return (
    <li
      className="sidebar-notification"
      data-unread={unread || undefined}
      style={{ gap: token.marginXS, padding: token.paddingXS, borderRadius: token.borderRadiusLG }}
    >
      {from ? (
        <Avatar
          size={32}
          src={from.src}
          aria-hidden
          style={{ flexShrink: 0, backgroundColor: token.colorTextPlaceholder, fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM }}
        >
          {initials(from.name)}
        </Avatar>
      ) : (
        <span className="sidebar-notification-icon" aria-hidden style={{ fontSize: token.fontSizeLG }}>
          {notification.icon}
        </span>
      )}
      <div className="sidebar-notification-body">
        {/* Covers the whole item (see the CSS), so a click anywhere on it opens what it's about. */}
        <button type="button" className="sidebar-notification-open" onClick={() => onOpen?.(notification)}>
          {unread && <span className="sidebar-visually-hidden">Unread: </span>}
          {notification.message}
        </button>
        <span style={{ fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM }}>{notification.meta}</span>
        {action && (
          // Figma's 6px above it, off the spacing scale.
          <Button size="small" icon={action.icon} onClick={action.onClick} className="sidebar-notification-action" style={{ marginTop: 6 }}>
            {action.label}
          </Button>
        )}
      </div>
      <span className="sidebar-notification-dot" aria-hidden />
    </li>
  );
}

/**
 * @param {object} props
 * @param {SidebarNotification[]} props.notifications
 * @param {(notification: SidebarNotification) => void} [props.onOpen]
 * @param {() => void} [props.onMarkAllRead]
 * @param {import('react').Ref<HTMLDivElement>} [props.panelRef] Takes focus when the panel is opened from the keyboard.
 * @param {import('react').KeyboardEventHandler} [props.onKeyDown]
 */
export function NotificationPanel({ notifications, onOpen, onMarkAllRead, panelRef, onKeyDown }) {
  const { token } = antdTheme.useToken();
  const [tab, setTab] = useState('all');
  const anyUnread = notifications.some((n) => n.unread);

  const list = (key, filter) => {
    const groups = new Map();
    for (const n of notifications) {
      if (!filter(n)) continue;
      if (!groups.has(n.group)) groups.set(n.group, []);
      groups.get(n.group).push(n);
    }
    if (!groups.size) {
      return (
        <p style={{ display: 'grid', placeItems: 'center', height: '100%', padding: token.padding, color: token.colorTextSecondary }}>
          {key === 'all' ? 'No notifications yet.' : 'Nothing here.'}
        </p>
      );
    }
    return [...groups].map(([label, items]) => (
      <section key={label} aria-label={label}>
        <h3
          style={{
            margin: 0,
            padding: `${token.paddingXS}px ${token.paddingXS}px ${token.paddingXXS}px`,
            fontSize: token.fontSizeSM,
            lineHeight: token.lineHeightSM,
            fontWeight: token.fontWeightNormal,
            color: token.colorTextSecondary,
          }}
        >
          {label}
        </h3>
        <ul className="sidebar-notification-list">
          {items.map((n) => (
            <NotificationItem key={n.id} notification={n} onOpen={onOpen} />
          ))}
        </ul>
      </section>
    ));
  };

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Notifications"
      tabIndex={-1}
      className="sidebar-notifications"
      onKeyDown={onKeyDown}
      style={{
        // It renders outside the sidebar, so it carries its own variables.
        '--sidebar-notification-text': token.colorText,
        '--sidebar-notification-strong': token.fontWeightNormal,
        '--sidebar-notification-duration': token.motionDurationMid,
        '--sidebar-notification-secondary': token.colorTextSecondary,
        '--sidebar-notification-unread-bg': token.colorFillQuaternary,
        '--sidebar-notification-hover-bg': token.colorFillTertiary,
        '--sidebar-notification-dot': token.colorSuccess,
        '--sidebar-notification-icon-bg': token.colorSuccessBg,
        '--sidebar-notification-icon': token.colorSuccess,
        '--sidebar-notification-focus': `${token.lineWidthFocus}px solid ${token.colorPrimaryBorder}`,
        '--sidebar-notification-scroll-thumb': token.colorFill,
        '--sidebar-notification-scroll-thumb-hover': token.colorTextQuaternary,
        fontWeight: token.fontWeightLight,
      }}
    >
      <div className="sidebar-notifications-header" style={{ padding: `${token.paddingXS}px ${token.paddingXXS}px ${token.paddingXXS}px ${token.paddingSM}px` }}>
        <h2
          style={{
            margin: 0,
            flex: 1,
            fontSize: token.fontSize,
            lineHeight: token.lineHeight,
            fontWeight: token.fontWeightNormal,
            color: token.colorTextHeading,
          }}
        >
          Notifications
        </h2>
        <Button type="text" size="small" disabled={!anyUnread} onClick={onMarkAllRead}>
          Mark all as read
        </Button>
      </div>
      <ConfigProvider theme={{ components: { Tabs: { horizontalItemGutter: token.paddingSM, horizontalItemPaddingSM: `${token.paddingXS}px 0` } } }}>
        <Tabs
          size="small"
          activeKey={tab}
          onChange={setTab}
          tabBarStyle={{ margin: 0, paddingInline: token.paddingSM }}
          items={tabs.map(({ key, label, filter }) => ({
            key,
            label,
            children: (
              // 4px round the list, as a menu has: with the items' and headings' own 8px, everything starts 12px
              // in, level with the title and tabs.
              <div className="sidebar-notifications-scroll" style={{ padding: token.paddingXXS }}>
                {list(key, filter)}
              </div>
            ),
          }))}
        />
      </ConfigProvider>
    </div>
  );
}
