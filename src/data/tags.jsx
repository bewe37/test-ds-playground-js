'use client';

import { useSyncExternalStore } from 'react';

// The Tags pages' data: the tag types (what coders tag: players, teams, venues…), each with the details
// kept about its tags, and the tags themselves, each with what it's set to and how often it's been coded
// (on how many matches, in how many clips). It lives here for now, in the browser, seeded on every load; a
// real backend would replace these functions one for one.

/**
 * @typedef {'text' | 'list' | 'tag' | 'date' | 'whole' | 'yesno'} DetailType
 * @typedef {{ id: string, name: string, type: DetailType, options?: string[], tagType?: string, inTable?: boolean, perMatch?: boolean }} Detail
 *   What's kept about each tag: `options` for a list, `tagType` for a tag (a player's team); `inTable` makes it a
 *   column on the tag type's page; `perMatch` is set on each match instead (a shirt number), so not on the tag's page.
 * @typedef {{ id: string, name: string, plural: string, details: Detail[] }} TagType Its first detail is its name.
 * @typedef {{ id: string, typeId: string, values: Record<string, string | number | boolean | null>, matches: number, clips: number, updated: string }} Tag
 *   `matches` and `clips`: how many matches it's been coded on, and in how many clips.
 */

const name = { id: 'name', name: 'Name', type: 'text' };
const list = (id, label, options, inTable = true) => ({ id, name: label, type: 'list', options, inTable });

/** @type {TagType[]} */
const types = [
  { id: 'camera-angle', name: 'Camera Angle', plural: 'Camera Angles', details: [name] },
  {
    id: 'coach',
    name: 'Coach',
    plural: 'Coaches',
    details: [
      name,
      list('role', 'Role', ['Head coach', 'Assistant coach', 'Analyst', 'Fitness coach']),
      { id: 'team', name: 'Team', type: 'tag', tagType: 'team', inTable: true },
    ],
  },
  { id: 'competition', name: 'Competition', plural: 'Competitions', details: [name, { id: 'country', name: 'Country', type: 'text', inTable: true }] },
  { id: 'field-zone', name: 'Field Zone', plural: 'Field Zones', details: [name, list('third', 'Third', ['Defensive', 'Middle', 'Attacking'])] },
  { id: 'infringement', name: 'Infringement', plural: 'Infringements', details: [name, list('severity', 'Severity', ['Minor', 'Major'])] },
  { id: 'outcome', name: 'Outcome', plural: 'Outcomes', details: [name, { id: 'positive', name: 'Positive', type: 'yesno', inTable: true }] },
  { id: 'phase', name: 'Phase', plural: 'Phases', details: [name] },
  {
    id: 'player',
    name: 'Player',
    plural: 'Players',
    details: [
      name,
      list('position', 'Position', ['Goalkeeper', 'Defender', 'Midfielder', 'Forward']),
      { id: 'team', name: 'Team', type: 'tag', tagType: 'team', inTable: true },
      { id: 'born', name: 'Date of birth', type: 'date' },
      { id: 'height', name: 'Height (cm)', type: 'whole' },
      { id: 'shirt', name: 'Shirt number', type: 'whole', perMatch: true },
    ],
  },
  {
    id: 'referee',
    name: 'Referee',
    plural: 'Referees',
    details: [name, list('grade', 'Grade', ['International', 'National', 'Regional']), { id: 'country', name: 'Country', type: 'text' }],
  },
  { id: 'season', name: 'Season', plural: 'Seasons', details: [name, { id: 'start', name: 'Start date', type: 'date', inTable: true }] },
  { id: 'set-piece', name: 'Set Piece', plural: 'Set Pieces', details: [name, list('category', 'Category', ['Attacking', 'Defensive'])] },
  {
    id: 'team',
    name: 'Team',
    plural: 'Teams',
    details: [name, { id: 'short', name: 'Short name', type: 'text', inTable: true }, { id: 'country', name: 'Country', type: 'text', inTable: true }],
  },
  { id: 'tournament', name: 'Tournament', plural: 'Tournaments', details: [name, { id: 'year', name: 'Year', type: 'whole', inTable: true }] },
  {
    id: 'venue',
    name: 'Venue',
    plural: 'Venues',
    details: [name, { id: 'city', name: 'City', type: 'text', inTable: true }, { id: 'capacity', name: 'Capacity', type: 'whole', inTable: true }],
  },
  { id: 'weather', name: 'Weather', plural: 'Weather', details: [name] },
];

