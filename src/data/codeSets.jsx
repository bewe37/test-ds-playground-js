'use client';

import { useSyncExternalStore } from 'react';
import { CopyOutlined, DeleteOutlined, MoreOutlined, ShareAltOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { OverflowMenu } from '../components/OverflowMenu';
import { CellMeta } from '../components/DataTable';
import { Tooltip } from '../components/Tooltip';
import { TruncatedText } from '../components/TruncatedText';
import Link from 'next/link';

// Code sets (Code-V1 "Code Sets", v2 frames): collections of event codes that coding templates are
// built from, each code with the details coders record with it. The sets live here for now, in the
// browser, seeded on every load: the list, its search, the batches its infinite scroll asks for, and each
// set's codes. A real backend would replace these functions one for one.

/**
 * @typedef {'text' | 'number' | 'option' | 'outcome' | 'tag' | 'timespan' | 'gps' | 'location' | 'none'} DetailType
 * @typedef {'team' | 'opponent' | 'none'} GoesTo Who an outcome leaves the ball with: a teammate (a complete pass), an
 *   opponent (an interception), or no one (a knock-on, into touch).
 * @typedef {{
 *   id: string, name: string, type: DetailType, description: string,
 *   options?: string[], success?: string[], goesTo?: Record<string, GoesTo>, receiver?: boolean, path?: boolean, multiple?: boolean,
 * }} CodeDetail What coders record with a code, like the player (a tag) or where it happened (a location on the
 *   field). An option's `options` are what coders pick from; so are an outcome's, `success` the ones that count as
 *   it working (a pass's Complete); `goesTo`, by option, whose player received it, when the code asks (see goesToOf). A tag's `receiver`: it also asks who the event went to (a pass's receiver). A
 *   location's `path`: it asks where it started and where it ended (a pass, a carry), not just where. A tag's or
 *   option's `multiple`: coders can pick any number (the tacklers in a double tackle); otherwise one, and picking
 *   another swaps it. An outcome and a location are always one.
 * @typedef {{ mode: 'fixed' | 'toggle', before: number, after: number }} CodeTiming How long an event of the code lasts.
 *   Fixed: from `before` seconds before the press to `after` seconds after it (a tackle). Toggle: from one press to the
 *   next (a scrum, a spell of possession); `before` and `after` are kept for when it's switched back.
 * @typedef {{ id: string, name: string, description: string, details: CodeDetail[], timing?: CodeTiming }} Code An event
 *   coders tag, like a foul.
 * @typedef {{ id: string, name: string, description: string, codes: Code[], updated: string }} CodeSet
 */

/** What a code's details can be, in the order they're offered (as the coding app lists them, in sentence case). */
export const detailTypes = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'option', label: 'Option (dropdown)' },
  { value: 'outcome', label: 'Outcome' },
  { value: 'tag', label: 'Tag' },
  { value: 'timespan', label: 'Time span' },
  { value: 'gps', label: 'GPS location' },
  { value: 'location', label: 'Local location' },
  { value: 'none', label: 'None' },
];
export const detailTypeLabel = (type) => detailTypes.find((t) => t.value === type)?.label ?? type;

/**
 * Who an outcome leaves the ball with, for a code that asks who received it: as set, or else a teammate
 * where it counts as success and no one where it doesn't.
 * @param {{ success?: string[], goesTo?: Record<string, GoesTo> } | null | undefined} outcome The outcome detail.
 * @param {string} option @returns {GoesTo}
 */
export const goesToOf = (outcome, option) => outcome?.goesTo?.[option] ?? (outcome?.success?.includes(option) ? 'team' : 'none');
/** The choices for an outcome's Goes to, as the code set settings offer them. */
export const goesToOptions = [
  { value: 'team', label: 'A teammate' },
  { value: 'opponent', label: 'An opponent' },
  { value: 'none', label: 'No one' },
];

/** How long a code's events last when it doesn't say: a few seconds either side of the press. */
export const defaultTiming = { mode: 'fixed', before: 3, after: 5 };
/** @param {Code} code @returns {CodeTiming} */
export const timingOf = (code) => code.timing ?? defaultTiming;
/** A code's timing in a few words: "3s before, 5s after", or "Start and stop". */
export const timingLabel = (timing) => (timing.mode === 'toggle' ? 'Start and stop' : `${timing.before}s before, ${timing.after}s after`);

