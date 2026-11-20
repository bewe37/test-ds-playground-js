'use client';

import { usePathname } from 'next/navigation';
import { AppShell } from '../../components/AppShell';
import { Sidebar } from '../../components/Sidebar';
import tenantAtp from '../../components/Sidebar/assets/tenant-atp.svg';
import { account, navigation, navigationKey, userMenu } from './navigation';
import { useCarriedCollapsed, useMode, useNotifications, useSidebarCollapsed } from '../providers';

// A document page in the app: the shared sidebar (the current page's item selected, its collapsed
// state and notifications kept between pages) beside AppShell's header and content. Takes AppShell's page props.

/** @param {Omit<import('../../components/AppShell/AppShell').AppShellProps, 'sidebar'>} props */
export function AppFrame(props) {
  const pathname = usePathname();
  const { mode, setMode } = useMode();
  const { collapsed, setCollapsed } = useSidebarCollapsed();
  // Coming from the playlist workspace (collapsed), the sidebar opens back out rather than appearing open.
  const shownCollapsed = useCarriedCollapsed(collapsed);
  const { notifications, markRead, markAllRead } = useNotifications();

  return (
    <AppShell
      {...props}
      sidebar={
        <Sidebar
          items={navigation}
          theme={mode}
          onThemeChange={setMode}
          collapsed={shownCollapsed}
          onCollapsedChange={setCollapsed}
          {...account}
          tenantLogo={<img src={tenantAtp.src} width={26.9692} height={8.00005} alt="" />}
          userMenu={userMenu}
          notifications={notifications}
          onNotificationOpen={markRead}
          onMarkAllNotificationsRead={markAllRead}
          menuProps={{ selectedKeys: [navigationKey(pathname)] }}
        />
      }
    />
  );
}
