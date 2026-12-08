import { MatchSettings } from './MatchSettings';

// A match's Settings (its More menu, Edit). The matches live in the browser for now, so the page itself
// looks the match up there (and says so if it's gone).

export const metadata = { title: 'Match settings' };

export default async function Page({ params }) {
  const { id } = await params;
  return <MatchSettings id={id} />;
}