// Phases that run as long as they run: pressed to start, pressed again to stop.
const toggles = ['Ruck', 'Maul', 'Scrum', 'Lineout'];
// Kicks: the chase matters more than the run-up.
const kicks = ['Kick', 'Box Kick', 'Grubber', 'Chip Kick'];
const sampleTiming = (name) =>
  toggles.includes(name) ? { mode: 'toggle', before: 3, after: 5 } : kicks.includes(name) ? { mode: 'fixed', before: 2, after: 8 } : undefined;

let nextId = 0;
const newId = (prefix) => `${prefix}-${Date.now().toString(36)}-${(nextId++).toString(36)}`;

// The codes a sample set starts with: Figma's basketball codes for the first, rugby events for the rest.
const basketball = ['3-Point Shot', '2-Point Shot', 'Rebound', 'Foul', 'Turnover', 'Assist', 'Steal', 'Block', 'Free Throw'];
const rugby = [
  'Carry',
  'Pass',
  'Offload',
  'Tackle',
  'Missed Tackle',
  'Line Break',
  'Kick',
  'Box Kick',
  'Ruck',
  'Maul',
  'Scrum',
  'Lineout',
  'Try',
  'Conversion',
  'Penalty',
  'Knock-on',
  'Turnover Won',
  'Intercept',
  'Restart',
  'Grubber',
  'Chip Kick',
];
// What the rugby codes ask, as an analyst would set them up: who, where (from and to, for what travels),
// and how it turned out. Passes and kicks also ask who they went to; the outcome counts as working or not,
// and says whose it went to: a teammate (complete), the other side (intercepted), or no one (into touch).
const outcome = (options, success, goesTo) => ({
  name: 'Outcome',
  type: 'outcome',
  description: 'How it turned out',
  options,
  success,
  ...(goesTo && { goesTo }),
});
const passOutcome = outcome(['Complete', 'Intercepted', 'Knock-on', 'Into touch'], ['Complete'], { Intercepted: 'opponent' });
const kickOutcome = outcome(['Regathered', 'Won by them', 'Into touch', 'Dead'], ['Regathered'], { 'Won by them': 'opponent' });
const sampleAsks = {
  Pass: { receiver: true, path: true, outcome: passOutcome },
  Offload: { receiver: true, path: true, outcome: passOutcome },
  Kick: { receiver: true, path: true, outcome: kickOutcome },
  'Box Kick': { receiver: true, path: true, outcome: kickOutcome },
  Grubber: { receiver: true, path: true, outcome: kickOutcome },
  'Chip Kick': { receiver: true, path: true, outcome: kickOutcome },
  Carry: { path: true, outcome: outcome(['Over the gain line', 'Behind the gain line', 'Turned over'], ['Over the gain line']) },
  // A double tackle has two tacklers; a ruck or a maul, several players.
  Tackle: { multiple: true, outcome: outcome(['Dominant', 'Neutral', 'Passive'], ['Dominant', 'Neutral']) },
  Ruck: { multiple: true },
  Maul: { multiple: true },
  'Line Break': {},
  'Missed Tackle': {},
  Intercept: {},
  'Turnover Won': {},
};
const sampleDetails = (name, setIndex, i) => {
  const asks = sampleAsks[name];
  // The basketball set's first code keeps the plain two: who, and where.
  if (!asks) return i === 0 ? sampleDetails('Line Break', setIndex, i) : [];
  const id = (part) => `d-${setIndex}-${i}-${part}`;
  return [
    {
      id: id('player'),
      name: asks.multiple ? 'Players' : 'Player',
      type: 'tag',
      description: asks.multiple ? 'Who was in it' : 'Who it was',
      ...(asks.receiver && { receiver: true }),
      ...(asks.multiple && { multiple: true }),
    },
    { id: id('where'), name: 'Where', type: 'location', description: 'Where on the field it happened', ...(asks.path && { path: true }) },
    ...(asks.outcome ? [{ id: id('outcome'), ...asks.outcome }] : []),
  ];
};
const sampleCodes = (pool, n, setIndex) =>
  pool.slice(0, n).map((name, i) => ({
    id: `c-${setIndex}-${i}`,
    name,
    description: '',
    ...(sampleTiming(name) && { timing: sampleTiming(name) }),
    details: sampleDetails(name, setIndex, i),
  }));

