import { MatchesPage } from '../app/(code)/matches/MatchesPage';

// Code: Matches, in the same shell as Datasets and Playlists. Search by name or team, filter Teams
// from its header and Date to a range from its, or sort by Round; a row opens the match.

const meta = {
  title: 'Code/Matches',
  // Code's screens are put away for now: left out of the sidebar (and still here to bring back).
  tags: ['!dev'],
  component: MatchesPage,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true, navigation: { pathname: '/matches' } } },
};
export default meta;

export const Matches = {
  render: () => (
    <div style={{ height: '100vh' }}>
      <MatchesPage />
    </div>
  ),
};
