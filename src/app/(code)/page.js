import { redirect } from 'next/navigation';

// No Home page yet (it isn't designed); the app opens on Datasets.
export default function Home() {
  redirect('/datasets');
}