const seed = [
  ['Base Event Codes', 'Core events used across most sessions', 9, '2026-11-30'],
  ['Liam’s Code Set', 'This is the code set Liam created to test the various different types of codes that exist.', 7, '2026-11-27'],
  ['Attacking Actions', 'Codes for attacking and possession events', 10, '2026-09-16'],
  ['Defensive Actions', 'Tackles, interceptions, pressure, and recoveries', 2, '2026-09-13'],
  ['Set Pieces', 'Restarts, scrums, lineouts', 3, '2026-09-11'],
  ['Scoring Events', 'Codes related to scoring opportunities and outcomes', 5, '2026-09-08'],
  ['Player Involvement', 'General events used to track changes in play', 21, '2026-09-04'],
  ['Peter Code Set', 'Test code set', 2, '2026-08-29'],
  ['Kick Chase', 'Contestable kicks and the chase', 6, '2026-08-21'],
  ['Breakdown', 'Rucks, jackals and turnovers', 8, '2026-08-14'],
  ['Lineout Calls', 'Throws, jumpers and outcomes', 4, '2026-08-02'],
  ['Discipline', 'Penalties and cards', 5, '2026-07-26'],
  ['Goal Kicking', 'Conversions, penalties and drop goals', 3, '2026-07-19'],
  ['Transitions', 'Turnover to attack, and back', 6, '2026-07-11'],
  ['New Code Set', '', 10, '2026-07-03'],
  ['New Code Set', '', 1, '2026-06-24'],
  ['New Code Set', '', 0, '2026-06-15'],
].map(([name, description, count, updated], i) => ({
  id: `cs-${i + 1}`,
  name,
  description,
  codes: sampleCodes(i === 0 ? basketball : rugby, count, i + 1),
  updated,
}));

let codeSets = seed;
const listeners = new Set();
const set = (next) => {
  codeSets = next;
  listeners.forEach((listener) => listener());
};
const today = () => new Date().toISOString().slice(0, 10);
let next = seed.length;
// A change to one set: it counts as updated today and moves to the top of the list.
const change = (id, fn) => {
  const current = codeSets.find((c) => c.id === id);
  if (!current) return;
  set([{ ...current, ...fn(current), updated: today() }, ...codeSets.filter((c) => c.id !== id)]);
};

export const codeSetStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  /** @returns {CodeSet[]} Most recently updated first. */
  getAll: () => codeSets,
  get: (id) => codeSets.find((c) => c.id === id),
  /** A new, empty code set, at the top of the list. @returns {CodeSet} */
  add({ name, description }) {
    const created = { id: `cs-${++next}`, name, description, codes: [], updated: today() };
    set([created, ...codeSets]);
    return created;
  },
  /** A copy named "… (copy)", codes and all, at the top of the list. @returns {CodeSet} */
  duplicate(id) {
    const source = codeSetStore.get(id);
    const copy = { ...structuredClone(source), id: `cs-${++next}`, name: `${source.name} (copy)`, updated: today() };
    set([copy, ...codeSets]);
    return copy;
  },
  remove(id) {
    set(codeSets.filter((c) => c.id !== id));
  },
  /** A new code, "New code" to start with, at the end of the set. @returns {Code} */
  /** @param {Partial<Code>} [values] What it starts with (a new code's draft, once created). */
  addCode(setId, values = {}) {
    const code = { name: 'New code', description: '', details: [], ...values, id: newId('c') };
    change(setId, (s) => ({ codes: [...s.codes, code] }));
    return code;
  },
  /** @param {Partial<Code>} part */
  updateCode(setId, codeId, part) {
    change(setId, (s) => ({ codes: s.codes.map((c) => (c.id === codeId ? { ...c, ...part } : c)) }));
  },
  removeCode(setId, codeId) {
    change(setId, (s) => ({ codes: s.codes.filter((c) => c.id !== codeId) }));
  },
  newDetailId: () => newId('d'),
};

