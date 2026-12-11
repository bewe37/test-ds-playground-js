import { HomePage } from './HomePage';

export const metadata = {
  title: 'Home',
  description: 'The match to pick up again, and the recent matches and playlists.',
};

// While they're being settled on, ?layout=focus, split or spotlight shows that layout (HomeLayout), and
// ?card=compact, stats or banner that In progress (HomeCardStyle).
const layouts = ['focus', 'split', 'spotlight'];
const cardStyles = ['compact', 'stats', 'banner'];

export default async function Page({ searchParams }) {
  const { layout, card } = await searchParams;
  return <HomePage layout={layouts.includes(layout) ? layout : undefined} card={cardStyles.includes(card) ? card : undefined} />;
}
