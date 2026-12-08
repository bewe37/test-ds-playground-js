import { CodingPage } from './CodingPage';

// The coding page: where a match is coded, with the template's coding pad beside the video. The
// matches and templates live in the browser for now, so the page looks the match up there.

export const metadata = { title: 'Coding' };

export default async function Page({ params }) {
  const { matchId } = await params;
  return <CodingPage matchId={matchId} />;
}
