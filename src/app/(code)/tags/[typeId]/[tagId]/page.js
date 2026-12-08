import { TagPage } from './TagPage';

// A tag's page: its properties, and deleting it. The tags live in the browser for now, so the page
// looks the tag up there; the server only names the tab.

export const metadata = { title: 'Tag' };

export default async function Page({ params }) {
  const { typeId, tagId } = await params;
  return <TagPage typeId={typeId} tagId={tagId} />;
}
