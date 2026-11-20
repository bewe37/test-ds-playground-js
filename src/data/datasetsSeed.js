// The sample datasets the app starts with (Figma's six, then more to scroll through), each with Figma's
// sample configuration (Dataset Settings, 166:19490). No React here, so the server can read it too.

const rows = [
  ['ATP Tour 2026', 'ATP match analysis and player tracking', 'Tennis', '2026-09-17'],
  ['Raptors Analysis', 'First-team performance and game analysis', 'Basketball', '2026-09-15'],
  ['Premier league', 'League-wide match and player analysis', 'Soccer', '2026-09-13'],
  ['NHL Tracking', 'Broadcast and player event tracking', 'Hockey', '2026-09-08'],
  ['Six Nations', 'Match analysis across the tournament', 'Rugby', '2026-09-06'],
  ['F1 2026', 'Internal race weekend testing dataset', 'Motorsport', '2026-09-05'],
  ['Challenger series', 'Second-tier events, serve and return only', 'Tennis', '2026-09-02'],
  ['WNBA Playoffs', 'Possession-level coding for the post-season', 'Basketball', '2026-08-29'],
  ['Champions League', 'Set pieces and pressing triggers', 'Soccer', '2026-08-27'],
  ['U20 Championship', 'Academy scouting across the tournament', 'Rugby', '2026-08-24'],
  ['Stanley Cup Final', 'Line changes and zone entries', 'Hockey', '2026-08-21'],
  ['Wimbledon 2026', 'Point-by-point coding on grass', 'Tennis', '2026-08-18'],
  ['Pre-season friendlies', 'Trialling the new tag structure', 'Soccer', '2026-08-14'],
  ['Rugby Championship', 'Southern hemisphere test matches', 'Rugby', '2026-08-11'],
  ['Summer League', 'Rookie and two-way player tracking', 'Basketball', '2026-08-07'],
  ['Formula E', 'Energy management and overtakes', 'Motorsport', '2026-08-03'],
  ['Women’s Euros', 'Team shape in and out of possession', 'Soccer', '2026-07-30'],
  ['World Juniors', 'Prospect shifts and special teams', 'Hockey', '2026-07-26'],
  ['Davis Cup', 'Doubles and tie-level analysis', 'Tennis', '2026-07-22'],
  ['Sevens Series', 'Restarts and breakdown speed', 'Rugby', '2026-07-18'],
  ['EuroLeague', 'Pick-and-roll coverage library', 'Basketball', '2026-07-14'],
  ['MotoGP', 'Corner entry and tyre wear notes', 'Motorsport', '2026-07-10'],
  ['Copa América', 'Opponent reports for the knockout rounds', 'Soccer', '2026-07-06'],
  ['Hall of Fame Open', 'Grass-court warm-up events', 'Tennis', '2026-07-02'],
  ['Premiership Rugby', 'Weekly club match coding', 'Rugby', '2026-06-28'],
  ['AHL Season', 'Affiliate development tracking', 'Hockey', '2026-06-24'],
  ['Le Mans', 'Stint lengths and pit windows', 'Motorsport', '2026-06-20'],
  ['NBA Draft Combine', 'Measurements and drill results', 'Basketball', '2026-06-16'],
  ['Club friendlies archive', 'Older matches kept for reference', 'Soccer', '2026-06-12'],
  ['Laver Cup', 'Team event, Europe and World', 'Tennis', '2026-06-08'],
];

/**
 * @typedef {{ id: string, name: string, description: string }} TagType
 * @typedef {{ mode: 'exact' | 'range', min: number, max: number }} Count
 * @typedef {{ id: string, tagTypeId: string, parentId: string | null, count: Count }} StructureNode A tag type in a
 *   session: parentId null sits under the session itself.
 * @typedef {{ streamTargeting?: string, codingType?: string, location?: string }} AdvancedSettings
 * @typedef {{
 *   id: string, name: string, description: string, type: string, updated: string,
 *   tagTypes: TagType[], structure: StructureNode[], streamTagTypes: string[], advanced: AdvancedSettings,
 * }} Dataset
 */

export const slug = (text) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// Figma's sample configuration (Dataset Settings, 166:19490), given to every dataset to start with.
const sampleConfig = () => ({
  tagTypes: [
    { id: 'team', name: 'Team', description: 'A team participating in a game' },
    { id: 'player', name: 'Player', description: 'A player belonging to a team' },
    { id: 'competition', name: 'Competition', description: 'The competition or league' },
    { id: 'venue', name: 'Venue', description: 'Where the game takes place' },
    { id: 'camera-angle', name: 'Camera Angle', description: 'The view used for a stream' },
    { id: 'coach', name: 'Coach', description: 'A member of the coaching staff' },
  ],
  structure: [
    { id: 's-team', tagTypeId: 'team', parentId: null, count: { mode: 'exact', min: 2, max: 2 } },
    { id: 's-player', tagTypeId: 'player', parentId: 's-team', count: { mode: 'range', min: 0, max: 15 } },
    { id: 's-competition', tagTypeId: 'competition', parentId: null, count: { mode: 'exact', min: 1, max: 1 } },
    { id: 's-coach', tagTypeId: 'coach', parentId: 's-competition', count: { mode: 'exact', min: 2, max: 2 } },
  ],
  streamTagTypes: ['camera-angle'],
  advanced: {},
});

export const seed = rows.map(([name, description, type, updated]) => ({ id: slug(name), name, description, type, updated, ...sampleConfig() }));

/** The sample dataset with this id, for the server (a page's metadata). */
export const seedDataset = (id) => seed.find((d) => d.id === id);
