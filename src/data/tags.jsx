// The Tags page's sample tag types: what each is called, one and many, and how many tags of it there
// are. The same page shell and table as Datasets, Playlists and Matches.

const rows = [
  ['Camera Angle', 'Camera Angles', 6],
  ['Player', 'Players', 342],
  ['Referee', 'Referees', 18],
  ['Team', 'Teams', 24],
  ['Tournament', 'Tournaments', 5],
  ['Venue', 'Venues', 31],
  ['Coach', 'Coaches', 47],
  ['Competition', 'Competitions', 9],
  ['Season', 'Seasons', 4],
  ['Set Piece', 'Set Pieces', 12],
  ['Phase', 'Phases', 8],
  ['Field Zone', 'Field Zones', 16],
  ['Outcome', 'Outcomes', 7],
  ['Infringement', 'Infringements', 23],
  ['Weather', 'Weather', 6],
];

/** @typedef {{ id: string, name: string, plural: string, tags: number }} TagType */

/** @type {TagType[]} By name. */
export const tagTypes = rows.map(([name, plural, tags], i) => ({ id: `t${i + 1}`, name, plural, tags })).sort((a, b) => a.name.localeCompare(b.name));

/** Tag types whose name (one or many) contains the query. */
export function searchTagTypes(all, query) {
  const q = query.trim().toLowerCase();
  if (!q) return all;
  return all.filter((t) => t.name.toLowerCase().includes(q) || t.plural.toLowerCase().includes(q));
}

/** Stands in for the server: a batch of matching tag types from offset, after a short wait. */
export function fetchTagTypes(all, query, offset, limit = 12) {
  const found = searchTagTypes(all, query);
  return new Promise((resolve) => setTimeout(() => resolve({ rows: found.slice(offset, offset + limit), total: found.length }), 400));
}