// How many of each to start with, and where their names come from.
const counts = {
  'camera-angle': 6,
  coach: 47,
  competition: 9,
  'field-zone': 16,
  infringement: 23,
  outcome: 7,
  phase: 8,
  player: 342,
  referee: 18,
  season: 4,
  'set-piece': 12,
  team: 24,
  tournament: 5,
  venue: 31,
  weather: 6,
};
const firsts = [
  'Marcus',
  'Tomas',
  'Ilya',
  'Sam',
  'Jonah',
  'Rui',
  'Ben',
  'Kai',
  'Daniel',
  'Leo',
  'Ollie',
  'Felix',
  'Aaron',
  'Nico',
  'Theo',
  'Luca',
  'Mateo',
  'Jude',
  'Elias',
  'Owen',
  'Hugo',
  'Isaac',
  'Remy',
  'Callum',
];
const lasts = [
  'Hale',
  'Reyes',
  'Novak',
  'Okafor',
  'Weller',
  'Castillo',
  'Ashworth',
  'Lindqvist',
  'Ito',
  'Marchetti',
  'Grant',
  'Brandt',
  'Duarte',
  'Mensah',
  'Kowalski',
  'Byrne',
  'Sato',
  'Varga',
  'Holm',
  'Pereira',
  'Quinn',
  'Adeyemi',
  'Laurent',
  'Fischer',
  'Moreau',
];
const teams = [
  ['Northbridge FC', 'NOR', 'England'],
  ['Harbour City', 'HAR', 'England'],
  ['Eastfield United', 'EAS', 'England'],
  ['Westmoor Athletic', 'WES', 'England'],
  ['Redhill Rovers', 'RED', 'England'],
  ['Southport Town', 'SOU', 'England'],
  ['Kingsway Albion', 'KIN', 'Scotland'],
  ['Glenford Thistle', 'GLE', 'Scotland'],
  ['Ashby Rangers', 'ASH', 'Wales'],
  ['Porthaven', 'POR', 'Wales'],
  ['Lakeside Wanderers', 'LAK', 'Ireland'],
  ['Corran Celtic', 'COR', 'Ireland'],
  ['Valmont SC', 'VAL', 'France'],
  ['Rivière FC', 'RIV', 'France'],
  ['Hafen 09', 'HAF', 'Germany'],
  ['Bergtal SV', 'BER', 'Germany'],
  ['Costa Norte', 'CNO', 'Spain'],
  ['Atlético Sierra', 'ASI', 'Spain'],
  ['Porto Alto', 'PAL', 'Portugal'],
  ['Lagoa FC', 'LAG', 'Portugal'],
  ['Aurora Torino', 'AUT', 'Italy'],
  ['Vela Napoli', 'VNA', 'Italy'],
  ['Noord Utrecht', 'NUT', 'Netherlands'],
  ['Duin Haarlem', 'DHA', 'Netherlands'],
];
const cities = [
  'Leeds',
  'Bristol',
  'Norwich',
  'Cardiff',
  'Glasgow',
  'Dublin',
  'Lyon',
  'Hamburg',
  'Valencia',
  'Porto',
  'Turin',
  'Utrecht',
  'Bath',
  'Derby',
  'Exeter',
  'York',
];
const named = {
  'camera-angle': ['Wide', 'Tight', 'Tactical', 'Behind the goal', 'Drone', 'Bench'],
  competition: [
    'Premier Division',
    'Championship',
    'National Cup',
    'League Cup',
    'Continental Cup',
    'Super Cup',
    'Reserve League',
    'Youth League',
    'Women’s League',
  ],
  'field-zone': [],
  infringement: [],
  outcome: ['Goal', 'Shot on target', 'Shot off target', 'Blocked', 'Saved', 'Turnover', 'Foul won'],
  phase: ['Build-up', 'Progression', 'Final third', 'Transition to attack', 'Transition to defence', 'Press', 'Mid block', 'Low block'],
  season: ['2023/24', '2024/25', '2025/26', '2026/27'],
  'set-piece': [
    'Corner',
    'Free kick',
    'Throw-in',
    'Penalty',
    'Goal kick',
    'Kick-off',
    'Indirect free kick',
    'Long throw',
    'Short corner',
    'Drop ball',
    'Wall pass',
    'Quick restart',
  ],
  tournament: ['Summer Cup', 'Winter Classic', 'Champions Trophy', 'Youth Festival', 'Invitational'],
  weather: ['Dry', 'Wet', 'Windy', 'Snow', 'Hot', 'Floodlit'],
};

