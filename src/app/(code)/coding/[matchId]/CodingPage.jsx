'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  CaretDownFilled,
  CaretUpFilled,
  CheckOutlined,
  CloseOutlined,
  CopyOutlined,
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  EnvironmentOutlined,
  FilterFilled,
  HistoryOutlined,
  HolderOutlined,
  PlusOutlined,
  SearchOutlined,
  SwapRightOutlined,
  TableOutlined,
  TagOutlined,
  VideoCameraOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
} from '@ant-design/icons';
import { Button, Checkbox, Dropdown, Input, message, Popover, Segmented, Select, theme as antdTheme } from 'antd';
import { useRouter } from 'next/navigation';
import { useConfirm } from '../../../../components/ConfirmDialog';
import { PlayerControls, usePlayer } from '../../../../components/Player';
import { sidebarTopLine } from '../../../../components/Sidebar';
import { Tooltip } from '../../../../components/Tooltip';
import { formatTime } from '../../../../components/time';
import { useComponentTokens } from '../../../../components/useComponentTokens';
import { useMediaQuery } from '../../../../components/useMediaQuery';
import { codeSetStore, timingOf, useCodeSets } from '../../../../data/codeSets';
import { blockKinds, fit, newBlock, OUTCOME_KEYS, placeNew, templateStore, useTemplate } from '../../../../data/codingTemplate';
import { codingBlockVars, useCodingBlockTokens } from './codingBlockTokens';
import { useDataset } from '../../../../data/datasetsStore';
import { useMatch } from '../../../../data/matches';
import { fieldLayouts } from '../../datasets/new/fieldLayouts';
import { tagName, useTags } from '../../../../data/tags';
import { MoreActions } from '../../datasets/new/MoreActions';
import { AppFrame } from '../../AppFrame';
import { useMode } from '../../../providers';
import { BlockSettings } from './BlockSettings';
import { asksOf, fitsSide, missing, outcomeFor, sideOf, succeeded, withNext } from './chain';
import { useGrid } from './useGrid';
import { wizardVars } from '../../datasets/new/wizardVars';
import '../../datasets/new/wizard.css';
import './coding.css';

// The coding page (Paper: Coding page · Widgets): a match coded with a template, as a workspace, after
// the way analysts code in Sportscode. Across the top: Back, the template, its pages as tabs, its states
// (the period: one option of each on at a time), Edit and + Block. Then the page: a grid of blocks (widgets),
// each with a header (its name). The layout changes only in edit mode (Edit, until Done), so coding never
// moves a block by accident: there, a block's name opens its settings, and its header drags it: onto another
// block to swap places, or onto free space, snapped to the grid. Its corners resize it, snapped too, from
// the corner held (the opposite one stays put), up to its neighbours. Blocks stay where they're put. Along the
// bottom, on every page: the player's bar and its timeline, a tick for every event.
// Every Video block plays the same match, in step: the page has one video element (the clock) that the
// first Video block shows, and the others draw its frames, each at its own angle.
// Coding: pressing a code (or its key) records an event at the playhead, as long as its code says: a few
// seconds either side of the press, or, for a code that starts and stops, until it's pressed again. The
// event takes the states as they are, and becomes the one tags, the field and outcomes add to, until another
// is coded or picked in Events. Nothing waits: when its code asks for something (the player, who it went to,
// where it started and ended, how it turned out), the block that gives it says so, and Events shows what's
// missing. Much of it needn't be picked at all: coding the next event fills in who a pass went to, whether
// it worked and where it ended, as guesses, until they're picked (see chain.js).

const video = 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.240p.vp9.webm';
// The theme's colours and type for the page's own CSS: it isn't inside antd's Layout, and antd only
// defines its variables inside its own components.
const themeVars = (token) => ({
  fontFamily: token.fontFamily,
  '--ant-color-bg-layout': token.colorBgLayout,
  '--ant-color-bg-container': token.colorBgContainer,
  '--ant-color-text': token.colorText,
  '--ant-color-text-heading': token.colorTextHeading,
  '--ant-color-text-secondary': token.colorTextSecondary,
  '--ant-color-text-tertiary': token.colorTextTertiary,
  '--ant-color-text-quaternary': token.colorTextQuaternary,
  '--ant-color-split': token.colorSplit,
  '--ant-color-border': token.colorBorder,
  '--ant-color-border-secondary': token.colorBorderSecondary,
  '--ant-color-fill-secondary': token.colorFillSecondary,
  '--ant-color-fill-tertiary': token.colorFillTertiary,
  '--ant-color-fill-quaternary': token.colorFillQuaternary,
  '--ant-color-primary': token.colorPrimary,
  '--ant-color-primary-border': token.colorPrimaryBorder,
  '--ant-color-primary-bg': token.colorPrimaryBg,
  '--ant-color-error': token.colorError,
  // The swap target's outline: blue, as a drop target reads, whatever the theme's primary is.
  '--coding-swap': token.blue6,
  '--ant-box-shadow-secondary': token.boxShadowSecondary,
  '--ant-border-radius': `${token.borderRadius}px`,
  '--ant-border-radius-lg': `${token.borderRadiusLG}px`,
  '--ant-border-radius-sm': `${token.borderRadiusSM}px`,
  // The blocks' slim scrollbar, as the app shell's: the thumb, and darker under the pointer.
  '--coding-scroll-thumb': token.colorFill,
  '--coding-scroll-thumb-hover': token.colorTextQuaternary,
});
const kindIcon = {
  video: <VideoCameraOutlined />,
  events: <HistoryOutlined />,
  codes: <AppstoreOutlined />,
  tags: <TagOutlined />,
  location: <EnvironmentOutlined />,
  matrix: <TableOutlined />,
};
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/**
 * @typedef {{
 *   id: string, seq: number, at?: number, code: string, codeId: string, time: number, end: number, running?: boolean,
 *   states: Record<string, string>, tags: string[], receiver: string | null,
 *   location: { x: number, y: number } | null, to: { x: number, y: number } | null, outcome: string | null,
 *   asks: import('./chain').Asks,
 * }} CodedEvent `seq`: the order it was coded in; `at`: where the playhead was when it was pressed. `running`: a start-and-stop code's event, not stopped yet (it ends at the playhead). `location`
 *   is where it happened, or started; `to`, where it ended. `asks`: what its code asks for (its details).
 */

let nextEvent = 0;
// Events coded already on the sample matches (rugby, made before datasets: they have none), so the table,
// the matrix and the timeline show what they're for; a match made in a dataset starts with none. Players of
// the two sides (team-1 and team-2), each with their team. The first pass is followed by a teammate's carry, so
// who it went to, that it worked and where it ended are guessed; the second, by the other side's.
const seedCode = (id) => codeSetStore.get('cs-3')?.codes.find((c) => c.id === id);
const seedEvents = [
  ['Tackle', 'c-3-3', 9, 14, ['player-2', 'team-2'], { x: 0.7, y: 0.5 }, { outcome: 'Dominant' }],
  ['Line Break', 'c-3-5', 24, 31, ['player-26', 'team-2'], { x: 0.62, y: 0.4 }],
  ['Pass', 'c-3-1', 41, 47, ['player-1', 'team-1'], { x: 0.3, y: 0.62 }],
  ['Carry', 'c-3-0', 50, 56, ['player-25', 'team-1'], { x: 0.41, y: 0.52 }],
  ['Tackle', 'c-3-3', 57, 61, ['player-26', 'team-2'], { x: 0.5, y: 0.47 }, { outcome: 'Neutral' }],
  ['Pass', 'c-3-1', 88, 93, ['player-49', 'team-1'], { x: 0.45, y: 0.3 }],
  ['Carry', 'c-3-0', 95, 101, ['player-50', 'team-2'], { x: 0.53, y: 0.24 }, { to: { x: 0.33, y: 0.2 }, outcome: 'Over the gain line' }],
  ['Kick', 'c-3-6', 131, 141, ['player-1', 'team-1'], null],
  ['Missed Tackle', 'c-3-4', 152, 157, ['player-50', 'team-2'], null],
].map(([code, codeId, time, end, tags, location, rest], i) => ({
  id: `e-${i + 1}`,
  seq: i,
  code,
  codeId,
  time,
  end,
  states: { 's-period': '1st half' },
  tags,
  receiver: null,
  location,
  to: null,
  outcome: null,
  ...rest,
  asks: asksOf(seedCode(codeId)),
}));

/** The page's one video element, which every Video block shows. Made in the browser only. */
function makeClock() {
  if (typeof document === 'undefined') return null;
  const clock = document.createElement('video');
  clock.src = video;
  clock.preload = 'auto';
  clock.playsInline = true;
  return clock;
}

/**
 * The match's two sides, as team tags: home and away, found by the match's team names; for a sample
 * match (whose teams aren't tags yet), the first two teams. None when they can't be found (a match whose
 * sides aren't teams, like a tennis singles): then players show as one list.
 */
function sidesOf(match, tags) {
  const teams = tags.filter((t) => t.typeId === 'team');
  const named = (match?.teams ?? []).map((name) => teams.find((t) => tagName(t) === name));
  const sample = !match?.datasetId;
  const [home, away] =
    named.length === 2 && named.every(Boolean) ? named : sample ? [teams.find((t) => t.id === 'team-1'), teams.find((t) => t.id === 'team-2')] : [];
  return [
    { tag: home, label: 'Home' },
    { tag: away, label: 'Away' },
  ].filter((s) => s.tag);
}

