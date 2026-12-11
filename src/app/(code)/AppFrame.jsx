'use client';

import { usePathname, useRouter } from 'next/navigation';
import { AppShell } from '../../components/AppShell';
import { Sidebar } from '../../components/Sidebar';
import { bottomNavigation, navigation, navigationKey } from './navigation';
import { useAccount } from './useAccount';
import { useCarriedCollapsed, useMode, useNotifications, useSidebarCollapsed } from '../providers';

// A document page in the app: the shared sidebar (the current page's item selected, its collapsed
// state and notifications kept between pages) beside AppShell's header and content. Takes AppShell's page props.

/**
 * The widest a settings page gets (a dataset's, a match's, a tag's, a code's), header included: a form's
 * width, so its fields and rows aren't stretched across a wide screen. Two columns of fields still fit.
 */
export const SETTINGS_WIDTH = 1040;

/** @param {Omit<import('../../components/AppShell/AppShell').AppShellProps, 'sidebar'>} props */
export function AppFrame(props) {
  const pathname = usePathname();
  const router = useRouter();
  const { mode, setMode } = useMode();
  const { collapsed, setCollapsed } = useSidebarCollapsed();
  // Coming from the playlist workspace (collapsed), the sidebar opens back out rather than appearing open.
  const shownCollapsed = useCarriedCollapsed(collapsed);
  const { notifications, markRead, markAllRead } = useNotifications();
  const account = useAccount();

  return (
    <AppShell
      {...props}
      sidebar={
        <Sidebar
          items={navigation}
          bottomItems={bottomNavigation}
          theme={mode}
          onThemeChange={setMode}
          collapsed={shownCollapsed}
          onCollapsedChange={setCollapsed}
          {...account}
          notifications={notifications}
          onNotificationOpen={(notification) => {
            markRead(notification);
            if (notification.href) router.push(notification.href);
          }}
          onMarkAllNotificationsRead={markAllRead}
          menuProps={{ selectedKeys: [navigationKey(pathname)] }}
        />
      }
    />
  );
}
