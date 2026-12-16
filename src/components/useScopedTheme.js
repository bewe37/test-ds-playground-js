import { useContext, useId, useMemo } from 'react';
import { ConfigProvider } from 'antd';

// A short, stable hash of a theme's values (djb2), for a scope name. Functions (algorithm) drop out of
// JSON; the tokens they derive from are in it.
function hash(value) {
  const text = JSON.stringify(value) ?? '';
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/**
 * A nested ConfigProvider's `theme`, given a CSS-variable scope name (`cssVar.key`) of its own that
 * changes with what it renders: the parent's scope name (PrismProvider's, which has the mode in it), this
 * provider's id and a hash of the theme. antd names a nested scope once per ConfigProvider instead, and
 * a server-rendered page's styles stay in the page, so a scope rendered on the server in dark kept dark's
 * component variables after a switch to light (Sidebar's `--ant-color-primary` #eeeeee) wherever light
 * sets nothing. Use one per ConfigProvider that has a `theme` and renders on the server.
 * @template {import('antd').ThemeConfig | undefined} T
 * @param {T} theme
 * @returns {T}
 */
export function useScopedTheme(theme) {
  // From the config context: theme.useToken()'s `cssVar` is antd's token object (antd 6.6.8), not the scope.
  const parent = useContext(ConfigProvider.ConfigContext).theme?.cssVar?.key ?? 'css-var';
  const id = useId().replace(/:/g, '');
  return useMemo(() => {
    if (!theme || theme.cssVar?.key) return theme;
    return { ...theme, cssVar: { ...theme.cssVar, key: `${parent}-${id}-${hash(theme)}` } };
  }, [theme, parent, id]);
}
