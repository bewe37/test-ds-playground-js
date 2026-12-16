'use client';

import { useId, useLayoutEffect, useMemo } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { TooltipLayer } from '../Tooltip';
import { floatingConfigs, locale as prismLocale, themes, typography as prismTypography } from '../../theme';

// Paints the document in the theme's colours: antd styles its components, not <html> and <body>, so
// without this dark mode is drawn on white.
function Canvas({ mode, children }) {
  const { token } = antdTheme.useToken();
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.colorScheme = mode;
    // Selected text, for selection.css: the page's colours turned around (white with black text on dark).
    root.style.setProperty('--app-selection-bg', mode === 'dark' ? '#ffffff' : token.colorText);
    root.style.setProperty('--app-selection-color', mode === 'dark' ? '#000000' : '#ffffff');
    document.body.style.backgroundColor = token.colorBgContainer;
    document.body.style.color = token.colorText;
    // The root too: an app that opens dark paints <html> dark for the first paint, so light repaints it.
    root.style.backgroundColor = token.colorBgContainer;
  }, [mode, token.colorBgContainer, token.colorText]);
  return children;
}

// Two semantic configs (a tooltip's, a dropdown's...) as one: the app's own keys over Prism's, with
// their classNames joined and their styles merged slot by slot, so passing `tooltip={{ styles: { root } }}`
// keeps Prism's outlined container. A function form (antd's semantic functions) replaces Prism's.
function mergeSemantic(prism, own) {
  if (!own) return prism;
  const merged = { ...prism, ...own };
  for (const field of ['classNames', 'styles']) {
    const a = prism[field];
    const b = own[field];
    if (!a || !b || typeof a === 'function' || typeof b === 'function') continue;
    const slots = { ...a, ...b };
    for (const slot of Object.keys(b)) {
      if (!(slot in a)) continue;
      slots[slot] = field === 'classNames' ? [a[slot], b[slot]].filter(Boolean).join(' ') : { ...a[slot], ...b[slot] };
    }
    merged[field] = slots;
  }
  return merged;
}

/**
 * Prism's theme for an app: antd's ConfigProvider with Prism's theme for the mode, its typography,
 * locale and floating-surface configs (the outlines on tooltips, popovers, popconfirms and dropdowns),
 * plus the page behind it painted in the theme's colours (`<html>` and `<body>`, colour scheme, selected
 * text) and the one `TooltipLayer` every Prism `Tooltip` draws in. Put it once, round the whole app.
 *
 * Each mode gets its own CSS-variable scope (`cssVar.key`, `prism-light-…` or `prism-dark-…`). antd
 * names that scope once per ConfigProvider, not per theme, and a server-rendered page's styles stay in
 * the page: with one name for both, the first mode's component-level variables (dark's Button
 * `colorPrimary` and `colorWhite`, Badge's `colorPrimary`) outlive a switch to the other mode wherever
 * the new theme doesn't set them, and light's primary buttons drew white on #eeeeee.
 *
 * It doesn't render antd's style registry. In Next.js, wrap it in `AntdRegistry`
 * (`@ant-design/nextjs-registry`) in the root layout, so antd's styles are written into the server's
 * HTML; with Vite or another client-only bundler there's nothing to add. It's a client component: from
 * a server component (a Next.js layout) pass only serialisable props, and put any function props
 * (`getPopupContainer`, `renderEmpty`) in a client component of your own that renders it.
 *
 * Any other ConfigProvider prop passes through. `theme` is merged into Prism's (its `token`, each of its
 * `components` and its `cssVar` key by key, the rest replacing Prism's), `typography` likewise (its
 * `style` merged), and `tooltip`, `popover`, `popconfirm` and `dropdown` slot by slot (see
 * mergeSemantic). `locale` replaces Prism's whole: Prism's is antd's English with sentence-case buttons.
 *
 * @example
 * // app/layout.js
 * <AntdRegistry>
 *   <PrismProvider mode="light">{children}</PrismProvider>
 * </AntdRegistry>
 *
 * @param {Omit<import('antd').ConfigProviderProps, 'theme'> & {
 *   mode?: 'light' | 'dark',
 *   theme?: import('antd').ThemeConfig,
 *   children?: import('react').ReactNode,
 * }} props `mode` picks Prism's light or dark theme (light by default); to switch, keep it in state.
 */
export function PrismProvider({ mode = 'light', theme, typography, locale = prismLocale, children, ...rest }) {
  // Unique to this provider, as antd's own key is, so two PrismProviders with different overrides never
  // share a scope; the mode in front of it gives each mode its own.
  const id = useId().replace(/:/g, '');
  const prism = themes[mode] ?? themes.light;
  const mergedTheme = useMemo(() => {
    const components = { ...prism.components };
    for (const [name, tokens] of Object.entries(theme?.components ?? {})) {
      components[name] = { ...components[name], ...tokens };
    }
    return {
      ...prism,
      ...theme,
      token: { ...prism.token, ...theme?.token },
      components,
      cssVar: { key: `prism-${mode}-${id}`, ...theme?.cssVar },
    };
  }, [prism, theme, mode, id]);
  const mergedTypography = useMemo(
    () => ({ ...prismTypography, ...typography, style: { ...prismTypography.style, ...typography?.style } }),
    [typography],
  );
  const floating = floatingConfigs[mode] ?? floatingConfigs.light;
  const { tooltip, popover, popconfirm, dropdown, ...others } = rest;
  return (
    <ConfigProvider
      {...others}
      theme={mergedTheme}
      typography={mergedTypography}
      locale={locale}
      tooltip={mergeSemantic(floating.tooltip, tooltip)}
      popover={mergeSemantic(floating.popover, popover)}
      popconfirm={mergeSemantic(floating.popconfirm, popconfirm)}
      dropdown={mergeSemantic(floating.dropdown, dropdown)}
    >
      <Canvas mode={mode}>{children}</Canvas>
      {/* The page's one tooltip: Prism's Tooltip shows nothing without it. */}
      <TooltipLayer />
    </ConfigProvider>
  );
}
