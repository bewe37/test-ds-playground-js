import { useLayoutEffect } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { TooltipLayer } from '../src/components/Tooltip';
import { antdDefaultThemes, floatingConfigs, locale, themes, typography } from '../src/theme';

// Paints the canvas with the active theme's background so dark mode isn't drawn on white.
function Canvas({ mode, children }) {
  const { token } = antdTheme.useToken();
  useLayoutEffect(() => {
    document.documentElement.style.colorScheme = mode;
    // Selected text, turned around from the page's (see selection.css): white with black text on dark.
    document.documentElement.style.setProperty('--app-selection-bg', mode === 'dark' ? '#ffffff' : token.colorText);
    document.documentElement.style.setProperty('--app-selection-color', mode === 'dark' ? '#000000' : '#ffffff');
    document.body.style.backgroundColor = token.colorBgContainer;
    document.body.style.color = token.colorText;
  }, [mode, token.colorBgContainer, token.colorText]);
  return children;
}

const preview = {
  parameters: {
    // The sidebar: Prism's own components first (by what they're for), then the themed Ant Design ones in
    // antd's own categories and order, each group's components A to Z, their stories as each file lists
    // them (Playground, then All variants…). Guides (Storybook's starter page) last. (Code's screens are
    // hidden: '!dev'.)
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'Prism',
          ['Shell', 'Settings', 'Data Display', 'Media'],
          'Ant Design',
          ['General', 'Layout', 'Navigation', 'Data Entry', 'Data Display', 'Feedback', 'Other'],
          '*',
          'Guides',
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
  },
  globalTypes: {
    dsTheme: {
      description: 'Theme',
      toolbar: {
        icon: 'paintbrush',
        dynamicTitle: true,
        items: [
          { value: 'ours', title: 'Our theme' },
          { value: 'antd', title: 'Ant Design default' },
        ],
      },
    },
    mode: {
      description: 'Colour mode',
      toolbar: {
        icon: 'mirror',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
      },
    },
  },
  initialGlobals: { dsTheme: 'ours', mode: 'dark' },
  decorators: [
    (Story, context) => {
      const mode = context.globals.mode === 'dark' ? 'dark' : 'light';
      const ours = context.globals.dsTheme === 'ours';
      return (
        <ConfigProvider
          theme={ours ? themes[mode] : antdDefaultThemes[mode]}
          typography={ours ? typography : undefined}
          locale={ours ? locale : undefined}
          {...(ours ? floatingConfigs[mode] : {})}
        >
          <Canvas mode={mode}>
            <Story />
          </Canvas>
          {/* The page's one tooltip, which every Tooltip uses. */}
          <TooltipLayer />
        </ConfigProvider>
      );
    },
  ],
};

export default preview;
