import { MatchesPage } from '../app/(code)/matches/MatchesPage';

// Code: Matches, in the same shell as Datasets and Playlists. Search by name, team or round, narrow
// to a date range, or filter the Teams and Round columns; a row opens the match.

const meta = {
  title: 'Code/Matches',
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
