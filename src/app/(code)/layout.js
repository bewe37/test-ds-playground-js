// Code, the app being redesigned here: its pages (Datasets, Playlists, the playlist workspace) live in
// this route group, apart from the rest of the repo (the design system and its Storybook). The group
// adds nothing to the URLs; it names every page's tab "<page> · Code".

export const metadata = {
  title: { default: 'Code', template: '%s · Code' },
  description: 'Code: datasets, playlists and video review.',
};

export default function CodeLayout({ children }) {
  return children;
}