// Deterministic "random" numbers, so the sample is the same on every load.
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const pick = (seed, arr) => arr[hash(seed) % arr.length];
const day = (seed, from, span) => new Date(Date.UTC(from, 0, 1) + (hash(seed) % span) * 86400000).toISOString().slice(0, 10);

function sampleValues(type, i) {
  const s = `${type.id}-${i}`;
  switch (type.id) {
    case 'player':
      return {
        name: `${firsts[i % firsts.length]} ${lasts[(i * 7 + Math.floor(i / firsts.length)) % lasts.length]}`,
        position: pick(`${s}p`, type.details[1].options),
        team: `team-${(i % teams.length) + 1}`,
        born: day(s, 1992, 4400),
        height: 168 + (hash(`${s}h`) % 30),
      };
    case 'coach':
      return { name: `${pick(`${s}f`, firsts)} ${pick(`${s}l`, lasts)}`, role: pick(`${s}r`, type.details[1].options), team: `team-${(i % teams.length) + 1}` };
    case 'referee':
      return { name: `${pick(`${s}f`, firsts)} ${pick(`${s}l`, lasts)}`, grade: pick(`${s}g`, type.details[1].options), country: pick(`${s}c`, teams)[2] };
    case 'team':
      return { name: teams[i][0], short: teams[i][1], country: teams[i][2] };
    case 'venue':
      return {
        name: `${cities[i % cities.length]} ${['Stadium', 'Park', 'Arena'][Math.floor(i / cities.length) % 3]}`,
        city: cities[i % cities.length],
        capacity: 8000 + (hash(s) % 52) * 1000,
      };
    case 'competition':
      return { name: named.competition[i], country: pick(s, teams)[2] };
    case 'field-zone':
      return { name: `Zone ${i + 1}`, third: type.details[1].options[Math.floor((i * 3) / counts['field-zone'])] };
    case 'infringement':
      return {
        name:
          ['Foul', 'Handball', 'Offside', 'Dissent', 'Time wasting', 'Dangerous play', 'Obstruction', 'Simulation'][i % 8] +
          (i >= 8 ? ` ${Math.floor(i / 8) + 1}` : ''),
        severity: pick(s, type.details[1].options),
      };
    case 'outcome':
      return { name: named.outcome[i], positive: i < 2 || i === 6 };
    case 'season':
      return { name: named.season[i], start: `${2023 + i}-08-01` };
    case 'set-piece':
      return { name: named['set-piece'][i], category: i % 3 === 2 ? 'Defensive' : 'Attacking' };
    case 'tournament':
      return { name: named.tournament[i], year: 2022 + i };
    default:
      return { name: named[type.id]?.[i] ?? `${type.name} ${i + 1}` };
  }
}

const seedTags = types.flatMap((type) =>
  Array.from({ length: counts[type.id] ?? 0 }, (_, i) => {
    const matches = hash(`${type.id}-${i}m`) % 3 === 0 ? 0 : 1 + (hash(`${type.id}-${i}n`) % 28);
    return {
      id: `${type.id}-${i + 1}`,
      typeId: type.id,
      values: sampleValues(type, i),
      matches,
      clips: matches ? matches * 2 + (hash(`${type.id}-${i}c`) % (matches * 4 + 1)) : 0,
      updated: day(`${type.id}-${i}u`, 2026, 330),
    };
  }).sort((a, b) => b.updated.localeCompare(a.updated)),
);

let state = { types, tags: seedTags };
const listeners = new Set();
const set = (next) => {
  state = next;
  listeners.forEach((l) => l());
};
const today = () => new Date().toISOString().slice(0, 10);
let nextId = 0;

