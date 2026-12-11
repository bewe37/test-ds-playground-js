'use client';

import { useContext, useId, useState } from 'react';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button, ConfigProvider, Drawer, Flex, Layout, Typography, theme as antdTheme } from 'antd';
import { Tooltip } from '../Tooltip';
import { typography } from '../../theme';
import { SidebarOverlayContext, sidebarTopLine } from '../Sidebar';
import toggleIcon from '../Sidebar/assets/sidebar-toggle-light.svg';
import { useMediaQuery, useViewportWidth } from '../useMediaQuery';
import './AppShell.css';

// Code-V1 "Application Shell" (Figma 131:60197): the sidebar beside the page, which sits on the
// Layout body colour. The page (header and content) grows to maxWidth, then stays centred.
// Below the md breakpoint the sidebar leaves the layout: a top bar keeps its toggle in reach, and
// the toggle opens it over the page, leaving a rail's width of the page showing to tap back to.
// Which of the two a screen gets is CSS's to say (AppShell.css), not JavaScript's: the server can't
// know the screen, so a phone would otherwise be drawn the desktop shell, sidebar and all, and then
// jump to its own once the page's scripts ran, seconds later on a slow phone. Both shells' spacing
// goes out as CSS variables, and the media query picks; the script only follows, for the drawer.

// Widest the sidebar gets over the page, however wide the screen.
const overlayMaxWidth = 400;

/**
 * @typedef {object} AppShellProps
 * @property {import('react').ReactNode} sidebar Usually a Sidebar; it keeps its own width, the page takes the rest.
 * @property {import('react').ReactNode} [title]
 * @property {import('react').ReactNode} [description]
 * @property {() => void} [onBack] Shows a Back button above the title.
 * @property {import('react').ReactNode} [actions] The page's own actions (Delete player), at the end of the title's line.
 * @property {number} [maxWidth] Widest the page gets, header included.
 * @property {boolean} [bleed] A workspace (a player, an editor) rather than a document: the page fills everything beside
 *   the sidebar, edge to edge, with no header, padding or max width, and handles its own scrolling.
 * @property {import('react').ReactNode} [aside] A panel of the page's own beside the sidebar (a code set's codes): 280px, full height, scrolling on
 *   its own, with a line between it and the page. On narrow screens it sits above the page instead.
 * @property {'aside' | 'page'} [narrowShows] For a page that is a list (aside) and the item picked from it: on a phone, show
 *   one at a time, as a phone's own apps do, rather than the list stacked above the page. The page says which.
 * @property {import('react').ReactNode} [children]
 */

