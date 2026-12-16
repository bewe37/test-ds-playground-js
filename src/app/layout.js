import { AntdRegistry } from '@ant-design/nextjs-registry';
import { Providers } from './providers';
import { themes } from '../theme';
import './globals.css';

export const metadata = {
  title: 'Code',
  description: 'Code: datasets, playlists and video review.',
};

// The app opens dark; ThemeColor (providers.jsx) keeps theme-color in step when the Theme row switches it.
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: themes.dark.components.Layout.bodyBg,
};

export default function RootLayout({ children }) {
  return (
    // Dark from the first paint, before PrismProvider (providers.jsx) takes over on the client: no white flash.
    <html lang="en" style={{ colorScheme: 'dark', backgroundColor: themes.dark.token.colorBgContainer }}>
      <head>
        {/* Fonts named in tokens/*.json (fontFamily, fontFamilyCode), as Storybook's preview-head.html loads them. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Courier+Prime:ital,wght@0,400;0,700;1,400;1,700&display=swap"
        />
      </head>
      {/* Extensions such as Grammarly write attributes onto <body> before React loads (data-gr-ext-installed),
          which every page, the App Shell frames included, reported as a hydration mismatch. This covers <body>'s
          own attributes only, one level deep: a real mismatch in App Shell or anything below still reports. */}
      <body suppressHydrationWarning>
        {/* Renders antd's styles on the server, so pages don't flash unstyled. */}
        <AntdRegistry>
          <Providers>{children}</Providers>
        </AntdRegistry>
      </body>
    </html>
  );
}