export const tagStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getState: () => state,
  /** @param {string} typeId @param {Record<string, any>} values @returns {Tag} At the top of its type's list. */
  add(typeId, values) {
    const tag = { id: `${typeId}-new-${Date.now().toString(36)}-${nextId++}`, typeId, values, matches: 0, clips: 0, updated: today() };
    set({ ...state, tags: [tag, ...state.tags] });
    return tag;
  },
  /** Saves a tag's values; it counts as updated today and moves to the top of its list. */
  update(id, values) {
    const tag = state.tags.find((t) => t.id === id);
    if (!tag) return;
    set({ ...state, tags: [{ ...tag, values: { ...tag.values, ...values }, updated: today() }, ...state.tags.filter((t) => t.id !== id)] });
  },
  remove(id) {
    set({ ...state, tags: state.tags.filter((t) => t.id !== id) });
  },
  /** Renames a tag type (the Tags page's in-row edit). */
  renameType(id, part) {
    set({ ...state, types: state.types.map((t) => (t.id === id ? { ...t, ...part } : t)) });
  },
  /** Changes a tag type: its names, or its details (its Settings). @param {Partial<TagType>} part */
  updateType(id, part) {
    set({ ...state, types: state.types.map((t) => (t.id === id ? { ...t, ...part } : t)) });
  },
  /** A new tag type, with a name to start its details, at the end of the list. @returns {TagType} */
  addType({ name: one, plural }) {
    const base =
      one
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'tag-type';
    let id = base;
    for (let n = 2; state.types.some((t) => t.id === id); n++) id = `${base}-${n}`;
    const type = { id, name: one.trim(), plural: plural.trim(), details: [name] };
    set({ ...state, types: [...state.types, type] });
    return type;
  },
  /** Deletes a tag type and its tags. */
  removeType(id) {
    set({ types: state.types.filter((t) => t.id !== id), tags: state.tags.filter((t) => t.typeId !== id) });
  },
};

const seedState = { types, tags: seedTags };
/** The tag types and tags, kept current. */
export const useTags = () => useSyncExternalStore(tagStore.subscribe, tagStore.getState, () => seedState);

/** A tag's name (its first detail). */
export const tagName = (tag) => String(tag?.values.name ?? '') || 'Untitled';
/** Where a tag type's page is, and a tag's. */
export const tagTypeHref = (typeId) => `/tags/${typeId}`;
export const tagHref = (tag) => `/tags/${tag.typeId}/${tag.id}`;

/** A tag type, as the Tags page lists it: its names and how many tags it has. */
export function tagTypeRows({ types: all, tags }) {
  return all.map((t) => ({ id: t.id, name: t.name, plural: t.plural, tags: tags.filter((tag) => tag.typeId === t.id).length }));
}

/** Tag types whose name (one or many) contains the query. */
export function searchTagTypes(rows, query) {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((t) => t.name.toLowerCase().includes(q) || t.plural.toLowerCase().includes(q));
}

/** Stands in for the server: a batch of matching tag types from offset, after a short wait. */
export function fetchTagTypes(rows, query, offset, limit = 12) {
  const found = searchTagTypes(rows, query);
  return new Promise((resolve) => setTimeout(() => resolve({ rows: found.slice(offset, offset + limit), total: found.length }), 400));
}

/** What a value shows as in a table or a filter: a team's name for a team, Yes or No, a number with separators. */
export function displayValue(detail, value, tags = state.tags) {
  if (value == null || value === '') return '';
  if (detail.type === 'tag') return tagName(tags.find((t) => t.id === value));
  if (detail.type === 'yesno') return value ? 'Yes' : 'No';
  if (detail.type === 'whole') return Number(value).toLocaleString('en-US', { useGrouping: detail.id !== 'year' });
  if (detail.type === 'date')
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));
  return String(value);
}

/**
 * Stands in for the server: a batch of a type's tags matching the search (by name) and the column
 * filters, from offset, most recently updated first.
 * @param {Record<string, (string | boolean)[] | null>} filters By detail id: the values ticked.
 */
export function fetchTags(typeId, query, filters, offset, limit = 12) {
  const q = query.trim().toLowerCase();
  const found = state.tags.filter(
    (t) =>
      t.typeId === typeId &&
      (!q || tagName(t).toLowerCase().includes(q)) &&
      Object.entries(filters).every(([key, values]) => !values?.length || values.includes(t.values[key])),
  );
  return new Promise((resolve) => setTimeout(() => resolve({ rows: found.slice(offset, offset + limit), total: found.length }), 400));
}

/** How often a tag's been coded, in words: "in 64 clips across 18 matches". */
export const codedLabel = (tag) =>
  tag.clips ? `in ${tag.clips} ${tag.clips === 1 ? 'clip' : 'clips'} across ${tag.matches} ${tag.matches === 1 ? 'match' : 'matches'}` : 'not coded yet';
