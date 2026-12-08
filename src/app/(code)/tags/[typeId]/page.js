import { TagTypePage } from './TagTypePage';

// A tag type's page: its tags (players, teams…), searchable and filtered by kind, and its Settings, where
// tag types are managed (?tab=settings opens there, as a new tag type does). The tags live in the browser
// for now, so the page looks the type up there; the server only names the tab.

export const metadata = { title: 'Tags' };

export default async function Page({ params, searchParams }) {
  const { typeId } = await params;
  const { tab } = await searchParams;
  return <TagTypePage typeId={typeId} tab={tab === 'settings' ? 'settings' : 'tags'} />;
}
