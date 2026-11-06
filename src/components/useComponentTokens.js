import { useContext } from 'react';
import { ConfigProvider } from 'antd';

// Our Figma exports add tokens antd doesn't know (footerTextColor, darkColorSplit, ...) and whole
// components antd doesn't have (Playlist), so read component tokens straight from the theme config.
export function useComponentTokens(name) {
  const { theme } = useContext(ConfigProvider.ConfigContext);
  return theme?.components?.[name] ?? {};
}