/** @param {AppShellProps} props */
export function AppShell({ sidebar, title, description, onBack, actions, maxWidth = 1650, bleed = false, aside, narrowShows, children }) {
  const { token } = antdTheme.useToken();
  const { theme } = useContext(ConfigProvider.ConfigContext);
  const narrow = useMediaQuery(`(max-width: ${token.screenSMMax}px)`);
  const viewportWidth = useViewportWidth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mainId = useId();
  const sidebarId = useId();

  const hasHeader = Boolean(onBack || title);
  const topLine = sidebarTopLine(token);
  // Back is a text button: its arrow sits its padding in from its edge. Inset it by the rest of the
  // gutter so the arrow starts on the title's line (and the content's) on every page.
  const buttonPadding = (theme?.components?.Button?.paddingInline ?? token.paddingContentHorizontal - token.lineWidth) + token.lineWidth;
  // The page's spacing in either shell, as CSS variables (AppShell.css picks one by the screen's width).
  // The header's first row centres on the sidebar's logo row (26px down), so the logo and the page's
  // Back button or title read as one line across the top. Narrow, under the top bar, it keeps close.
  // Narrow screens get the tighter side padding; the top bar's toggle icon lines up with it. Beside a
  // panel of the page's own (aside), a little more, so the page doesn't sit hard against the panel's line.
  const spacing = (isNarrow) => {
    const gutter = isNarrow ? token.padding : aside ? token.paddingLG : token.paddingMD;
    return {
      gutter,
      'back-top': isNarrow ? gutter : topLine - token.controlHeight / 2,
      'title-top': isNarrow ? token.paddingXS : onBack ? gutter : topLine - (token.fontSizeHeading5 * token.lineHeightHeading5) / 2,
      'back-inset': Math.max(0, gutter - buttonPadding),
    };
  };
  const vars = {};
  for (const [shell, isNarrow] of [
    ['wide', false],
    ['narrow', true],
  ]) {
    for (const [name, value] of Object.entries(spacing(isNarrow))) vars[`--app-shell-${name}-${shell}`] = `${value}px`;
  }
  const collapsedWidth = Number(theme?.components?.Menu?.collapsedWidth ?? 56);
  const overlayWidth = Math.min(viewportWidth - collapsedWidth, overlayMaxWidth);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <Layout
      hasSider={!narrow}
      className="app-shell"
      data-narrow-shows={aside ? narrowShows : undefined}
      style={{ ...vars, height: '100%', letterSpacing: typography.style.letterSpacing }}
    >
      <a
        className="app-shell-skip"
        href={`#${mainId}`}
        style={{ background: token.colorBgElevated, color: token.colorText, outlineColor: token.colorPrimaryBorder }}
      >
        Skip to content
      </a>

      {/* The top bar: in every page's HTML, shown by CSS on narrow screens only. */}
      <header className="app-shell-topbar" style={{ flexShrink: 0, padding: `${token.paddingXS}px ${token.padding - token.paddingXS}px` }}>
        <Tooltip title="Open sidebar" placement="bottom">
          <Button
            type="text"
            aria-label="Open sidebar"
            aria-expanded={sidebarOpen}
            aria-controls={sidebarId}
            icon={<span className="app-shell-toggle-icon" style={{ '--app-shell-icon': `url("${toggleIcon.src}")` }} />}
            onClick={() => setSidebarOpen(true)}
          />
        </Tooltip>
      </header>

      {narrow ? (
        <Drawer
          id={sidebarId}
          aria-label="Sidebar"
          placement="left"
          open={sidebarOpen}
          onClose={closeSidebar}
          closable={false}
          size={overlayWidth}
          // A sheet opened from it (the notifications) rises over it; antd would otherwise push it aside.
          push={false}
          styles={{ body: { padding: 0 }, section: { overflow: 'hidden' } }}
        >
          <SidebarOverlayContext.Provider value={{ width: overlayWidth, onClose: closeSidebar }}>{sidebar}</SidebarOverlayContext.Provider>
        </Drawer>
      ) : (
        // Hidden by CSS on narrow screens, until the script swaps it for the drawer.
        <div className="app-shell-sidebar">{sidebar}</div>
      )}

      {aside && (
        <aside
          className="app-shell-aside"
          style={{
            borderInlineEnd: `${token.lineWidth}px solid ${token.colorSplit}`,
            '--app-shell-scroll-thumb': token.colorFill,
            '--app-shell-scroll-thumb-hover': token.colorTextQuaternary,
          }}
        >
          {aside}
        </aside>
      )}

      {/* Only the page scrolls; the sidebar and top bar stay put. The scrollbar's room is kept whether
          or not the page is long enough to need it, so the page doesn't jump sideways by its width as
          content arrives (a table's first rows) or goes. */}
      <Layout.Content
        id={mainId}
        tabIndex={-1}
        style={{
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          overflowY: bleed ? 'hidden' : 'auto',
          scrollbarGutter: bleed ? undefined : 'stable',
          outline: 'none',
        }}
      >
        {bleed ? (
          children
        ) : (
          // Centred in the room beside the sidebar (and beside a panel of the page's own, when there is one).
          <Flex vertical style={{ flex: 1, width: '100%', maxWidth, marginInline: 'auto' }}>
            {hasHeader && <PageHeader onBack={onBack} title={title} description={description} actions={actions} />}
            <Flex
              vertical
              gap={token.padding}
              style={{
                flex: 1,
                paddingInline: 'var(--app-shell-gutter)',
                paddingTop: hasHeader ? 0 : 'var(--app-shell-gutter)',
                paddingBottom: token.paddingXL,
              }}
            >
              {children}
            </Flex>
          </Flex>
        )}
      </Layout.Content>
    </Layout>
  );
}

/**
 * The page's Back and title, on the shell's lines (its spacing variables): AppShell's own header, and
 * a list's when a phone shows the list as the page (narrowShows).
 * @param {{ onBack?: () => void, title?: import('react').ReactNode, description?: import('react').ReactNode, actions?: import('react').ReactNode }} props
 */
export function PageHeader({ onBack, title, description, actions }) {
  const { token } = antdTheme.useToken();
  return (
    // On a phone, Back is its arrow at the start of the title's line, as a phone's own nav bar has it
    // (AppShell.css); its word stays its name for screen readers.
    <header className="app-shell-header">
      {onBack && (
        <div className="app-shell-back">
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack}>
            Back
          </Button>
        </div>
      )}
      {title && (
        <Flex className="app-shell-title" align="center" justify="space-between" gap={token.margin}>
          {/* At least a control's height, the title centred in it: the line is as tall with actions as
              without, so a page whose actions come and go (a tab's) doesn't move its title or what's under it. */}
          <Flex vertical justify="center" gap={token.marginXXS} style={{ minWidth: 0, minHeight: token.controlHeight }}>
            {/* The page's h1, sized as Figma's heading 5. */}
            <h1
              style={{
                margin: 0,
                color: token.colorTextHeading,
                fontSize: token.fontSizeHeading5,
                lineHeight: token.lineHeightHeading5,
                fontWeight: token.fontWeightNormal,
              }}
            >
              {title}
            </h1>
            {description && <Typography.Text type="secondary">{description}</Typography.Text>}
          </Flex>
          {actions && (
            // On a phone, its buttons go to their icons (narrowActions.css), leaving the title the line.
            <Flex className="icon-actions-narrow" gap={token.marginXS} style={{ flexShrink: 0 }}>
              {actions}
            </Flex>
          )}
        </Flex>
      )}
    </header>
  );
}
