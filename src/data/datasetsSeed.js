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
 * A dataset as the new-dataset flow builds it (src/app/(code)/datasets/new/wizardData.js has the parts'
 * shapes: TagType, MatchTag, StreamTag, Field), saved as is, so its Settings edit it with the same
 * editors the flow uses.
 * @typedef {{ streamTargeting?: string, codingType?: string, location?: string, integration?: string }} AdvancedSettings
 * @typedef {{
 *   id: string, name: string, description: string, type: string, updated: string,
 *   sessionName: string, field: string | null,
 *   tagTypes: import('../app/(code)/datasets/new/wizardData').TagType[],
 *   matchTags: import('../app/(code)/datasets/new/wizardData').MatchTag[],
 *   streamTags: import('../app/(code)/datasets/new/wizardData').StreamTag[],
 *   fields: import('../app/(code)/datasets/new/wizardData').Field[],
 *   advanced: AdvancedSettings,
 * }} Dataset
 */

export const slug = (text) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// What each sport calls a session, and the field its Location coding draws on (none for motorsport).
const sessionNames = { Basketball: 'Game', Hockey: 'Game', Motorsport: 'Race' };
const fieldLayouts = { Tennis: 'tennis', Basketball: 'basketball', Soccer: 'soccer', Hockey: 'hockey', Rugby: 'rugby' };

const detail = (id, name, type, { perMatch = false, inTable = false } = {}) => ({ id, name, type, perMatch, inTable });
const tagType = (id, name, plural, details) => ({ id, name, plural, filteredBy: null, details });
// On the session itself: a column and a filter on the Sessions list, and shareable; under another tag,
// it goes with that one.
const matchTag = (id, tagTypeId, parentId, rule, slots) => {
  const top = parentId === null;
  return {
    id,
    tagTypeId,
    parentId,
    rule,
    slots: slots.map((name, i) => ({ id: `${id}-slot-${i}`, name, preset: null })),
    column: top,
    filter: top,
    afterParent: false,
    sharing: top,
  };
};

// Figma's sample configuration (Dataset Settings, 166:19490), in the flow's shape, for every dataset to
// start with.
const sampleConfig = (type) => ({
  sessionName: sessionNames[type] ?? 'Match',
  field: fieldLayouts[type] ?? null,
  tagTypes: [
    tagType('team', 'Team', 'Teams', [detail('team-name', 'Name', 'text', { inTable: true }), detail('team-short', 'Short name', 'text', { inTable: true })]),
    tagType('player', 'Player', 'Players', [
      detail('player-first', 'First name', 'text', { inTable: true }),
      detail('player-last', 'Last name', 'text', { inTable: true }),
      detail('player-position', 'Position', 'list', { inTable: true }),
      detail('player-number', 'Shirt number', 'whole', { perMatch: true, inTable: true }),
    ]),
    tagType('competition', 'Competition', 'Competitions', [
      detail('competition-name', 'Name', 'text', { inTable: true }),
      detail('competition-country', 'Country', 'text'),
    ]),
    tagType('venue', 'Venue', 'Venues', [detail('venue-name', 'Name', 'text', { inTable: true }), detail('venue-city', 'City', 'text')]),
    tagType('camera-angle', 'Camera angle', 'Camera angles', [detail('camera-name', 'Name', 'text', { inTable: true })]),
    tagType('coach', 'Coach', 'Coaches', [detail('coach-name', 'Name', 'text', { inTable: true }), detail('coach-role', 'Role', 'list')]),
  ],
  matchTags: [
    matchTag('m-competition', 'competition', null, { mode: 'exactly', min: 1, max: 1 }, ['Competition']),
    matchTag('m-venue', 'venue', null, { mode: 'exactly', min: 1, max: 1 }, ['Venue']),
    matchTag('m-team', 'team', null, { mode: 'exactly', min: 2, max: 2 }, ['Home team', 'Away team']),
    matchTag('m-player', 'player', 'm-team', { mode: 'upTo', min: 0, max: 15 }, []),
    matchTag('m-coach', 'coach', 'm-team', { mode: 'exactly', min: 1, max: 1 }, ['Head coach']),
  ],
  streamTags: [{ id: 's-camera', tagTypeId: 'camera-angle', values: ['Wide', 'Tight'] }],
  fields: [
    { id: 'f-weather', name: 'Weather', type: 'list', options: ['Dry', 'Wet'], required: false },
    { id: 'f-attendance', name: 'Attendance', type: 'whole', options: [], required: false },
  ],
  advanced: {},
});

export const seed = rows.map(([name, description, type, updated]) => ({ id: slug(name), name, description, type, updated, ...sampleConfig(type) }));

/** The sample dataset with this id, for the server (a page's metadata). */
export const seedDataset = (id) => seed.find((d) => d.id === id);
