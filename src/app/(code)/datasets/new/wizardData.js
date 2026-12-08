import { createContext, useContext } from 'react';

// The new-dataset wizard's data and the rules between its parts. A rugby setup to start from (the one
// in the Paper mockups), so each step shows what it's for; a real dataset would start mostly empty.

/**
 * @typedef {'text' | 'list' | 'whole' | 'decimal' | 'date' | 'yesno'} DetailType
 * @typedef {{ id: string, name: string, type: DetailType, perMatch: boolean, inTable: boolean }} Detail
 *   A detail a tag type keeps about each of its tags: fixed (a player's height), or set on each match
 *   (their shirt number). inTable: also a column in the tags table; every detail is in the form.
 * @typedef {{ id: string, name: string, plural: string, filteredBy: string | null, details: Detail[] }} TagType
 * @typedef {'any' | 'exactly' | 'atLeast' | 'upTo' | 'between'} RuleMode
 * @typedef {{ mode: RuleMode, min: number, max: number }} Rule How many of a tag type a match (or each of its parent's tags) takes.
 * @typedef {{ id: string, name: string, preset: string | null }} Slot A place on a new match's properties page,
 *   named (Home team), and filled in only when it's always the same (preset).
 * @typedef {{
 *   id: string, tagTypeId: string, parentId: string | null, rule: Rule, slots: Slot[],
 *   column: boolean, filter: boolean, afterParent: boolean, sharing: boolean,
 * }} MatchTag A tag type tagged against a match, or under another one (a child link).
 * @typedef {{ id: string, tagTypeId: string, values: string[] }} StreamTag
 * @typedef {'yesno' | 'list' | 'whole' | 'text'} FieldType
 * @typedef {{ id: string, name: string, type: FieldType, options: string[], required: boolean }} Field Typed in on each match.
 */

let next = 0;
/** A fresh id for something added in the wizard. */
export const newId = (prefix) => `${prefix}-${Date.now().toString(36)}-${(next++).toString(36)}`;

export const detailTypes = [
  { value: 'text', label: 'Text' },
  { value: 'list', label: 'Pick from a list' },
  { value: 'whole', label: 'Whole number' },
  { value: 'decimal', label: 'Decimal' },
  { value: 'date', label: 'Date' },
  { value: 'yesno', label: 'Yes or no' },
  // Another tag, like a player's team.
  { value: 'tag', label: 'Tag' },
];

export const fieldTypes = [
  { value: 'yesno', label: 'Yes or no' },
  { value: 'list', label: 'Pick from a list' },
  { value: 'whole', label: 'Whole number' },
  { value: 'text', label: 'Text' },
];

export const typeLabel = (type) => [...detailTypes, ...fieldTypes].find((t) => t.value === type)?.label ?? type;

export const ruleModes = [
  { value: 'any', label: 'Any number' },
  { value: 'exactly', label: 'Exactly' },
  { value: 'atLeast', label: 'At least' },
  { value: 'upTo', label: 'Up to' },
  { value: 'between', label: 'Between' },
];

/** The fields a new dataset can draw Location coding on. */
export const fieldLayouts = [
  { value: 'rugby', label: 'Rugby' },
  { value: 'soccer', label: 'Soccer' },
  { value: 'basketball', label: 'Basketball' },
  { value: 'hockey', label: 'Hockey' },
  { value: 'tennis', label: 'Tennis' },
];

const detail = (name, type, { perMatch = false, inTable = false } = {}) => ({ id: newId('d'), name, type, perMatch, inTable });
const tagType = (id, name, plural, details) => ({ id, name, plural, filteredBy: null, details });

const positions = [
  'Loosehead prop',
  'Hooker',
  'Tighthead prop',
  'Lock',
  'Lock',
  'Blindside flanker',
  'Openside flanker',
  'Number 8',
  'Scrum-half',
  'Fly-half',
  'Left wing',
  'Inside centre',
  'Outside centre',
  'Right wing',
  'Fullback',
];

