import { TagsPage } from '../app/(code)/tags/TagsPage';

// Code: Tags, the tag types, in the same shell as Datasets, Playlists and Matches. Search them, or
// rename or delete one from its row's More menu.

const meta = {
  title: 'Code/Tags',
  // Code's screens are put away for now: left out of the sidebar (and still here to bring back).
  tags: ['!dev'],
  component: TagsPage,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true, navigation: { pathname: '/tags' } } },
};
export default meta;

export const Tags = {
  render: () => (
    <div style={{ height: '100vh' }}>
      <TagsPage />
    </div>
  ),
};
