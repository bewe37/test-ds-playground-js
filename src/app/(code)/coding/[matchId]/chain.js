// What an event asks for, from its code's details, and what the event coded after it says about it.
// An analyst codes a pass, then whatever happens next, and the next event already answers most of what
// the pass asked: who it went to (whoever's next on the ball), whether it worked (a teammate's: it did;
// the other side's: it didn't, and an opponent won it), and where it ended (where the next event happened). So those fill in,
// as guesses, until they're picked; picking one keeps it. Only the next event close behind counts.

import { goesToOf } from '../../../../data/codeSets';

/** How soon after an event the next one must come to say anything about it, in seconds. */
export const NEXT_WITHIN = 12;

/**
 * @typedef {{
 *   tag: boolean, multiple: boolean, receiver: boolean, location: boolean, path: boolean,
 *   outcome: { name: string, options: string[], success: string[], goesTo: Record<string, import('../../../../data/codeSets').GoesTo> } | null,
 * }} Asks What an event's code asks for: a tag (the player), who it went to, where (or from and to), and how it turned out.
 */

/** @param {import('../../../../data/codeSets').Code | undefined} code @returns {Asks} */
export function asksOf(code) {
  const details = code?.details ?? [];
  const tag = details.find((d) => d.type === 'tag');
  const location = details.find((d) => d.type === 'location');
  const outcome = details.find((d) => d.type === 'outcome' && d.options?.length);
  return {
    tag: Boolean(tag),
    // Any number of players (a double tackle), or one, and another swaps it.
    multiple: Boolean(tag?.multiple),
    receiver: Boolean(tag?.receiver && !tag.multiple),
    location: Boolean(location),
    path: Boolean(location?.path),
    outcome: outcome ? { name: outcome.name, options: outcome.options, success: outcome.success ?? [], goesTo: outcome.goesTo ?? {} } : null,
  };
}

/** Whether an outcome counts as it working. */
export const succeeded = (asks, outcome) => Boolean(outcome && asks?.outcome?.success.includes(outcome));

/**
 * Whose player an event's receiver is, by its outcome: 'team', 'opponent' or 'none' (no one: it isn't
 * asked); null with no outcome yet, when it can be either.
 * @returns {import('../../../../data/codeSets').GoesTo | null}
 */
export const sideOf = (asks, outcome) => (outcome && asks?.outcome ? goesToOf(asks.outcome, outcome) : null);

/** The outcome a receiver on that side means: for a teammate, the first that counts as success (or any that goes to one). */
export function outcomeFor(asks, side) {
  const options = asks?.outcome?.options ?? [];
  const on = options.filter((o) => sideOf(asks, o) === side);
  return on.find((o) => succeeded(asks, o)) ?? on[0] ?? null;
}

/** Whether a receiver on their own side (or not) fits an outcome: any, until there's one. */
export const fitsSide = (side, sameTeam) => side === null || (side === 'team' && sameTeam) || (side === 'opponent' && !sameTeam);

/** The player on an event (a tag on a team), and their team. */
function playerOf(event, byId) {
  const tag = event.tags.map((id) => byId.get(id)).find((t) => t?.values.team);
  return tag ? { id: tag.id, team: tag.values.team } : null;
}

/**
 * Every event with what the next one fills in. Each gets `receiver`, `outcome` and `to` as picked, or else
 * guessed from the next event, with `guessed` saying which are guesses and `next` the event they came from.
 * @template {{ id: string, time: number, tags: string[], location: object | null, to?: object | null,
 *   receiver?: string | null, outcome?: string | null, asks: Partial<Asks> }} E
 * @param {E[]} events @param {{ id: string, values: Record<string, any> }[]} tags
 */
export function withNext(events, tags) {
  const byId = new Map(tags.map((t) => [t.id, t]));
  // In the match's order; two at the same moment (coded with the video paused), in the order they were coded.
  // By when each was pressed (`at`; a code's clip starts a few seconds before), so a quick follow-up comes after.
  const pressed = (e) => e.at ?? e.time;
  const byTime = [...events].sort((a, b) => pressed(a) - pressed(b) || (a.seq ?? 0) - (b.seq ?? 0));
  const nextOf = new Map(byTime.map((e, i) => [e.id, byTime[i + 1] && pressed(byTime[i + 1]) - pressed(e) <= NEXT_WITHIN ? byTime[i + 1] : null]));
  return events.map((e) => {
    const next = nextOf.get(e.id);
    const guessed = {};
    let { receiver = null, outcome = null, to = null } = e;
    const player = playerOf(e, byId);
    const nextPlayer = next && playerOf(next, byId);
    // How it turned out, and who it went to: the next player on the ball. Theirs: the outcome that goes to
    // a teammate (complete); the other side's, the one that goes to an opponent (intercepted), or failing
    // that one that didn't work. They're who received it, when the outcome (picked or guessed) goes their way.
    if (e.asks.receiver && player && nextPlayer && nextPlayer.id !== player.id) {
      const kept = nextPlayer.team === player.team;
      if (!outcome && e.asks.outcome) {
        const { options, success } = e.asks.outcome;
        outcome = outcomeFor(e.asks, kept ? 'team' : 'opponent') ?? (kept ? success[0] : options.find((o) => !success.includes(o))) ?? null;
        if (outcome) guessed.outcome = true;
      }
      if (!receiver && fitsSide(sideOf(e.asks, outcome), kept)) {
        receiver = nextPlayer.id;
        guessed.receiver = true;
      }
    }
    // Where it ended: where the next event happened.
    if (e.asks.path && e.location && !to && next?.location) {
      to = next.location;
      guessed.to = true;
    }
    return { ...e, receiver, outcome: outcome ?? null, to, guessed, next: Object.keys(guessed).length ? next : null };
  });
}

/** What an event's code asked for and it hasn't got, picked or guessed. */
export function missing(event) {
  if (!event) return {};
  const { asks } = event;
  const hasPlayer = event.tags.length > 0;
  return {
    tag: Boolean(asks.tag && !hasPlayer),
    // Who it went to (a teammate, or the opponent who won it), unless it went to no one (into touch).
    receiver: Boolean(asks.receiver && hasPlayer && !event.receiver && sideOf(asks, event.outcome) !== 'none'),
    location: Boolean(asks.location && !event.location),
    to: Boolean(asks.path && event.location && !event.to),
    outcome: Boolean(asks.outcome && !event.outcome),
  };
}
