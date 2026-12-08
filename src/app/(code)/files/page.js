import { FilesPage } from './FilesPage';

// Files: every export made from a playlist. Opened with ?export=<id> (a copied link, the export toast,
// or a notification), that export opens in place.

export const metadata = {
  title: 'Files',
  description: 'Clips exported from playlists, ready to download.',
};

export default async function Page({ searchParams }) {
  const { export: openId } = await searchParams;
  return <FilesPage openId={typeof openId === 'string' ? openId : undefined} />;
}