/** The page for the match in the URL (its events aren't kept per match yet). @param {{ matchId: string }} props */
export function CodingPage({ matchId }) {
  const { token } = antdTheme.useToken();
  const { mode } = useMode();
  const playerTokens = useComponentTokens('Player');
  const layoutTokens = useComponentTokens('Layout');
  const blockTokens = useCodingBlockTokens(token);
  const router = useRouter();
  const template = useTemplate();
  const codeSets = useCodeSets();
  const tagState = useTags();
  const match = useMatch(matchId);
  // The field its Location blocks draw: its dataset's (none, for a sport without one); a sample match's, rugby.
  const dataset = useDataset(match?.datasetId);
  const field = match?.datasetId ? (dataset?.field ? fieldLayouts[dataset.field] : null) : fieldLayouts.rugby;
  const sides = useMemo(() => sidesOf(match, tagState.tags), [match, tagState.tags]);
  const [confirm, confirmHolder] = useConfirm();
  const [pageId, setPageId] = useState(template.pages[0]?.id);
  // The option of each state that's on, by state id (its first, until another's picked).
  const [picked, setPicked] = useState({});
  const [events, setEvents] = useState(() => (match?.datasetId ? [] : seedEvents));
  // The events with what the one after each fills in (who a pass went to, whether it worked, where it ended).
  const resolved = useMemo(() => withNext(events, tagState.tags), [events, tagState.tags]);
  // The event tags, outcomes and the field add to: none at first; the one just coded, or the one picked in
  // Events, on the timeline or in a Matrix, until it's let go (picked again, Done, Enter, Esc, or the empty track).
  const [targetId, setTargetId] = useState(null);
  // Picked to change it (in Events, on the timeline, in a Matrix), rather than just coded: then a code
  // changes its code, instead of recording the next event.
  const [editing, setEditing] = useState(false);
  const [toast, toastHolder] = message.useMessage();
  // What Events shows, when a count is picked in a Matrix: a code, and a tag or a state's option.
  const [filter, setFilter] = useState(null);
  // Edit mode: blocks move, resize and open their settings, and their content (and the keys) wait till Done.
  const [arranging, setArranging] = useState(false);
  // The block whose settings are open, and the page being renamed.
  const [settingsId, setSettingsId] = useState(null);
  const [renamingId, setRenamingId] = useState(null);

  const rootRef = useRef(null);
  const gridRef = useRef(null);
  const parkRef = useRef(null);
  const [clock] = useState(makeClock);
  const clockRef = useMemo(() => ({ current: clock }), [clock]);
  const player = usePlayer(clockRef);

  const page = template.pages.find((p) => p.id === pageId) ?? template.pages[0];
  const blocks = useMemo(() => page?.blocks ?? [], [page]);
  // Where each block is on the grid, fitted into the page's rows so it never scrolls (see fit).
  const rects = useMemo(() => fit(blocks.map((b) => ({ id: b.id, x: b.x, y: b.y, w: b.w, h: b.h }))), [blocks]);
  const stateValues = Object.fromEntries(template.states.map((s) => [s.id, s.options.includes(picked[s.id]) ? picked[s.id] : s.options[0]]));
  const target = resolved.find((e) => e.id === targetId) ?? null;
  const needs = missing(target);
  // The tag type of the player on the event picked: who it went to is one of those too.
  const playerType = tagState.tags.find((t) => target?.tags.includes(t.id) && t.values.team)?.typeId;
  const hostId = blocks.find((b) => b.kind === 'video')?.id ?? null;
  // Every tag type a Tags block shows, on any page: a column each in Events.
  const tagTypes = useMemo(() => {
    const ids = [...new Set(template.pages.flatMap((p) => p.blocks.filter((b) => b.kind === 'tags' && b.tagTypeId).map((b) => b.tagTypeId)))];
    return ids.map((id) => tagState.types.find((t) => t.id === id)).filter(Boolean);
  }, [template.pages, tagState.types]);

  const grid = useGrid(gridRef, {
    rects,
    onMove: (id, x, y) => templateStore.moveBlock(page.id, id, x, y),
    onSwap: (one, two) => templateStore.swapBlocks(page.id, one, two),
    onResize: (id, rect) => templateStore.resizeBlock(page.id, id, rect),
  });

  // The clock goes in the first Video block, or out of sight when the page has none (still playing, for
  // its sound and the timeline). Moved in the same task as the render, so playback never stops.
  useLayoutEffect(() => {
    if (!clock) return;
    const host = hostId && rootRef.current?.querySelector(`[data-clock-host="${hostId}"]`);
    const place = host || parkRef.current;
    if (place && clock.parentNode !== place) place.appendChild(clock);
  });
  useEffect(
    () => () => {
      clock?.pause();
      clock?.remove();
    },
    [clock],
  );

  // The codes a codes block shows, in its set's order.
  const codesOf = useCallback(
    (block) => {
      const set = codeSets.find((s) => s.id === block.codeSetId);
      if (!set) return [];
      return block.codeIds ? set.codes.filter((c) => block.codeIds.includes(c.id)) : set.codes;
    },
    [codeSets],
  );
  // Whether any of a Codes block's codes asks how it turned out: then its outcomes sit under the codes.
  const hasOutcomes = (block) => codesOf(block).some((code) => asksOf(code).outcome);

  // Records a code at the playhead: a fixed length around it, or, for a code that starts and stops,
  // starts one (or stops the one running).
  const record = (code) => {
    if (editing && target) return recode(code);
    const now = player.currentTime;
    const timing = timingOf(code);
    if (timing.mode === 'toggle') {
      const running = events.find((e) => e.running && e.codeId === code.id);
      if (running) {
        setEvents((list) => list.map((e) => (e.id === running.id ? { ...e, running: false, end: Math.max(now, e.time + 1) } : e)));
        return;
      }
    }
    const fixed = timing.mode === 'fixed';
    const event = {
      id: `e-new-${nextEvent}`,
      seq: seedEvents.length + nextEvent++,
      at: now,
      code: code.name,
      codeId: code.id,
      time: fixed ? Math.max(0, now - timing.before) : now,
      end: fixed ? now + timing.after : now,
      running: !fixed || undefined,
      states: stateValues,
      tags: [],
      receiver: null,
      location: null,
      to: null,
      outcome: null,
      asks: asksOf(code),
    };
    setEvents((list) => [event, ...list]);
    setTargetId(event.id);
    setEditing(false);
  };
  const change = (part) => target && setEvents((list) => list.map((e) => (e.id === target.id ? { ...e, ...part(e) } : e)));
  // A tag's team, and the team of the player on an event (who made the pass).
  const teamOf = (id) => tagState.tags.find((t) => t.id === id)?.values.team;
  const teamOfEvent = (e) => e.tags.map(teamOf).find(Boolean);
  // Whether a receiver suits an outcome: a teammate for one that goes to a teammate, an opponent for one
  // that goes to the other side, anyone until there's an outcome, no one for one that goes to no one.
  const receiverFits = (e, asks, outcome, id) =>
    Boolean(id) && sideOf(asks, outcome) !== 'none' && fitsSide(sideOf(asks, outcome), teamOf(id) === teamOfEvent(e));
  // Adds a tag to the event picked (or, on it already, takes it off). A player brings their team along. With
  // its player picked already: on an event that goes to someone (a pass), another player is who it went to;
  // on one that takes any number (a double tackle), they're added; otherwise they swap, team and all.
  const addTag = (tag) =>
    change((e) => {
      const tagOf = (id) => tagState.tags.find((t) => t.id === id);
      if (e.receiver === tag.id) return { receiver: null };
      if (e.tags.includes(tag.id)) return { tags: e.tags.filter((id) => id !== tag.id) };
      const team = tag.values.team;
      const others = e.tags.filter((id) => tagOf(id)?.typeId === tag.typeId);
      let tags = e.tags;
      // Who it went to: from the side its outcome (as picked) says, or, with none picked, either, and then
      // the outcome is what that means (a teammate: complete; an opponent: intercepted). Not for an outcome
      // that goes to no one: then another player swaps the one who made it, as for any other code.
      const side = sideOf(e.asks, e.outcome);
      if (team && others.length && e.asks.receiver && side !== 'none') {
        const same = team === teamOf(others[0]);
        if (!fitsSide(side, same)) return {};
        return { receiver: tag.id, ...(!e.outcome && e.asks.outcome && { outcome: outcomeFor(e.asks, same ? 'team' : 'opponent') }) };
      }
      if (team && others.length) {
        if (!e.asks.multiple) {
          // The one before goes, and its team, unless it's this one's too.
          const gone = new Set([...others, ...others.map((id) => tagOf(id)?.values.team).filter((t) => t && t !== team)]);
          tags = tags.filter((id) => !gone.has(id));
        }
      }
      return { tags: [...tags, tag.id, ...(team && !tags.includes(team) ? [team] : [])] };
    });
  // A spot on the field: where it happened; or, for an event that goes somewhere, where it started, then
  // where it ended (a start again, once both are picked). A drag gives both at once. Guesses don't count.
  const placeOnField = ({ from, to }) =>
    change((e) => {
      if (!e.asks.path) return { location: from };
      if (to) return { location: from, to };
      return e.location && !e.to ? { to: from } : { location: from, to: null };
    });
  // An event's start or end moved (its clip's handles on the timeline, or I and O), at least half a second
  // long. Ending one that starts and stops stops it.
  const retime = (id, { start, end }) =>
    setEvents((list) =>
      list.map((e) => {
        if (e.id !== id) return e;
        const time = start === undefined ? e.time : Math.max(0, Math.min(start, (e.running ? player.currentTime : e.end) - 0.5));
        if (end === undefined) return { ...e, time };
        return { ...e, time, end: Math.max(end, time + 0.5), running: undefined };
      }),
    );
  // The event being edited, given another code: what the new code doesn't ask for comes off (an outcome it
  // doesn't have, who it went to, where it ended); its time, players and place stay.
  const recode = (code) =>
    change((e) => {
      const asks = asksOf(code);
      return {
        code: code.name,
        codeId: code.id,
        asks,
        outcome: asks.outcome?.options.includes(e.outcome) ? e.outcome : null,
        receiver: asks.receiver && receiverFits(e, asks, asks.outcome?.options.includes(e.outcome) ? e.outcome : null, e.receiver) ? e.receiver : null,
        to: asks.path ? e.to : null,
      };
    });
  // Deletes an event (with Delete, the Events bar, or its row's menu), with Undo for a few seconds: it goes
  // back where it was.
  const removeEvent = (id) => {
    const at = events.findIndex((e) => e.id === id);
    const gone = events[at];
    if (!gone) return;
    setEvents((list) => list.filter((e) => e.id !== id));
    if (id === targetId) setTargetId(null);
    const key = `deleted-${id}`;
    toast.open({
      key,
      duration: 5,
      content: (
        <span className="coding-toast">
          {gone.code} at {formatTime(gone.time)} deleted
          <Button
            type="link"
            size="small"
            onClick={() => {
              setEvents((list) => [...list.slice(0, at), gone, ...list.slice(at)]);
              toast.destroy(key);
            }}
          >
            Undo
          </Button>
        </span>
      ),
    });
  };
  // An outcome, picked (or, picked already, taken off: back to the next event's guess, if there is one).
  // A receiver who doesn't suit it comes off (a teammate, once it's intercepted; anyone, into touch).
  const pickOutcome = (outcome) =>
    change((e) => {
      const next = e.outcome === outcome ? null : outcome;
      return { outcome: next, ...(e.receiver && !receiverFits(e, e.asks, next, e.receiver) && { receiver: null }) };
    });

  // The keys of the buttons on this page: a code's records it, a tag's adds it, an outcome's (under the
  // codes of a set that has outcomes) picks it.
  const keyed = new Map();
  for (const block of blocks) {
    if (block.kind === 'codes') {
      for (const code of codesOf(block)) keyed.set(template.keys[`code:${code.id}`], { code });
      if (hasOutcomes(block))
        target?.asks.outcome?.options.slice(0, OUTCOME_KEYS).forEach((outcome, i) => keyed.set(template.keys[`outcome:${i}`], { outcome }));
    }
    if (block.kind === 'tags') for (const tag of tagState.tags.filter((t) => t.typeId === block.tagTypeId)) keyed.set(template.keys[`tag:${tag.id}`], { tag });
  }
  keyed.delete(undefined);
  const onKeyRef = useRef(null);
  useLayoutEffect(() => {
    onKeyRef.current = (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest?.('input:not([type="radio"]):not([type="checkbox"]), textarea, [contenteditable="true"], .ant-select, .ant-popover')) return;
      // In edit mode the keys don't code; Esc is Done (once nothing it opened, a block's or the states'
      // settings, is still open: Esc closes that first).
      if (arranging) {
        if (e.key === 'Escape' && !settingsId && !document.querySelector('.ant-popover:not(.ant-popover-hidden)')) setArranging(false);
        return;
      }
      // Enter: done with the picked event, as Done is, so tagging one ends without reaching for the mouse.
      // Also on a code, outcome or tag button (where focus is left after a click): Enter would press it
      // again and take off what was just added. Not on any other control, which Enter presses (Delete, a
      // tab, a menu, a row in Events), nor once the player's used it (saving a clip).
      if (target && e.key === 'Enter' && !e.defaultPrevented) {
        const control = e.target.closest?.('button, a[href], [role="button"], [role="menuitem"], [role="tab"], [role="option"], [role="row"]');
        if (control && !control.matches('.coding-code, .coding-tag')) return;
        e.preventDefault();
        setTargetId(null);
        return;
      }
      // Delete (or Backspace): the picked event goes, with Undo.
      if (target && (e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault();
        removeEvent(target.id);
        return;
      }
      // I and O: the picked event starts, or ends, at the playhead (as In and Out do in an editor).
      if (target && (e.key === 'i' || e.key === 'o')) {
        e.preventDefault();
        retime(target.id, e.key === 'i' ? { start: player.currentTime } : { end: player.currentTime });
        return;
      }
      const button = keyed.get(e.key.toLowerCase());
      if (!button) return;
      e.preventDefault();
      if (button.code) record(button.code);
      else if (button.outcome) pickOutcome(button.outcome);
      else addTag(button.tag);
    };
  });
  useEffect(() => {
    const onKey = (e) => onKeyRef.current?.(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // A new block goes in the highest free place it fits (smaller, or with room made, if it must), and opens its settings.
  const addBlock = (kind) => {
    const { w, h } = newBlock(kind);
    const place = placeNew([...rects.values()], w, h);
    if (!place) return;
    setArranging(true);
    setSettingsId(templateStore.addBlock(page.id, kind, place).id);
  };
  const finishArranging = () => {
    setSettingsId(null);
    setArranging(false);
  };
  const removeBlock = (block) => {
    setSettingsId(null);
    templateStore.removeBlock(page.id, block.id);
  };

  const addPage = () => {
    const created = templateStore.addPage(`Page ${template.pages.length + 1}`);
    setPageId(created.id);
    setRenamingId(created.id);
  };
  const onPageAction = (key) => {
    if (key === 'rename') setRenamingId(page.id);
    if (key === 'duplicate') setPageId(templateStore.duplicatePage(page.id).id);
    if (key === 'delete') {
      const remove = () => {
        const at = template.pages.findIndex((p) => p.id === page.id);
        templateStore.removePage(page.id);
        setPageId(template.pages[at === 0 ? 1 : at - 1]?.id);
      };
      if (!blocks.length) remove();
      else
        confirm({
          title: `Delete ${page.name}?`,
          content: `Its ${blocks.length === 1 ? 'block goes' : `${blocks.length} blocks go`} with it. The events coded on it stay.`,
          okText: 'Delete',
          okButtonProps: { danger: true },
          onOk: remove,
        });
    }
  };
  // Picking an event (in Events, or a count in a Matrix): the video goes to it, and it's the one tags add to.
  const pick = (event) => {
    setTargetId(event.id);
    setEditing(true);
    player.onSeek(event.time);
  };

  /** One block's widget: its header and frame, and what it shows, by kind. */
  const renderBlock = (block) => {
    const frame = {
      block,
      settings: <BlockSettings pageId={page.id} block={block} codesOf={codesOf} onRemove={() => removeBlock(block)} />,
      settingsOpen: settingsId === block.id,
      onSettingsOpen: (open) => setSettingsId(open ? block.id : null),
      rect: rects.get(block.id),
      lifted: grid.moving?.id === block.id,
      swapping: grid.moving?.place?.swap === block.id,
      resizing: grid.resizingId === block.id,
      arranging,
      onPickUp: (e) => arranging && grid.startMove(block.id, e),
      onHeadClick: grid.swallowClick,
      onResizeStart: (corner, e) => grid.startResize(block.id, corner, e),
      vars: themeVars(token),
    };
    // A Tags, Location or Codes block (for its outcomes) says so, in green, only when the event picked's code asks for what
    // it gives; or, quietly, that what it shows was guessed from the next event.
    const adding = (wanted, ask) => target && wanted && { live: true, status: ask };
    // Coding, what's left can wait for the next code; editing, a code changes this one instead.
    const orNext = editing ? '' : ', or code what’s next';
    const guessedFrom = (part) => target?.guessed[part] && { note: `Guessed from ${target.next.code} at ${formatTime(target.next.time)}` };

    if (block.kind === 'video') {
      return (
        <Widget key={block.id} {...frame}>
          <VideoView block={block} host={block.id === hostId} clock={clock} states={Object.values(stateValues)} onPlayPause={player.onPlayPause} />
        </Widget>
      );
    }
    if (block.kind === 'events') {
      return (
        <EventsWidget
          key={block.id}
          frame={frame}
          events={resolved}
          now={player.currentTime}
          targetId={target?.id}
          tagTypes={tagTypes}
          states={template.states}
          tags={tagState.tags}
          filter={filter}
          onClearFilter={() => setFilter(null)}
          // Picked again, a row lets go, as a clip on the timeline does.
          onPick={(e) => (e.id === target?.id ? setTargetId(null) : pick(e))}
          editing={editing}
          onDone={() => setTargetId(null)}
          onDelete={removeEvent}
        />
      );
    }
    if (block.kind === 'matrix') {
      return (
        <Widget key={block.id} {...frame}>
          <Matrix
            by={block.by}
            events={resolved}
            tags={tagState.tags}
            types={tagState.types}
            states={template.states}
            filter={filter}
            onPick={(next, first) => {
              setFilter(next);
              if (first) pick(first);
            }}
          />
        </Widget>
      );
    }
    if (block.kind === 'location') {
      const ask = needs.location
        ? target.asks.path
          ? `Tap where ${target.code} started, then ended`
          : `Tap where ${target.code} happened`
        : `Tap where it ended${orNext}`;
      return (
        <LocationWidget
          key={block.id}
          frame={frame}
          head={adding(needs.location || needs.to, ask) || guessedFrom('to')}
          field={field}
          location={target?.location}
          to={target?.to}
          guessed={target?.guessed.to}
          live={needs.location || needs.to}
          label={target ? `Where ${target.code} happened` : 'Field'}
          onPick={placeOnField}
        />
      );
    }
    if (block.kind === 'codes') {
      const outcomes = hasOutcomes(block);
      const options = target?.asks.outcome?.options ?? [];
      // Waiting on how the event picked turned out: the block says so, in green, as Tags and Location do.
      const asking =
        outcomes &&
        (adding(needs.outcome, target?.asks.receiver ? `Pick how it turned out${orNext}` : `Pick how ${target?.code} turned out`) || guessedFrom('outcome'));
      // Editing: a code changes the event's, and the header says so (unless it's waiting on an outcome).
      const changing = editing && target && { note: `Press a code to change ${target.code}` };
      return (
        <Widget
          key={block.id}
          {...frame}
          {...(asking || changing)}
          // The set's name, unless the header's saying what the block's waiting on, or what a code does.
          extra={!asking && !changing && <span className="coding-quiet coding-small coding-ellipsis">{codeSetStore.get(block.codeSetId)?.name}</span>}
        >
          <div className="coding-pad-body">
            <div className="coding-codes">
              {codesOf(block).map((code) => {
                const key = template.keys[`code:${code.id}`];
                const running = events.find((e) => e.running && e.codeId === code.id);
                const toggle = timingOf(code).mode === 'toggle';
                return (
                  <button
                    key={code.id}
                    type="button"
                    className="coding-code"
                    data-live={running ? true : undefined}
                    // The code of the event picked: the one its outcome, player and place go on.
                    data-current={target?.codeId === code.id || undefined}
                    aria-pressed={toggle ? Boolean(running) : undefined}
                    // The whole name on hover, where four across cuts a long one short.
                    title={
                      editing && target
                        ? `Change ${target.code} to ${code.name}`
                        : toggle
                          ? running
                            ? `Stop ${code.name}`
                            : `Start ${code.name}; press again to stop`
                          : code.name
                    }
                    onClick={() => record(code)}
                  >
                    <span className="coding-code-name">
                      {running ? <span className="coding-dot" aria-hidden /> : toggle && <span className="coding-ring" aria-hidden />}
                      <span className="coding-ellipsis">{code.name}</span>
                    </span>
                    {running && <span className="coding-code-elapsed coding-num">{formatTime(Math.max(0, player.currentTime - running.time))}</span>}
                    {key && <kbd className="coding-kbd">{key.toUpperCase()}</kbd>}
                  </button>
                );
              })}
            </div>
            {/* How the event picked turned out, under the codes, set off by a hairline. Always there in a set
                with outcomes (a line saying why when there's nothing to pick), so the codes never move. */}
            {outcomes && (
              <section className="coding-outcome" aria-label="Outcome">
                <span className="coding-outcome-name">Outcome</span>
                {options.length ? (
                  <div className="coding-codes">
                    {options.map((outcome, i) => {
                      const key = i < OUTCOME_KEYS ? template.keys[`outcome:${i}`] : undefined;
                      const on = target.outcome === outcome;
                      return (
                        <button
                          key={outcome}
                          type="button"
                          className="coding-code"
                          aria-pressed={on}
                          data-guessed={(on && target.guessed.outcome) || undefined}
                          title={outcome}
                          onClick={() => pickOutcome(outcome)}
                        >
                          <span className="coding-code-name">
                            <span className="coding-ellipsis">{outcome}</span>
                          </span>
                          {key && <kbd className="coding-kbd">{key.toUpperCase()}</kbd>}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="coding-quiet coding-note coding-outcome-empty">
                    {target ? `${target.code} has no outcomes.` : 'Code an event, or pick one, to set how it turned out.'}
                  </p>
                )}
              </section>
            )}
          </div>
        </Widget>
      );
    }
    // Tags: the one tag type it shows (its name is in the block's header). Players: who did it, then (for
    // an event that goes to someone) who it went to.
    const receiving = needs.receiver && block.tagTypeId === playerType;
    // An outcome that goes to a teammate, or to the other side (as picked, not guessed): the players on the
    // side it doesn't go to can't be picked as who received it (the one who made it still can, to take off).
    const side = target && !target.guessed.outcome ? sideOf(target.asks, target.outcome) : null;
    const passerTeam = target && teamOfEvent(target);
    const blocked =
      target?.asks.receiver && passerTeam && (side === 'team' || side === 'opponent')
        ? new Set(
            tagState.tags
              .filter(
                (t) => t.typeId === block.tagTypeId && t.values.team && !target.tags.includes(t.id) && (t.values.team === passerTeam) !== (side === 'team'),
              )
              .map((t) => t.id),
          )
        : null;
    const wonBy = sideOf(target?.asks, target?.outcome) === 'opponent';
    return (
      <TagsWidget
        key={block.id}
        frame={{
          ...frame,
          ...(adding(needs.tag, `Pick one for ${target?.code}`) ||
            adding(receiving, `${wonBy ? 'Pick who won it' : 'Pick who it went to'}${orNext}`) ||
            (block.tagTypeId === playerType && guessedFrom('receiver'))),
        }}
        sides={sides}
        type={tagState.types.find((t) => t.id === block.tagTypeId)}
        tags={tagState.tags}
        keys={template.keys}
        added={target?.tags ?? []}
        receiver={target?.receiver}
        guessed={target?.guessed.receiver}
        blocked={blocked}
        blockedWhy={blocked && `${target.outcome} goes to ${side === 'team' ? 'a teammate' : 'the other side'}`}
        onTag={addTag}
      />
    );
  };

  const addMenu = {
    className: 'coding-add-menu',
    items: blockKinds.map((k) => ({
      key: k.kind,
      icon: kindIcon[k.kind],
      label: (
        <span className="coding-add-item">
          <span className="coding-strong">{k.name}</span>
          <span className="coding-quiet">{k.description}</span>
        </span>
      ),
    })),
    onClick: ({ key }) => addBlock(key),
  };

  return (
    // In the app's shell, beside its sidebar, as a workspace: the page fills the room, nothing scrolls.
    <AppFrame bleed>
      <div
        ref={rootRef}
        className="coding"
        style={{
          ...wizardVars(token),
          ...themeVars(token),
          // The blocks' header tints (Coding Block's headerBg, headerArrangingBg).
          ...codingBlockVars(blockTokens),
          '--coding-live': token.colorSuccess,
          // As text (a prompt, a running clock): darker on light, where the bright green reads at 2.3:1; ~5.4:1 here.
          '--coding-live-text': mode === 'dark' ? token.colorSuccess : `color-mix(in srgb, ${token.colorSuccess} 62%, #000)`,
          '--coding-live-bg': token.colorSuccessBg,
          '--coding-top-line': `${sidebarTopLine(token)}px`,
          // Light: the layout grey lifted toward white, so white blocks sit on it without borders and the
          // period's grey track still reads. Dark: every page's ground (theme.js, Layout's bodyBg), a step
          // lighter than the sidebar.
          '--coding-page-bg':
            mode === 'dark' ? (layoutTokens.bodyBg ?? token.colorBgLayout) : `color-mix(in srgb, ${token.colorBgLayout} 60%, ${token.colorBgContainer})`,
        }}
      >
        {confirmHolder}
        {toastHolder}
        <header className="coding-header">
          <Button type="text" icon={<ArrowLeftOutlined />} aria-label="Back to matches" onClick={() => router.push('/matches')} />
          <h1 className="coding-title">{match?.name ?? template.name}</h1>
          <span className="coding-divider" aria-hidden />
          <PageTabs
            pages={template.pages}
            activeId={page?.id}
            renamingId={renamingId}
            onSelect={(id) => {
              setSettingsId(null);
              setPageId(id);
            }}
            onRename={(id, name) => {
              if (name.trim()) templateStore.renamePage(id, name.trim());
              setRenamingId(null);
            }}
            onAction={onPageAction}
            onAdd={addPage}
          />
          <span style={{ flex: 1 }} />
          {/* The states, Edit and + Block: one group, 8px apart. */}
          <div className="coding-header-actions">
            <States
              states={template.states}
              values={stateValues}
              editable={arranging}
              onChange={(id, value) => setPicked((p) => ({ ...p, [id]: value }))}
              vars={themeVars(token)}
            />
            {/* Edit mode: the layout, block settings and states change; Done (or Esc) goes back to coding. */}
            {arranging ? (
              <Button className="coding-mode" icon={<CheckOutlined />} onClick={finishArranging}>
                Done
              </Button>
            ) : (
              <Button className="coding-mode" icon={<EditOutlined />} onClick={() => setArranging(true)}>
                Edit
              </Button>
            )}
            <Dropdown trigger={['click']} placement="bottomRight" menu={addMenu}>
              <Button type="primary" icon={<PlusOutlined />}>
                Block
              </Button>
            </Dropdown>
          </div>
        </header>

        <main ref={gridRef} className="coding-grid" data-arranging={arranging || undefined} aria-label={page ? `${page.name} page` : 'Page'}>
          {blocks.map(renderBlock)}
          {/* Where the block in hand would go, when it's not a swap (the block it'd swap with says so itself):
              the place it'd snap to, or, where it would overlap another, the same in red with "No room". */}
          {grid.moving?.place && !grid.moving.place.swap && (
            <div
              className="coding-ghost"
              data-blocked={grid.moving.place.blocked || undefined}
              aria-hidden
              style={{
                gridColumn: `${grid.moving.place.x + 1} / span ${grid.moving.place.w}`,
                gridRow: `${grid.moving.place.y + 1} / span ${grid.moving.place.h}`,
              }}
            >
              {grid.moving.place.blocked && <span className="coding-pill">No room</span>}
            </div>
          )}
          {/* An empty page offers the kinds of block right there, one press to add one, rather than a menu
              that drops from a button in the middle of the page over the player bar. */}
          {!blocks.length && (
            <div className="coding-empty">
              <p className="coding-strong">This page is empty</p>
              <p className="coding-quiet">Pick a block to start it with. Add more any time with + Block.</p>
              <div className="coding-empty-kinds">
                {blockKinds.map((k) => (
                  <button key={k.kind} type="button" className="coding-empty-kind" onClick={() => addBlock(k.kind)}>
                    <span className="coding-empty-kind-name">
                      {kindIcon[k.kind]}
                      <span className="coding-strong">{k.name}</span>
                    </span>
                    <span className="coding-quiet">{k.description}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* The player bar, as in the playlist: the transport, then the match's timeline with every event on
            it as a clip, from its start to its end (one still running, to the playhead), on lanes where they
            overlap. The event picked is the clip picked: its ends drag (or arrow a frame at a time) to change
            how long it is, as I and O set them to the playhead. Two minutes across, zoomable, the whole
            match in the strip under it. */}
        <div className="coding-player" style={{ background: playerTokens.barBg ?? token.colorBgLayout }}>
          <PlayerControls
            {...player}
            span={120}
            clips={resolved.map((e) => {
              const who = tagState.tags.find((t) => e.tags.includes(t.id) && t.values.team);
              return {
                id: e.id,
                start: e.time,
                end: e.running ? Math.max(player.currentTime, e.time + 0.5) : e.end,
                title: who ? `${e.code} · ${tagName(who)}` : e.code,
              };
            })}
            // No full screen: the page is the workspace.
            onFullscreenChange={undefined}
            selectedClipId={target?.id ?? null}
            // Picking a clip picks its event (and goes to it); letting go of it (Esc, or the empty track) lets go of the event.
            onSelectedClipChange={(id) => {
              setTargetId(id);
              setEditing(Boolean(id));
            }}
            onClipChange={(clip) => {
              // One still running ends at the playhead: its end, dragged, stops it there.
              const was = events.find((e) => e.id === clip.id);
              const shownEnd = was?.running ? Math.max(player.currentTime, was.time + 0.5) : was?.end;
              retime(clip.id, { start: clip.start, ...(Math.abs(clip.end - shownEnd) > 0.01 && { end: clip.end }) });
            }}
          />
        </div>
        {/* Where the clock waits while the page has no Video block. */}
        <div ref={parkRef} className="coding-park" aria-hidden />
      </div>
    </AppFrame>
  );
}

/**
 * The template's states in the bar (Period: 1st half, 2nd half…; Possession: Home, Away), one option of
 * each on at a time; every event takes them. In edit mode a pencil slides out at their end, in the same
 * track, and edits them: their names, options and how many. Short of room (a narrower window), each is a
 * compact select instead, so the page tabs keep theirs.
 */
function States({ states, values, editable, onChange, vars }) {
  const [editing, setEditing] = useState(false);
  const roomy = useMediaQuery('(min-width: 1400px)');
  const update = (id, part) => templateStore.setStates(states.map((s) => (s.id === id ? { ...s, ...part } : s)));
  return (
    <span className="coding-states" data-joined={roomy || undefined} data-editable={editable || undefined}>
      {states
        .filter((s) => s.options.length)
        .map((s) =>
          roomy ? (
            <Segmented key={s.id} aria-label={s.name} value={values[s.id]} onChange={(value) => onChange(s.id, value)} options={s.options} />
          ) : (
            <Select
              key={s.id}
              variant="filled"
              aria-label={s.name}
              popupMatchSelectWidth={false}
              value={values[s.id]}
              onChange={(value) => onChange(s.id, value)}
              options={s.options.map((o) => ({ value: o, label: o }))}
            />
          ),
        )}
      {/* Edit mode only: it opens out of the track's end (see .coding-states-edit). */}
      <span className="coding-states-edit" inert={!editable || undefined}>
        <span className="coding-states-edit-inner">
          <Popover
            trigger="click"
            placement="bottomRight"
            arrow={false}
            open={editable && editing}
            onOpenChange={setEditing}
            destroyOnHidden
            styles={{ container: { padding: 0 } }}
            content={
              <div style={vars} className="coding-settings coding-states-editor">
                <p className="coding-quiet coding-note">
                  What holds until it changes, like the period. Coders keep the one they’re in picked; every event takes it.
                </p>
                {states.map((s) => (
                  <div key={s.id} className="coding-state-edit">
                    <div className="coding-state-edit-head">
                      <Input aria-label="State name" value={s.name} onChange={(e) => update(s.id, { name: e.target.value })} />
                      <Tooltip title={`Delete ${s.name || 'state'}`}>
                        <Button
                          type="text"
                          icon={<DeleteOutlined />}
                          aria-label={`Delete ${s.name || 'state'}`}
                          onClick={() => templateStore.setStates(states.filter((x) => x.id !== s.id))}
                        />
                      </Tooltip>
                    </div>
                    <Select
                      aria-label={`${s.name} options`}
                      mode="tags"
                      open={false}
                      suffixIcon={null}
                      tokenSeparators={[',']}
                      placeholder="Type an option and press Enter"
                      value={s.options}
                      onChange={(next) => update(s.id, { options: [...new Set(next.map((o) => o.trim()).filter(Boolean))] })}
                    />
                  </div>
                ))}
                <Button
                  type="dashed"
                  block
                  icon={<PlusOutlined />}
                  onClick={() => templateStore.setStates([...states, { id: templateStore.newStateId(), name: 'New state', options: [] }])}
                >
                  Add state
                </Button>
              </div>
            }
          >
            <Tooltip title="Edit states">
              <Button type="text" className="coding-states-pencil" icon={<EditOutlined />} aria-label="Edit states" />
            </Tooltip>
          </Popover>
        </span>
      </span>
    </span>
  );
}

/**
 * The template's pages, as tabs: the open one has a chevron for its menu (Rename, Duplicate, Delete),
 * and + adds one, named to be renamed there and then.
 */
function PageTabs({ pages, activeId, renamingId, onSelect, onRename, onAction, onAdd }) {
  return (
    <div className="coding-pages" role="tablist" aria-label="Pages">
      {pages.map((p) => {
        if (p.id === renamingId) {
          return (
            <Input
              key={p.id}
              size="small"
              className="coding-page-rename"
              autoFocus
              defaultValue={p.name}
              aria-label="Page name"
              onFocus={(e) => e.target.select()}
              onPressEnter={(e) => onRename(p.id, e.currentTarget.value)}
              onBlur={(e) => onRename(p.id, e.currentTarget.value)}
              onKeyDown={(e) => e.key === 'Escape' && onRename(p.id, '')}
            />
          );
        }
        const active = p.id === activeId;
        const tab = (
          <button key={p.id} type="button" role="tab" aria-selected={active} className="coding-page" onClick={active ? undefined : () => onSelect(p.id)}>
            {p.name}
            {active && <DownOutlined className="coding-page-chevron" aria-hidden />}
          </button>
        );
        if (!active) return tab;
        return (
          <Dropdown
            key={p.id}
            trigger={['click']}
            placement="bottomLeft"
            menu={{
              items: [
                { key: 'rename', icon: <EditOutlined />, label: 'Rename' },
                { key: 'duplicate', icon: <CopyOutlined />, label: 'Duplicate' },
                { type: 'divider' },
                { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true, disabled: pages.length === 1 },
              ],
              onClick: ({ key }) => onAction(key),
            }}
          >
            {tab}
          </Dropdown>
        );
      })}
      <Tooltip title="Add page">
        <Button type="text" size="small" icon={<PlusOutlined />} aria-label="Add page" onClick={onAdd} />
      </Tooltip>
    </div>
  );
}

/**
 * A block on the page's grid: a header with its name (and a chevron for its settings), anything the
 * block adds there, and its content. Its header drags it (to swap with another, or to free space); its
 * corners resize it. It fills its place on the grid; a list scrolls inside, a video letterboxes.
 */
function Widget({
  block,
  rect,
  settings,
  settingsOpen,
  onSettingsOpen,
  arranging,
  lifted,
  swapping,
  resizing,
  onPickUp,
  onHeadClick,
  onResizeStart,
  vars,
  live,
  status,
  note,
  extra,
  children,
}) {
  return (
    <section
      className="coding-widget"
      aria-label={block.name}
      style={rect && { gridColumn: `${rect.x + 1} / span ${rect.w}`, gridRow: `${rect.y + 1} / span ${rect.h}` }}
      data-block-id={block.id}
      data-kind={block.kind}
      data-live={live || undefined}
      data-arranging={arranging || undefined}
      data-lifted={lifted || undefined}
      data-swapping={swapping || undefined}
      data-resizing={resizing || undefined}
    >
      <header className="coding-widget-head" onPointerDown={onPickUp} onClickCapture={arranging ? onHeadClick : undefined}>
        {/* Coding, its name is only its name; in edit mode it opens the block's settings. Same place either way. */}
        {!arranging ? (
          <h2 className="coding-widget-title" data-static>
            <span className="coding-widget-icon" aria-hidden>
              {kindIcon[block.kind]}
            </span>
            <span className="coding-ellipsis">{block.name || 'Untitled'}</span>
          </h2>
        ) : (
          <Popover
            trigger="click"
            placement="bottomLeft"
            arrow={false}
            open={settingsOpen}
            onOpenChange={onSettingsOpen}
            destroyOnHidden
            styles={{ container: { padding: 0 } }}
            content={<div style={vars}>{settings}</div>}
          >
            <button
              type="button"
              className="coding-widget-title"
              aria-haspopup="dialog"
              aria-expanded={settingsOpen}
              aria-label={`${block.name || 'Untitled'} settings`}
            >
              <span className="coding-widget-icon" aria-hidden>
                {kindIcon[block.kind]}
              </span>
              <span className="coding-ellipsis">{block.name || 'Untitled'}</span>
              <DownOutlined className="coding-widget-chevron" aria-hidden />
            </button>
          </Popover>
        )}
        {status && <span className="coding-small coding-live-text coding-ellipsis">{status}</span>}
        {!status && note && <span className="coding-small coding-quiet coding-ellipsis">{note}</span>}
        <span className="coding-widget-fill" />
        {extra && (
          <span className="coding-widget-extra" inert={arranging || undefined}>
            {extra}
          </span>
        )}
        {arranging && <HolderOutlined className="coding-widget-grip" aria-hidden />}
      </header>
      {/* In edit mode its content waits: nothing in it can be pressed by mistake. */}
      <div className="coding-widget-body" inert={arranging || undefined}>
        {children}
      </div>
      {/* Its size as it's resized, in columns × rows; or, with another block over it, that they'd swap. */}
      {resizing && rect && (
        <span className="coding-pill coding-num" aria-live="polite">
          {rect.w} × {rect.h}
        </span>
      )}
      {swapping && <span className="coding-pill">Swap</span>}
      {arranging &&
        ['nw', 'ne', 'sw', 'se'].map((corner) => (
          <span key={corner} className="coding-corner" data-corner={corner} onPointerDown={(e) => onResizeStart(corner, e)} aria-hidden />
        ))}
    </section>
  );
}

/**
 * A Video block: the clock itself, in the page's first one, or its frames drawn at this block's angle.
 * Pressing it plays or pauses. The states as they are show in its corner.
 */
function VideoView({ block, host, clock, states, onPlayPause }) {
  return (
    <div className="coding-video" data-angle={block.angle} onClick={onPlayPause}>
      {host ? <div className="coding-video-host" data-clock-host={block.id} /> : <Mirror clock={clock} angle={block.angle} />}
      {states.length > 0 && <span className="coding-video-chip">{states.join(' · ')}</span>}
    </div>
  );
}

const TIGHT = 1.8;

/** The clock's frames, drawn to fit, closer in for a tight angle: another angle on the same moment. */
function Mirror({ clock, angle }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !clock) return undefined;
    const context = canvas.getContext('2d');
    let frame;
    const draw = () => {
      const ratio = window.devicePixelRatio || 1;
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
      if (clock.readyState >= 2 && clock.videoWidth) {
        const zoom = angle === 'tight' ? TIGHT : 1;
        const scale = Math.min(width / clock.videoWidth, height / clock.videoHeight) * zoom;
        const w = clock.videoWidth * scale;
        const h = clock.videoHeight * scale;
        context.clearRect(0, 0, width, height);
        context.drawImage(clock, (width - w) / 2, (height - h) / 2, w, h);
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [clock, angle]);
  return <canvas ref={ref} className="coding-mirror" aria-hidden />;
}

/** Whether an event counts in a matrix's column: it has the tag, the state's that option, or it worked (or didn't). */
const inColumn = (event, by, value) =>
  by === 'outcome'
    ? Boolean(event.outcome) && succeeded(event.asks, event.outcome) === (value === 'worked')
    : by.startsWith('tag:')
      ? event.tags.includes(value)
      : event.states[by.slice(6)] === value;

/**
 * The Events block, as a table (Sportscode's sorter, Hudl's breakdown columns): when, the code, a column
 * for each tag type and state, and where. In match time, earliest first (Time pressed turns it round), or
 * by Code (pressed again to turn round, a third time back to time); filtered by code from the Code header,
 * searchable, and narrowed to a Matrix's count when one's picked. Picking a row goes to it and makes it the
 * one tags add to (picked again, it lets go); the row picked is scrolled into view, so one just coded is
 * seen where it falls. What its code asked for and it hasn't got shows, in green, in its column.
 */
/** Events' order at first: match time, earliest first. */
const byTime = { by: 'time', desc: false };

function EventsWidget({ frame, events, now, targetId, editing, tagTypes, states, tags, filter, onClearFilter, onPick, onDone, onDelete }) {
  const { token } = antdTheme.useToken();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(/** @type {{ by: 'time' | 'code', desc: boolean }} */ (byTime));
  // What each column's filter has ticked (none: all of them): codes by name, under 'code'; a tag type's
  // tags by id, under its id.
  const [ticked, setTicked] = useState(/** @type {Record<string, string[]>} */ ({}));
  const bodyRef = useRef(null);
  const picked = events.find((e) => e.id === targetId);
  const nameOf = (id) => tagName(tags.find((t) => t.id === id));
  const q = query.trim().toLowerCase();
  // Who's on an event: who did it and who it went to.
  const involved = (e) => (e.receiver ? [...e.tags, e.receiver] : e.tags);
  // Each filter's options: what's on the events, A to Z, with how many events each is on.
  const optionsFor = (column) => {
    const counts = new Map();
    for (const e of events) {
      const values = column === 'code' ? [e.code] : [...new Set(involved(e).filter((id) => tags.find((t) => t.id === id)?.typeId === column))];
      for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    return [...counts]
      .map(([value, count]) => ({ value, label: column === 'code' ? value : nameOf(value), count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  };
  const columnFilters = ['code', ...tagTypes.map((t) => t.id)].map((column) => {
    const options = optionsFor(column);
    return { column, options, on: (ticked[column] ?? []).filter((v) => options.some((o) => o.value === v)) };
  });
  const filtered = columnFilters.some((f) => f.on.length);
  const shown = events
    .filter((e) => !filter || (e.code === filter.code && inColumn(e, filter.by, filter.value)))
    .filter((e) => columnFilters.every(({ column, on }) => !on.length || (column === 'code' ? on.includes(e.code) : involved(e).some((id) => on.includes(id)))))
    .filter((e) => !q || [e.code, ...e.tags.map(nameOf), ...Object.values(e.states)].some((s) => s.toLowerCase().includes(q)))
    .sort((a, b) => (sort.by === 'code' ? a.code.localeCompare(b.code) || a.time - b.time : a.time - b.time || a.seq - b.seq) * (sort.desc ? -1 : 1));
  // The row picked, scrolled into view under the sticky header (only as far as it takes; not the page),
  // and kept there as the block gets shorter: a new event can add a lane to the timeline, which grows.
  useEffect(() => {
    const body = bodyRef.current?.closest('.coding-widget-body');
    if (!targetId || !body) return;
    const reveal = () => {
      const row = body.querySelector(`[data-event-id="${targetId}"]`);
      if (!row) return;
      const r = row.getBoundingClientRect();
      const box = body.getBoundingClientRect();
      const top = box.top + (body.querySelector('.coding-thead')?.offsetHeight ?? 0);
      if (r.top < top) body.scrollTop -= top - r.top;
      else if (r.bottom > box.bottom) body.scrollTop += r.bottom - box.bottom;
    };
    const observer = new ResizeObserver(reveal);
    observer.observe(body);
    return () => observer.disconnect();
  }, [targetId, shown.length]);
  // An Outcome column once any event's code has outcomes.
  const outcomes = events.some((e) => e.asks.outcome);
  // Codes are short and players long ("Marcus Hale → Marcus Pereira"): the players get the most room.
  const columns = `52px minmax(88px, 0.8fr) repeat(${tagTypes.length}, minmax(140px, 1.8fr))${outcomes ? ' minmax(112px, 1fr)' : ''} repeat(${states.length}, minmax(80px, 0.6fr)) 28px 32px`;
  // A guess from the next event: quieter, and says where it came from, in the app's tooltip (placed clear
  // of the block's and the window's edges) rather than the browser's own, which sits wherever it likes.
  const guess = (e, part, children) =>
    e.guessed[part] ? (
      <Tooltip title={`Guessed from ${e.next.code} at ${formatTime(e.next.time)}`}>
        <span className="coding-guess">{children}</span>
      </Tooltip>
    ) : (
      children
    );
  const sorter = (by, label, extra) => {
    const on = sort.by === by;
    return (
      <span role="columnheader" className="coding-th" aria-sort={on ? (sort.desc ? 'descending' : 'ascending') : 'none'}>
        <button
          type="button"
          className="coding-th coding-th-sort"
          data-sorted={on || undefined}
          onClick={() => setSort(!on ? { by, desc: false } : by === 'code' && sort.desc ? byTime : { by, desc: !sort.desc })}
        >
          {label}
          {on && (sort.desc ? <CaretDownFilled aria-hidden /> : <CaretUpFilled aria-hidden />)}
        </button>
        {extra}
      </span>
    );
  };
  // A column's filter in its header, once there's more than one thing to pick from.
  const filterOf = (column, label) => {
    const f = columnFilters.find((x) => x.column === column);
    return (
      f.options.length > 1 && (
        <HeaderFilter label={label} options={f.options} value={f.on} onChange={(next) => setTicked((all) => ({ ...all, [column]: next }))} />
      )
    );
  };

  return (
    <Widget
      {...frame}
      // In the header, after its name: what a Matrix narrowed it to, the event picked, and the search at
      // the end. All up there, so picking an event never pushes the table down.
      extra={
        <>
          {filter && (
            <span className="coding-filter">
              {filter.code} · {filter.label}
              <button type="button" aria-label="Show every event" onClick={onClearFilter}>
                <CloseOutlined />
              </button>
            </span>
          )}
          {/* The event picked, at the bar's end: being edited (a code changes it), or just coded; Delete
            (or the Delete key), and Done to let go of it (or Enter, or Esc). */}
          {picked && (
            <span className="coding-picked">
              <span className="coding-ellipsis">
                {editing && <span className="coding-picked-verb">Editing </span>}
                <span className="coding-strong">{picked.code}</span> at {formatTime(picked.time)}
              </span>
              <Tooltip title="Delete event (Delete)">
                <Button
                  type="text"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  aria-label={`Delete ${picked.code} at ${formatTime(picked.time)}`}
                  onClick={() => onDelete(picked.id)}
                />
              </Tooltip>
              <Tooltip title="Done (Enter)">
                <Button size="small" aria-keyshortcuts="Enter" onClick={onDone}>
                  Done
                </Button>
              </Tooltip>
            </span>
          )}
          <Input
            allowClear
            size="small"
            className="coding-head-search"
            prefix={<SearchOutlined style={{ color: token.colorTextPlaceholder }} />}
            placeholder="Search events"
            aria-label="Search events"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </>
      }
    >
      <div ref={bodyRef} className="coding-table" role="table" aria-label="Events" style={{ '--coding-columns': columns }}>
        <div className="coding-tr coding-thead" role="row">
          {sorter('time', 'Time')}
          {sorter('code', 'Code', filterOf('code', 'codes'))}
          {tagTypes.map((t) => (
            <span key={t.id} role="columnheader" className="coding-th">
              {t.name}
              {filterOf(t.id, t.plural.toLowerCase())}
            </span>
          ))}
          {outcomes && (
            <span role="columnheader" className="coding-th">
              Outcome
            </span>
          )}
          {states.map((s) => (
            <span key={s.id} role="columnheader" className="coding-th">
              {s.name}
            </span>
          ))}
          <span role="columnheader" className="coding-th coding-th-where" aria-label="Location">
            <EnvironmentOutlined aria-hidden />
          </span>
          <span role="columnheader" aria-label="Actions" />
        </div>
        {shown.map((e) => {
          const lacks = missing(e);
          return (
            <div
              key={e.id}
              data-event-id={e.id}
              role="row"
              tabIndex={0}
              className="coding-tr coding-event"
              aria-selected={e.id === targetId}
              data-running={e.running || undefined}
              title={`${formatTime(e.time)} – ${formatTime(e.running ? now : e.end)}`}
              onClick={() => onPick(e)}
              onKeyDown={(k) => k.key === 'Enter' && k.target === k.currentTarget && onPick(e)}
            >
              <span role="cell" className="coding-num coding-event-time">
                {formatTime(e.time)}
              </span>
              <span role="cell" className="coding-strong coding-ellipsis">
                {e.running && <span className="coding-dot" aria-label="Running" />}
                {e.code}
              </span>
              {tagTypes.map((t, i) => {
                const names = e.tags.filter((id) => tags.find((tag) => tag.id === id)?.typeId === t.id).map(nameOf);
                // Who it went to, after who did it: "Smith → Jones".
                const to = e.receiver && tags.find((tag) => tag.id === e.receiver)?.typeId === t.id;
                return (
                  // The whole of it on hover, when it ends in an ellipsis.
                  <span
                    key={t.id}
                    role="cell"
                    className="coding-ellipsis"
                    title={names.length ? [names.join(', '), to && nameOf(e.receiver)].filter(Boolean).join(' → ') : undefined}
                  >
                    {names.length ? (
                      <>
                        {names.join(', ')}
                        {to && <> → {guess(e, 'receiver', nameOf(e.receiver))}</>}
                        {!to && lacks.receiver && names.length && t.id === tags.find((tag) => tag.id === e.tags[0])?.typeId && (
                          <span className="coding-live-text"> → ?</span>
                        )}
                      </>
                    ) : lacks.tag && i === 0 ? (
                      <span className="coding-live-text">Pick a {t.name.toLowerCase()}</span>
                    ) : (
                      <span className="coding-faint">–</span>
                    )}
                  </span>
                );
              })}
              {outcomes && (
                <span role="cell" className="coding-ellipsis" title={e.outcome ?? undefined}>
                  {e.outcome ? (
                    guess(
                      e,
                      'outcome',
                      <>
                        <span className="coding-result" data-success={succeeded(e.asks, e.outcome) || undefined} aria-hidden />
                        {e.outcome}
                      </>,
                    )
                  ) : lacks.outcome ? (
                    <span className="coding-live-text">Pick one</span>
                  ) : (
                    <span className="coding-faint">–</span>
                  )}
                </span>
              )}
              {states.map((s) => (
                <span key={s.id} role="cell" className="coding-ellipsis coding-quiet">
                  {e.states[s.id] ?? '–'}
                </span>
              ))}
              <span role="cell" className="coding-event-where">
                {lacks.location || lacks.to ? (
                  <EnvironmentOutlined className="coding-live-text" aria-label={lacks.to ? 'Needs where it ended' : 'Needs a location'} />
                ) : e.to ? (
                  guess(e, 'to', <SwapRightOutlined aria-label="Has where it started and ended" />)
                ) : e.location ? (
                  <EnvironmentOutlined aria-label="Has a location" />
                ) : null}
              </span>
              <span role="cell" onClick={(k) => k.stopPropagation()}>
                <MoreActions name={e.code} onAction={() => onDelete(e.id)} />
              </span>
            </div>
          );
        })}
        {!shown.length && (
          <p className="coding-quiet coding-events-empty">
            {events.length
              ? q
                ? `No events match “${query.trim()}”`
                : filter && !filtered
                  ? 'No events for this count'
                  : 'No events match these filters'
              : 'No events yet. Press a code to record one.'}
          </p>
        )}
      </div>
    </Widget>
  );
}

/**
 * A column's filter, as the app's tables have it: the funnel in its header, lit while anything's ticked,
 * opening a tick for each value on the events (with how many), a search over them when there are many (a
 * squad), and Reset. Ticking keeps it open; it closes on its funnel or a click away.
 * @param {{ label: string, options: { value: string, label: string, count: number }[], value: string[], onChange: (value: string[]) => void }} props
 */
function HeaderFilter({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const q = search.trim().toLowerCase();
  const listed = q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  return (
    <Dropdown
      trigger={['click']}
      placement="bottomLeft"
      open={open}
      onOpenChange={(next, info) => {
        if (info.source !== 'trigger') return;
        setOpen(next);
        if (!next) setSearch('');
      }}
      menu={{
        onClick: ({ key }) => onChange(value.includes(key) ? value.filter((v) => v !== key) : [...value, key]),
        items: listed.map((o) => ({
          key: o.value,
          label: (
            <span className="coding-option">
              <Checkbox checked={value.includes(o.value)} tabIndex={-1} style={{ pointerEvents: 'none' }}>
                {o.label}
              </Checkbox>
              <span className="coding-quiet coding-num">{o.count}</span>
            </span>
          ),
        })),
      }}
      popupRender={(menu) => (
        <div className="coding-filter-pop">
          {options.length > 8 && (
            <div className="coding-filter-search">
              <Input
                allowClear
                prefix={<SearchOutlined />}
                placeholder={`Search ${label}`}
                aria-label={`Search ${label}`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                // Its letters are for the search, not the page's keys.
                onKeyDown={(e) => e.stopPropagation()}
              />
            </div>
          )}
          {listed.length ? menu : <p className="coding-quiet coding-filter-none">No {label} match</p>}
          <div className="coding-filter-foot">
            <Button type="link" size="small" disabled={!value.length} onClick={() => onChange([])}>
              Reset
            </Button>
          </div>
        </div>
      )}
    >
      <button type="button" className="coding-th-filter" aria-label={`Filter by ${label}`} data-filtered={value.length ? true : undefined}>
        <FilterFilled aria-hidden />
      </button>
    </Dropdown>
  );
}

/**
 * The Matrix block (Sportscode's code matrix): a row for each code coded, a column for each tag of a
 * type (or option of a state) that's on an event, and how many events have both; each count shaded by
 * how many. Picking a count narrows Events to those, and goes to the first. By outcome: each code that
 * has outcomes, how many worked and how many didn't, and its success rate (of those with an outcome).
 */
function Matrix({ by, events, tags, types, states, filter, onPick }) {
  const state = by.startsWith('state:') ? states.find((s) => s.id === by.slice(6)) : null;
  const type = by.startsWith('tag:') ? types.find((t) => t.id === by.slice(4)) : null;
  const byOutcome = by === 'outcome';
  const columns = byOutcome
    ? [
        { value: 'worked', label: 'Worked' },
        { value: 'failed', label: 'Didn’t' },
      ]
    : state
      ? state.options.map((o) => ({ value: o, label: o }))
      : tags
          .filter((t) => t.typeId === type?.id && events.some((e) => e.tags.includes(t.id)))
          .map((t) => ({ value: t.id, label: tagName(t) }))
          .sort((a, b) => a.label.localeCompare(b.label));
  const codes = [...new Set(events.filter((e) => !byOutcome || e.asks.outcome).map((e) => e.code))]
    .map((code) => ({ code, events: events.filter((e) => e.code === code).sort((a, b) => a.time - b.time) }))
    .sort((a, b) => b.events.length - a.events.length || a.code.localeCompare(b.code));
  const counts = codes.map((row) => columns.map((c) => row.events.filter((e) => inColumn(e, by, c.value))));
  const most = Math.max(1, ...counts.flat().map((list) => list.length));

  if (!type && !state && !byOutcome) return <p className="coding-quiet coding-note coding-pad-body">Choose what to count by in its settings.</p>;
  if (!codes.length) return <p className="coding-quiet coding-note coding-pad-body">No events yet.</p>;
  return (
    <div className="coding-matrix-scroll">
      <table className="coding-matrix">
        <thead>
          <tr>
            <th scope="col" className="coding-matrix-corner">
              Code
            </th>
            {columns.map((c) => (
              <th key={c.value} scope="col" title={c.label}>
                <span className="coding-ellipsis">{c.label}</span>
              </th>
            ))}
            <th scope="col">Total</th>
            {byOutcome && <th scope="col">Rate</th>}
          </tr>
        </thead>
        <tbody>
          {codes.map((row, r) => (
            <tr key={row.code}>
              <th scope="row" className="coding-ellipsis">
                {row.code}
              </th>
              {columns.map((c, i) => {
                const list = counts[r][i];
                const on = filter?.code === row.code && filter.by === by && filter.value === c.value;
                return (
                  <td key={c.value}>
                    {list.length ? (
                      <button
                        type="button"
                        className="coding-cell"
                        aria-pressed={on}
                        aria-label={`${list.length} ${row.code} · ${c.label}`}
                        style={{ '--heat': list.length / most }}
                        onClick={() => onPick(on ? null : { code: row.code, by, value: c.value, label: c.label }, on ? null : list[0])}
                      >
                        {list.length}
                      </button>
                    ) : (
                      <span className="coding-faint">–</span>
                    )}
                  </td>
                );
              })}
              <td className="coding-matrix-total">{row.events.length}</td>
              {byOutcome && (
                <td className="coding-matrix-total">
                  {counts[r][0].length + counts[r][1].length
                    ? `${Math.round((counts[r][0].length / (counts[r][0].length + counts[r][1].length)) * 100)}%`
                    : '–'}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// More tags than this, and a group gets a search field, showing the first few that match.
const ALL_TAGS = 12;
const FOUND_TAGS = 4;

/**
 * A Tags block: its tag type's tags, with a search in its header when there are many to look through.
 */
function TagsWidget({ frame, type, sides, tags, ...group }) {
  const { token } = antdTheme.useToken();
  const [find, setFind] = useState('');
  const all = type ? tags.filter((t) => t.typeId === type.id) : [];
  // The teams themselves are only two; players are searched across both sides at once.
  const teams = sides.some((s) => s.tag.typeId === type?.id);
  const bySide = sides.length > 0 && all.some((t) => t.values.team);
  const many = !teams && (bySide ? sides.some((s) => all.filter((t) => t.values.team === s.tag.id).length > ALL_TAGS) : all.length > ALL_TAGS);
  return (
    <Widget
      {...frame}
      extra={
        many && (
          <Input
            allowClear
            size="small"
            className="coding-head-search"
            prefix={<SearchOutlined style={{ color: token.colorTextPlaceholder }} />}
            placeholder={`Search ${type.plural.toLowerCase()}`}
            aria-label={`Search ${type.plural.toLowerCase()}`}
            value={find}
            onChange={(e) => setFind(e.target.value)}
          />
        )
      }
    >
      <div className="coding-pad-body">
        {type ? (
          <TagGroup type={type} sides={sides} tags={tags} find={find} {...group} />
        ) : (
          <p className="coding-quiet coding-note">No tag type yet. Choose one in its settings.</p>
        )}
      </div>
    </Widget>
  );
}

/**
 * One tag type's tags, to add to the event picked (or take off it, pressed again). A tag with a key
 * shows it. Tags that belong to a team (players, coaches) show the match's two sides only, side by
 * side, home on the left; the teams themselves, just the two sides. Anything else: all its tags, or
 * those the search in the block's header finds when there are many.
 */
function TagGroup({ type, sides, tags, keys, added, receiver, guessed, blocked, blockedWhy, onTag, find }) {
  if (!type) return null;
  const all = tags.filter((t) => t.typeId === type.id).sort((a, b) => tagName(a).localeCompare(tagName(b)));
  const q = find.trim().toLowerCase();
  const found = (t) => !q || tagName(t).toLowerCase().includes(q);
  const button = (tag) => {
    const key = keys[`tag:${tag.id}`];
    return (
      <button
        key={tag.id}
        type="button"
        className="coding-tag"
        aria-pressed={added.includes(tag.id) || tag.id === receiver}
        data-guessed={(tag.id === receiver && guessed) || undefined}
        disabled={blocked?.has(tag.id)}
        title={blocked?.has(tag.id) ? blockedWhy : undefined}
        onClick={() => onTag(tag)}
      >
        <span className="coding-tag-name">
          {/* Who it went to (or won it): an arrow before the name. */}
          {tag.id === receiver && <span aria-label="Went to">→ </span>}
          {tagName(tag)}
        </span>
        {key && <kbd className="coding-kbd">{key.toUpperCase()}</kbd>}
      </button>
    );
  };
  const bySide = sides.length > 0 && all.some((t) => t.values.team);

  // The teams: just the match's two.
  if (sides.some((s) => s.tag.typeId === type.id)) {
    return (
      <div className="coding-tag-group">
        <div className="coding-tags">{sides.map((s) => button(s.tag))}</div>
      </div>
    );
  }

  // Players (and anything else on a team): a column for each side, the whole squad, one search for both.
  if (bySide) {
    const columns = sides.map((s) => ({ ...s, tags: all.filter((t) => t.values.team === s.tag.id) }));
    return (
      <div className="coding-tag-group">
        <div className="coding-sides">
          {columns.map((c) => {
            const list = c.tags.filter(found);
            return (
              <div key={c.tag.id} className="coding-side">
                <span className="coding-side-name">
                  <span className="coding-ellipsis">{tagName(c.tag)}</span>
                  <span className="coding-faint">{c.label}</span>
                </span>
                {list.map(button)}
                {!list.length && <span className="coding-quiet coding-small">No match</span>}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const many = all.length > ALL_TAGS;
  const list = many ? all.filter(found).slice(0, FOUND_TAGS) : all;
  return (
    <div className="coding-tag-group">
      <div className="coding-tags">
        {list.map(button)}
        {!list.length && <span className="coding-quiet coding-small">No {type.plural.toLowerCase()} match</span>}
      </div>
    </div>
  );
}

// The field's zoom: from the whole field to a quarter of it across; the buttons step through these.
const FIELD_ZOOMS = [1, 1.5, 2, 3, 4];
const FIELD_FIT = { z: 1, x: 0, y: 0 };

/** A view of the field: `z` its zoom, `x` and `y` its top left corner, as fractions of the field. Kept on the field. */
function fieldView(z, x, y) {
  const zoom = clamp(z, 1, FIELD_ZOOMS.at(-1));
  return { z: zoom, x: clamp(x, 0, 1 - 1 / zoom), y: clamp(y, 0, 1 - 1 / zoom) };
}

/** Zoomed to `z`, the point at `at` (a fraction of the view across and down) staying where it is. */
function zoomAt(view, z, at = { x: 0.5, y: 0.5 }) {
  const next = clamp(z, 1, FIELD_ZOOMS.at(-1));
  const px = view.x + at.x / view.z;
  const py = view.y + at.y / view.z;
  return fieldView(next, px - at.x / next, py - at.y / next);
}

/**
 * The Location block: the field, and in its header the zoom: out, how far in (which goes back to the whole
 * field), and in. A pinch or Ctrl-scroll zooms where the pointer is; scrolling a zoomed field moves round it.
 */
function LocationWidget({ frame, head, field, ...pick }) {
  const [view, setView] = useState(FIELD_FIT);
  // The next step in or out from wherever a pinch left it, about the middle of what's shown.
  const step = (dir) => {
    const next = dir > 0 ? (FIELD_ZOOMS.find((z) => z > view.z + 0.01) ?? FIELD_ZOOMS.at(-1)) : (FIELD_ZOOMS.findLast((z) => z < view.z - 0.01) ?? 1);
    setView(zoomAt(view, next));
  };
  const zoomed = view.z > 1.001;
  return (
    <Widget
      {...frame}
      {...head}
      extra={
        field && (
          <span className="coding-zoom" role="group" aria-label="Zoom">
            <Tooltip title="Zoom out">
              <Button type="text" size="small" icon={<ZoomOutOutlined />} aria-label="Zoom out" disabled={!zoomed} onClick={() => step(-1)} />
            </Tooltip>
            <Tooltip title={zoomed ? 'Show the whole field' : undefined}>
              <Button
                type="text"
                size="small"
                className="coding-zoom-level"
                disabled={!zoomed}
                aria-label={`Zoom ${Math.round(view.z * 100)}%, show the whole field`}
                onClick={() => setView(FIELD_FIT)}
              >
                {Math.round(view.z * 100)}%
              </Button>
            </Tooltip>
            <Tooltip title="Zoom in">
              <Button
                type="text"
                size="small"
                icon={<ZoomInOutlined />}
                aria-label="Zoom in"
                disabled={view.z >= FIELD_ZOOMS.at(-1) - 0.001}
                onClick={() => step(1)}
              />
            </Tooltip>
          </span>
        )
      }
    >
      <div className="coding-pad-body coding-field-body">
        {field ? (
          <Field field={field} view={view} onView={setView} {...pick} />
        ) : (
          <p className="coding-quiet coding-note">This dataset has no field to mark on. Choose one in the dataset’s settings.</p>
        )}
      </div>
    </Widget>
  );
}

/**
 * The dataset's field, seen from above, to scale, to tap where an event happened; the spot goes on the event picked, and
 * shows here. For an event that goes somewhere: where it started (a ring), then where it ended (a dot), a
 * line between them, dashed while the end is a guess. A drag gives both at once.
 *
 * Zoomed, it shows part of the field (`view`): its lines stay 1px and its spots their size, drawn for the part
 * shown rather than scaled. Two fingers pinch and move it; so do a trackpad's pinch and scroll, Ctrl-scroll with a
 * mouse, and a drag with the middle button.
 */
function Field({ field, view, onView, location, to, guessed, live, label, onPick }) {
  const area = useRef(null);
  const start = useRef(null);
  const pointers = useRef(new Map());
  const pinch = useRef(null);
  // Where a pointer is, as a fraction of the view, and as a point on the whole field.
  const inView = (e) => {
    const r = area.current.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const onField = (e) => {
    const p = inView(e);
    const v = view;
    return { x: clamp(v.x + p.x / v.z, 0, 1), y: clamp(v.y + p.y / v.z, 0, 1) };
  };
  // A move in pixels, as a move of the view. Each change builds on the last, however many come in a frame.
  const pan = (dx, dy) => {
    const r = area.current.getBoundingClientRect();
    onView((v) => fieldView(v.z, v.x - dx / r.width / v.z, v.y - dy / r.height / v.z));
  };

  // The wheel: a pinch (Ctrl on), zoom; a scroll, move round a zoomed field. Unzoomed, a scroll is the page's.
  useEffect(() => {
    const el = area.current?.parentElement;
    if (!el) return;
    const wheel = (e) => {
      // A trackpad's pinch comes in small steps; a mouse wheel's notch is capped at half again (or a third less).
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const at = inView(e);
        onView((v) => zoomAt(v, v.z * Math.exp(-clamp(e.deltaY, -40, 40) * 0.01), at));
      } else if (view.z > 1.001) {
        e.preventDefault();
        pan(-e.deltaX, -e.deltaY);
      }
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  });

  const toView = (p) => ({ x: (p.x - view.x) * view.z * 100, y: (p.y - view.y) * view.z * 100 });
  const from = location && toView(location);
  const end = to && toView(to);
  return (
    <button
      type="button"
      className="coding-field-pitch"
      data-live={live || undefined}
      data-zoomed={view.z > 1.001 || undefined}
      style={{ '--coding-field-ratio': field.width / field.height }}
      aria-label={label}
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse' && e.button === 1 && view.z > 1.001) {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          pinch.current = { pan: { x: e.clientX, y: e.clientY } };
          return;
        }
        if (e.button !== 0) return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.current.size === 2) {
          // A second finger: a pinch, not a tap; the first finger's tap is off.
          start.current = null;
          const [a, b] = [...pointers.current.values()];
          pinch.current = { gap: Math.hypot(a.x - b.x, a.y - b.y), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
          return;
        }
        start.current = { x: e.clientX, y: e.clientY, point: onField(e) };
      }}
      onPointerMove={(e) => {
        const p = pinch.current;
        if (!p) return;
        if (p.pan) {
          pan(e.clientX - p.pan.x, e.clientY - p.pan.y);
          p.pan = { x: e.clientX, y: e.clientY };
          return;
        }
        if (!pointers.current.has(e.pointerId)) return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const [a, b] = [...pointers.current.values()];
        const gap = Math.hypot(a.x - b.x, a.y - b.y);
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const r = area.current.getBoundingClientRect();
        onView((v) => {
          const zoomed = zoomAt(v, (v.z * gap) / p.gap, { x: (mid.x - r.left) / r.width, y: (mid.y - r.top) / r.height });
          return fieldView(zoomed.z, zoomed.x - (mid.x - p.mid.x) / r.width / zoomed.z, zoomed.y - (mid.y - p.mid.y) / r.height / zoomed.z);
        });
        pinch.current = { gap, mid };
      }}
      onPointerUp={(e) => {
        pointers.current.delete(e.pointerId);
        if (pinch.current) {
          // The pinch ends when the last finger lifts; until then the other finger only waits.
          if (pinch.current.pan || pointers.current.size === 0) pinch.current = null;
          return;
        }
        const down = start.current;
        start.current = null;
        if (!down) return;
        const dragged = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8;
        onPick(dragged ? { from: down.point, to: onField(e) } : { from: down.point });
      }}
      onPointerCancel={(e) => {
        pointers.current.delete(e.pointerId);
        start.current = null;
        if (pointers.current.size === 0) pinch.current = null;
      }}
    >
      <span ref={area} className="coding-field-area">
        <svg
          className="coding-field-lines"
          viewBox={`${view.x * field.width} ${view.y * field.height} ${field.width / view.z} ${field.height / view.z}`}
          preserveAspectRatio="none"
          aria-hidden
        >
          <rect x={0} y={0} width={field.width} height={field.height} />
          {field.draw()}
        </svg>
        {from && end && (
          <svg className="coding-path" viewBox="0 0 100 100" preserveAspectRatio="none" data-guessed={guessed || undefined} aria-hidden>
            <line x1={from.x} y1={from.y} x2={end.x} y2={end.y} />
          </svg>
        )}
        {from && <span className="coding-spot" data-from={end ? true : undefined} style={{ left: `${from.x}%`, top: `${from.y}%` }} />}
        {end && <span className="coding-spot" data-guessed={guessed || undefined} style={{ left: `${end.x}%`, top: `${end.y}%` }} />}
      </span>
    </button>
  );
}
