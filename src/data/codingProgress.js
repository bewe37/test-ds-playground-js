import continueFrame from '../assets/home/continue-coding.png';

// How far each match's coding has got, for Home (Code-V1 725:1555): whether it's started, under way or
// done, how many events it has, and how far into the video they reach. Sample values until the coding
// page keeps its events per match; a match not listed hasn't been started.

/** @typedef {'not-started' | 'coding' | 'coded'} CodingStatus */

/**
 * @typedef {{ status: CodingStatus, events: number, codedTo?: number, duration?: number, lastCoded?: number,
 *   frame?: import('next/image').StaticImageData }} CodingProgress
 *   Times in seconds. `lastCoded` is how long ago it was last coded, in hours. `frame` is where coding got
 *   to, as a still (a static import, so Next can size it).
 */

/** @type {Record<string, CodingProgress>} By match id. */
const progress = {
  m3: { status: 'coding', events: 142, codedTo: 54 * 60 + 10, duration: 80 * 60, lastCoded: 2, frame: continueFrame },
  m5: { status: 'not-started', events: 0 },
  m6: { status: 'coded', events: 318 },
  m7: { status: 'coded', events: 296 },
  m8: { status: 'coding', events: 41, codedTo: 22 * 60, duration: 80 * 60, lastCoded: 26 },
};

/** @param {string} matchId @returns {CodingProgress} */
export const progressOf = (matchId) => progress[matchId] ?? { status: 'not-started', events: 0 };

/** Each status as a Tag says it. @type {Record<CodingStatus, { label: string, tone: import('../components/Tag/Tag').TagTone }>} */
export const codingStatus = {
  'not-started': { label: 'Not started', tone: 'neutral' },
  coding: { label: 'Coding', tone: 'info' },
  coded: { label: 'Coded', tone: 'success' },
};

/** "142 events", "1 event", "No events yet". */
export const eventCount = (n) => (n ? `${n} ${n === 1 ? 'event' : 'events'}` : 'No events yet');

/**
 * The matches with any coding to show, most recent first.
 * @param {import('./matches').Match[]} matches
 */
export const recentlyCoded = (matches) => matches.filter((m) => m.id in progress);

/**
 * The match to pick up again: the one under way that was coded most recently.
 * @param {import('./matches').Match[]} matches
 */
export function toContinue(matches) {
  const underWay = matches.filter((m) => progressOf(m.id).status === 'coding');
  return underWay.sort((a, b) => progressOf(a.id).lastCoded - progressOf(b.id).lastCoded)[0] ?? null;
}

/** The dataset's team and season, for Home's greeting. */
export const season = { team: 'Springboks', year: 2026 };