/** The wizard's starting point. */
export function startingSetup() {
  const slots = (names) => names.map((name) => ({ id: newId('slot'), name, preset: null }));
  return {
    basics: { name: '', sessionName: 'Match', description: '', field: 'rugby' },
    tagTypes: [
      tagType('season', 'Season', 'Seasons', [detail('Name', 'text', { inTable: true }), detail('Year', 'whole', { inTable: true })]),
      tagType('competition', 'Competition', 'Competitions', [
        detail('Name', 'text', { inTable: true }),
        detail('Country', 'text', { inTable: true }),
        detail('Level', 'list'),
      ]),
      tagType('team', 'Team', 'Teams', [
        detail('Name', 'text', { inTable: true }),
        detail('Short name', 'text', { inTable: true }),
        detail('Country', 'text'),
        detail('Colour', 'text', { perMatch: true }),
        detail('Logo', 'text'),
      ]),
      tagType('player', 'Player', 'Players', [
        detail('First name', 'text', { inTable: true }),
        detail('Last name', 'text', { inTable: true }),
        detail('Position', 'list', { inTable: true }),
        detail('Height (cm)', 'whole'),
        detail('Weight (kg)', 'decimal'),
        detail('Date of birth', 'date'),
        detail('Shirt number', 'whole', { perMatch: true, inTable: true }),
        detail('Is captain', 'yesno', { perMatch: true }),
      ]),
      tagType('coach', 'Coach', 'Coaches', [detail('Name', 'text', { inTable: true }), detail('Role', 'list')]),
      tagType('referee', 'Referee', 'Referees', [detail('Name', 'text', { inTable: true }), detail('Role', 'list', { perMatch: true })]),
      tagType('camera-angle', 'Camera angle', 'Camera angles', [detail('Name', 'text', { inTable: true })]),
      tagType('feed', 'Feed', 'Feeds', [detail('Name', 'text', { inTable: true })]),
    ],
    matchTags: [
      { id: 'm-season', tagTypeId: 'season', parentId: null, rule: { mode: 'exactly', min: 1, max: 1 }, slots: slots(['Season']) },
      { id: 'm-competition', tagTypeId: 'competition', parentId: null, rule: { mode: 'exactly', min: 1, max: 1 }, slots: slots(['Competition']) },
      { id: 'm-referee', tagTypeId: 'referee', parentId: null, rule: { mode: 'upTo', min: 0, max: 4 }, slots: [] },
      { id: 'm-team', tagTypeId: 'team', parentId: null, rule: { mode: 'between', min: 1, max: 2 }, slots: slots(['Home team', 'Away team']) },
      { id: 'm-player', tagTypeId: 'player', parentId: 'm-team', rule: { mode: 'atLeast', min: 15, max: 15 }, slots: slots(positions) },
      { id: 'm-coach', tagTypeId: 'coach', parentId: 'm-team', rule: { mode: 'exactly', min: 1, max: 1 }, slots: slots(['Head coach']) },
    ].map((tag) => {
      // Tags directly on the match are columns and filters on the Sessions list, and can be shared;
      // tags under another (players) go with it.
      const top = tag.parentId === null;
      return { column: top, filter: top, afterParent: false, sharing: top, ...tag };
    }),
    streamTags: [
      { id: 's-camera', tagTypeId: 'camera-angle', values: ['Wide', 'Tight', 'Drone'] },
      { id: 's-feed', tagTypeId: 'feed', values: ['Broadcast', 'Tactical'] },
    ],
    fields: [
      { id: 'f-live', name: 'Live coded', type: 'yesno', options: [], required: true },
      { id: 'f-weather', name: 'Weather', type: 'list', options: ['Dry', 'Wet', 'Windy'], required: false },
      { id: 'f-attendance', name: 'Attendance', type: 'whole', options: [], required: false },
    ],
    // Advanced settings (src/data/advancedSettings.js), each optional.
    advanced: { streamTargeting: 'All streams', codingType: 'Reactive', location: 'Localised' },
  };
}

/**
 * What the steps after Basics call a session, from its name there: "Match" and "match", or "Game" and
 * "game". A name with capitals of its own past the first letter ("AFL game") keeps them.
 * @param {string} sessionName
 */
export function sessionWords(sessionName) {
  const title = sessionName.trim() || 'Match';
  return { title, one: /^[A-Z][a-z]/.test(title) ? title.charAt(0).toLowerCase() + title.slice(1) : title };
}

/**
 * The tag types changed (one deleted, say), with everything that used a deleted one taken out too: its
 * tags (with the tags under them) and its stream tag, and the link from any tag type it filtered.
 * @param {{ tagTypes: TagType[], matchTags: MatchTag[], streamTags: StreamTag[] }} setup
 * @param {TagType[]} tagTypes
 */
export function withTagTypes(setup, tagTypes) {
  const kept = new Set(tagTypes.map((t) => t.id));
  const gone = new Set();
  for (const tag of setup.matchTags) if (!kept.has(tag.tagTypeId)) [tag.id, ...descendantsOf(setup.matchTags, tag.id)].forEach((id) => gone.add(id));
  return {
    tagTypes: tagTypes.map((t) => (t.filteredBy && !kept.has(t.filteredBy) ? { ...t, filteredBy: null } : t)),
    matchTags: setup.matchTags.filter((t) => !gone.has(t.id)),
    streamTags: setup.streamTags.filter((s) => kept.has(s.tagTypeId)),
  };
}

/** The session's words, for anything in the wizard that names it (provided by NewDatasetWizard). */
export const SessionContext = createContext(sessionWords('Match'));
export const useSession = () => useContext(SessionContext);

/** The fewest a rule allows, and the most (Infinity when there's no ceiling). */
export function ruleBounds(rule) {
  switch (rule.mode) {
    case 'exactly':
      return [rule.min, rule.min];
    case 'atLeast':
      return [rule.min, Infinity];
    case 'upTo':
      return [0, rule.max];
    case 'between':
      return [rule.min, rule.max];
    default:
      return [0, Infinity];
  }
}

/** The rule as the tree says it: "Exactly 1", "1 or 2", "At least 15". */
export function ruleSummary(rule) {
  switch (rule.mode) {
    case 'exactly':
      return `Exactly ${rule.min}`;
    case 'atLeast':
      return `At least ${rule.min}`;
    case 'upTo':
      return `Up to ${rule.max}`;
    case 'between':
      return rule.max === rule.min + 1 ? `${rule.min} or ${rule.max}` : `${rule.min}–${rule.max}`;
    default:
      return 'Any number';
  }
}

/**
 * The slots kept within what a rule allows: at least its minimum (new ones named after the tag type),
 * at most its maximum (the last ones go).
 * @param {Slot[]} slots
 * @param {Rule} rule
 * @param {string} name The tag type's name, for new slots.
 */
export function fitSlots(slots, rule, name) {
  const [min, max] = ruleBounds(rule);
  const fitted = slots.slice(0, Math.min(slots.length, max));
  while (fitted.length < min) fitted.push({ id: newId('slot'), name: `${name} ${fitted.length + 1}`, preset: null });
  return fitted;
}

/** The match tags under one, and theirs, so it can't be moved under its own descendants. */
export function descendantsOf(matchTags, id) {
  const found = new Set();
  const walk = (parentId) =>
    matchTags.forEach((tag) => {
      if (tag.parentId === parentId && !found.has(tag.id)) {
        found.add(tag.id);
        walk(tag.id);
      }
    });
  walk(id);
  return found;
}
