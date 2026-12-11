'use client';

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { TooltipLayer } from '../components/Tooltip';
import { floatingConfigs, locale, themes, typography } from '../theme';
import { sampleNotifications } from './(code)/navigation';

// The app's equivalent of Storybook's preview decorator: our theme for the current colour mode,
// which the sidebar's Theme row switches.

const ModeContext = createContext({ mode: 'light', setMode: () => {} });

// Whether the document pages' sidebar is collapsed: held here, above the pages, so it stays as it was
// from one page to the next. (The playlist workspace keeps its own, starting collapsed.)
const SidebarContext = createContext({ collapsed: false, setCollapsed: () => {} });

/** @returns {{ collapsed: boolean, setCollapsed: (collapsed: boolean) => void }} */
export function useSidebarCollapsed() {
  return useContext(SidebarContext);
}

// Whether the last page's sidebar was collapsed, as it was last shown. Each page draws its own
// sidebar, so without this a page that wants it otherwise (the playlist workspace starts collapsed,
// the lists open) would just appear that way; with it, the new sidebar starts as the old one left
// off and then moves, so it closes going into a playlist and opens coming back. Null until a page
// has shown one: the first page (a load or refresh) starts as it wants, with no motion.
let lastShownCollapsed = null;

/**
 * The collapsed state for a page's sidebar to show: the last page's until the new page has settled,
 * then `collapsed` (which the Sidebar animates to), following it at once from then on.
 *
 * The move waits for the browser to be idle, not just for a frame: a page arriving (the playlist
 * workspace, with its player) keeps the main thread busy for its first few frames, and the sidebar's
 * width transition, which re-lays out the page beside it each frame, would drop exactly those
 * frames, where its ease-out does most of its moving: it jumped most of the way in one. Idle, it
 * gets every frame. (At most 300ms later, however busy the page.)
 * @param {boolean} collapsed What this page wants.
 */
export function useCarriedCollapsed(collapsed) {
  const [from] = useState(() => lastShownCollapsed);
  const [arrived, setArrived] = useState(() => from === null || from === collapsed);
  useEffect(() => {
    if (arrived) return;
    const go = () => setArrived(true);
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(go, { timeout: 300 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(go, 150);
    return () => clearTimeout(id);
  }, [arrived]);
  const shown = arrived ? collapsed : from;
  useEffect(() => {
    lastShownCollapsed = shown;
  }, [shown]);
  return shown;
}

// The sidebar's notifications, shared by every page so read stays read from one to the next.
const NotificationsContext = createContext({ notifications: [], markRead: () => {}, markAllRead: () => {} });

/** @returns {{ notifications: object[], markRead: (notification: object) => void, markAllRead: () => void }} */
export function useNotifications() {
  return useContext(NotificationsContext);
}

// The dataset being worked in, picked from the sidebar's footer menu and kept from page to page.
const DatasetContext = createContext({ dataset: 'default', setDataset: () => {} });

/** @returns {{ dataset: string, setDataset: (key: string) => void }} The current dataset's key. */
export function useDataset() {
  return useContext(DatasetContext);
}

/** @returns {{ mode: 'light' | 'dark', setMode: (mode: 'light' | 'dark') => void }} */
export function useMode() {
  return useContext(ModeContext);
}

// Paints the page with the active theme's background so dark mode isn't drawn on white.
function Canvas({ mode, children }) {
  const { token } = antdTheme.useToken();
  useLayoutEffect(() => {
    document.documentElement.style.colorScheme = mode;
    // Selected text, turned around from the page's (see selection.css): white with black text on dark.
    document.documentElement.style.setProperty('--app-selection-bg', mode === 'dark' ? '#ffffff' : token.colorText);
    document.documentElement.style.setProperty('--app-selection-color', mode === 'dark' ? '#000000' : '#ffffff');
    document.body.style.backgroundColor = token.colorBgContainer;
    document.body.style.color = token.colorText;
    // The root too: layout.js paints it dark for the first paint, so light mode repaints it.
    document.documentElement.style.backgroundColor = token.colorBgContainer;
    // The phone's status bar in the colour at the top of the page (the shell's), light or dark as the
    // app is, not as the phone is: the mode is the app's own.
    const bar = themes[mode]?.components?.Layout?.bodyBg ?? token.colorBgLayout;
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.append(meta);
    }
    meta.content = bar;
  }, [mode, token.colorBgContainer, token.colorBgLayout, token.colorText]);
  return children;
}

/**
 * The app's own state, shared by its pages: the colour mode (passed in, from whatever holds it), the
 * sidebar's collapsed state, the notifications and the current dataset. No theme of its own, so
 * Storybook can wrap its Code stories in it under Storybook's theme.
 * @param {{ mode: 'light' | 'dark', setMode: (mode: 'light' | 'dark') => void, children: import('react').ReactNode }} props
 */
export function AppState({ mode, setMode, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [dataset, setDataset] = useState('default');
  const datasetValue = useMemo(() => ({ dataset, setDataset }), [dataset]);
  const [notifications, setNotifications] = useState(sampleNotifications);
  const notificationsValue = useMemo(
    () => ({
      notifications,
      markRead: (n) => setNotifications((all) => all.map((m) => (m.id === n.id ? { ...m, unread: false } : m))),
      markAllRead: () => setNotifications((all) => all.map((m) => ({ ...m, unread: false }))),
    }),
    [notifications],
  );
  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
        <NotificationsContext.Provider value={notificationsValue}>
          <DatasetContext.Provider value={datasetValue}>{children}</DatasetContext.Provider>
        </NotificationsContext.Provider>
      </SidebarContext.Provider>
    </ModeContext.Provider>
  );
}

// The app opens dark; the Theme row in the account menu switches it.
export function Providers({ children }) {
  const [mode, setMode] = useState('dark');
  return (
    <AppState mode={mode} setMode={setMode}>
      <ConfigProvider theme={themes[mode]} typography={typography} locale={locale} {...floatingConfigs[mode]}>
        <Canvas mode={mode}>{children}</Canvas>
        {/* The page's one tooltip, which every Tooltip uses. */}
        <TooltipLayer />
      </ConfigProvider>
    </AppState>
  );
}
