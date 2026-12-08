import { CodeSetEditor } from './CodeSetEditor';

// A code set's page: its codes, and the one picked being edited. The code sets live in the browser for
// now, so the page looks the set up there (and says so if it's gone); the server only names the tab.

export const metadata = { title: 'Code set' };

export default async function Page({ params }) {
  const { id } = await params;
  return <CodeSetEditor id={id} />;
}
