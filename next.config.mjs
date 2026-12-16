// Docs pages that were renamed when the components were made generic, and the product-only pages
// that were taken out of the docs. Old links and open tabs land on the page that replaced them.
const RENAMED_DOCS = {
  tip: 'tooltip',
  'action-menu': 'overflow-menu',
  'infinite-table': 'data-table',
  'structure-tree': 'tree',
  'status-tag': 'tag',
  'settings-card': 'section-card',
  'settings-field': 'input-field',
  'video-card': 'media-card',
  'playlist-card': 'collection-card',
  // Transport is part of Player Controls' page.
  transport: 'player-controls',
};
const REMOVED_DOCS = [
  'annotation-card',
  'playlist-panel',
  'truncated-text',
  'keyboard-shortcut',
  'shortcut-label',
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // No cacheComponents (or partialPrefetching, which needs it): antd's style registry seeds its
  // cache with Math.random() while rendering, which Cache Components refuses to prerender. The
  // fix it suggests, <Suspense> around the registry, would make every page fully dynamic.
  experimental: {
    // Set by the security upgrade from 16.4.3 to 16.5.1 (next upgrade --agent=security).
    agentUpgrade: 'security',
  },

  // Temporary (307) rather than permanent, so browsers don't cache them while the docs settle.
  async redirects() {
    return [
      // On Vercel (which sets VERCEL=1 at build time) the site is the docs, so its root opens them.
      // Locally / stays the Code app; the app's other pages work in both.
      ...(process.env.VERCEL ? [{ source: '/', destination: '/docs', permanent: false }] : []),
      ...Object.entries(RENAMED_DOCS).map(([from, to]) => ({
        source: `/docs/${from}`,
        destination: `/docs/${to}`,
        permanent: false,
      })),
      ...REMOVED_DOCS.map((slug) => ({ source: `/docs/${slug}`, destination: '/docs', permanent: false })),
    ];
  },
};

export default nextConfig;