/** One code set, kept current (undefined once it's deleted). */
export function useCodeSet(id) {
  return useSyncExternalStore(
    codeSetStore.subscribe,
    () => codeSetStore.get(id),
    () => seed.find((c) => c.id === id),
  );
}

/** Where a code set's page is. */
export const codeSetHref = (codeSet) => `/code-sets/${codeSet.id}`;

/** Every code set, kept current. */
export function useCodeSets() {
  return useSyncExternalStore(codeSetStore.subscribe, codeSetStore.getAll, () => seed);
}

/** Code sets whose name or description contains the query. */
export function searchCodeSets(query) {
  const q = query.trim().toLowerCase();
  if (!q) return codeSets;
  return codeSets.filter((c) => [c.name, c.description].some((field) => field.toLowerCase().includes(q)));
}

/**
 * Stands in for the server: the batch of matching code sets starting at offset, after a short wait.
 * @returns {Promise<{ rows: CodeSet[], total: number }>}
 */
export function fetchCodeSets(query, offset, limit = 12) {
  const matches = searchCodeSets(query);
  return new Promise((resolve) => setTimeout(() => resolve({ rows: matches.slice(offset, offset + limit), total: matches.length }), 400));
}

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };
export const codesLabel = (n) => `${n} ${n === 1 ? 'code' : 'codes'}`;

// What a code set's More menu offers, in place of the old page's share and delete icons on every row.
const menuItems = [
  { key: 'share', icon: <ShareAltOutlined />, label: 'Share' },
  { key: 'duplicate', icon: <CopyOutlined />, label: 'Duplicate' },
  { type: 'divider' },
  { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
];

/**
 * The Code sets table's columns, as the app's other tables have them: Name (no filter: the search finds by name), Codes (a
 * count, in a column of its own width), Last updated, Description last (it takes the room that's
 * left), then each row's More menu. On narrow screens the hidden columns' count and date go under the name.
 * @param {(key: string, codeSet: CodeSet) => void} onAction
 */
export function codeSetColumns(onAction) {
  return [
    {
      title: 'Name',
      dataIndex: 'name',
      ellipsis: { showTitle: false },
      // A link to the code set (the whole row opens it too; the link is for the keyboard and new tabs).
      render: (name, record) => (
        <>
          <Link href={codeSetHref(record)} className="table-link" onClick={(e) => e.stopPropagation()}>
            <TruncatedText>{name}</TruncatedText>
          </Link>
          <CellMeta parts={[codesLabel(record.codes.length), dateFormat.format(new Date(record.updated))]} />
        </>
      ),
    },
    // How many codes, lined up on their first digit.
    {
      title: 'Codes',
      dataIndex: 'codes',
      width: 120,
      responsive: ['md'],
      render: (codes) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{codes.length}</span>,
    },
    { title: 'Last updated', dataIndex: 'updated', width: 160, responsive: ['md'], render: (updated) => dateFormat.format(new Date(updated)) },
    {
      title: 'Description',
      dataIndex: 'description',
      responsive: ['md'],
      ellipsis: { showTitle: false },
      render: (text) => <TruncatedText>{text}</TruncatedText>,
    },
    {
      key: 'actions',
      title: <span style={visuallyHidden}>Actions</span>,
      width: 56,
      align: 'center',
      // Joins the Description column: no divider between them (table.css).
      className: 'table-actions',
      // Its clicks (and its menu's, which bubble through React's portal) stay out of the row's own click.
      onCell: () => ({ style: { paddingBlock: 0 }, onClick: (e) => e.stopPropagation() }),
      render: (_, record) => (
        <OverflowMenu title={record.name} placement="bottomRight" menu={{ items: menuItems, onClick: ({ key }) => onAction(key, record) }}>
          <Tooltip title="More actions">
            <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${record.name}`} />
          </Tooltip>
        </OverflowMenu>
      ),
    },
  ];
}
