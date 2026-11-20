'use client';

import { useContext, useId, useState } from 'react';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button, ConfigProvider, Drawer, Flex, Layout, Typography, theme as antdTheme } from 'antd';
import { Tip } from '../Tip';
import { typography } from '../../theme';
import { SidebarOverlayContext, sidebarTopLine } from '../Sidebar';
import toggleIcon from '../Sidebar/assets/sidebar-toggle-light.svg';
import { useMediaQuery, useViewportWidth } from '../useMediaQuery';
import './AppShell.css';

// Code-V1 "Application Shell" (Figma 131:60197): the sidebar beside the page, which sits on the
// Layout body colour. The page (header and content) grows to maxWidth, then stays centred.
// Below the md breakpoint the sidebar leaves the layout: a top bar keeps its toggle in reach, and
// the toggle opens it over the page, leaving a rail's width of the page showing to tap back to.

// Widest the sidebar gets over the page, however wide the screen.
const overlayMaxWidth = 400;

/**
 * @typedef {object} AppShellProps
 * @property {import('react').ReactNode} sidebar Usually a Sidebar; it keeps its own width, the page takes the rest.
 * @property {import('react').ReactNode} [title]
 * @property {import('react').ReactNode} [description]
 * @property {() => void} [onBack] Shows a Back button above the title.
 * @property {number} [maxWidth] Widest the page gets, header included.
 * @property {boolean} [bleed] A workspace (a player, an editor) rather than a document: the page fills everything beside
 *   the sidebar, edge to edge, with no header, padding or max width, and handles its own scrolling.
 * @property {import('react').ReactNode} [children]
 */

/** @param {AppShellProps} props */
export function AppShell({ sidebar, title, description, onBack, maxWidth = 1650, bleed = false, children }) {
  const { token } = antdTheme.useToken();
  const { theme } = useContext(ConfigProvider.ConfigContext);
  const narrow = useMediaQuery(`(max-width: ${token.screenSMMax}px)`);
  const viewportWidth = useViewportWidth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mainId = useId();
  const sidebarId = useId();

  const hasHeader = Boolean(onBack || title);
  // The header's first row centres on the sidebar's logo row (26px down), so the logo and the page's
  // Back button or title read as one line across the top. Narrow, under the top bar, it keeps close.
  // Narrow screens get the tighter side padding; the top bar's toggle icon lines up with it.
  const gutter = narrow ? token.padding : token.paddingMD;
  const topLine = sidebarTopLine(token);
  const backTop = narrow ? gutter : topLine - token.controlHeight / 2;
  const titleTop = narrow ? token.paddingXS : onBack ? gutter : topLine - (token.fontSizeHeading5 * token.lineHeightHeading5) / 2;
  const collapsedWidth = Number(theme?.components?.Menu?.collapsedWidth ?? 56);
  const overlayWidth = Math.min(viewportWidth - collapsedWidth, overlayMaxWidth);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <Layout hasSider={!narrow} className="app-shell" style={{ height: '100%', letterSpacing: typography.style.letterSpacing }}>
      <a
        className="app-shell-skip"
        href={`#${mainId}`}
        style={{ background: token.colorBgElevated, color: token.colorText, outlineColor: token.colorPrimaryBorder }}
      >
        Skip to content
      </a>

      {narrow ? (
        <>
          <header style={{ flexShrink: 0, padding: `${token.paddingXS}px ${gutter - token.paddingXS}px` }}>
            <Tip title="Open sidebar" placement="bottom">
              <Button
                type="text"
                aria-label="Open sidebar"
                aria-expanded={sidebarOpen}
                aria-controls={sidebarId}
                icon={<span className="app-shell-toggle-icon" style={{ '--app-shell-icon': `url("${toggleIcon.src}")` }} />}
                onClick={() => setSidebarOpen(true)}
              />
            </Tip>
          </header>
          <Drawer
            id={sidebarId}
            aria-label="Sidebar"
            placement="left"
            open={sidebarOpen}
            onClose={closeSidebar}
            closable={false}
            size={overlayWidth}
            styles={{ body: { padding: 0 }, section: { overflow: 'hidden' } }}
          >
            <SidebarOverlayContext.Provider value={{ width: overlayWidth, onClose: closeSidebar }}>{sidebar}</SidebarOverlayContext.Provider>
          </Drawer>
        </>
      ) : (
        sidebar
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
          <Flex vertical style={{ flex: 1, width: '100%', maxWidth, marginInline: 'auto' }}>
            {hasHeader && (
              <header>
                {onBack && (
                  <div style={{ paddingTop: backTop, paddingInline: token.marginXXS }}>
                    <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack}>
                      Back
                    </Button>
                  </div>
                )}
                {title && (
                  <Flex vertical gap={token.marginXXS} style={{ padding: gutter, paddingTop: titleTop }}>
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
                )}
              </header>
            )}
            <Flex
              vertical
              gap={token.padding}
              style={{
                flex: 1,
                paddingInline: gutter,
                paddingTop: hasHeader ? 0 : gutter,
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
