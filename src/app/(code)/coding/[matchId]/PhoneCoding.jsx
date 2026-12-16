'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CaretRightFilled, CheckOutlined, DeleteOutlined, DownOutlined, LeftOutlined, RightOutlined, UpOutlined } from '@ant-design/icons';
import { Button, ConfigProvider, Drawer, Segmented, theme as antdTheme } from 'antd';
import { Dropdown } from '../../../../components/Dropdown';
import { PauseIcon, StepBackIcon, StepForwardIcon } from '../../../../components/icons/MediaIcons';
import { formatTime } from '../../../../components/time';
import { timingOf } from '../../../../data/codeSets';
import { tagName } from '../../../../data/tags';
import { missing, succeeded } from './chain';
import { Field, FIELD_FIT } from './Field';
import './phone.css';

// The coding page on a phone (Paper: Mobile web · Coding, 1 to 7): the video and its transport across the
// top, and under them, one thing at a time. The pad: the page's codes, three across, big enough for a thumb.
// A code tapped records an event at the playhead, as the workspace's does, then walks through what its
// code asks for, one step each: who did it, how it turned out, where it happened. Each step can be
// skipped; the last saves, and a toast says what was saved, with Undo. Along the bottom, the events bar:
// how many, the last one (or, mid-way, what's being coded), and a sheet of them all, newest first, each
// opening to change its details or its time, or to delete it.
// Both layouts are on the page; coding.css shows this one below md and hides the workspace.

const RATES = [0.5, 1, 1.5, 2];
const STEP_NAMES = { who: 'Who', how: 'How', where: 'Where' };
/** Whether an outcome worked: a tick or a cross, drawn solid enough to read at a glance (antd's are hairlines). */
function ToneMark({ good, size = 20, className = 'coding-phone-tone' }) {
  return (
    <svg
      className={className}
      data-tone={good ? 'good' : 'bad'}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {good ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />}
    </svg>
  );
}
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/** The steps an event's code asks for, in the order they're coded: how it turned out first (what the coder
 * has just seen), then who, then where. */
const stepsOf = (event) => [event.asks.outcome && 'how', event.asks.tag && 'who', event.asks.location && 'where'].filter(Boolean);

/** Across the field (its width, as the tapper sees it), in words. */
const across = (y) => (y < 0.2 ? 'left wing' : y < 0.42 ? 'left of centre' : y <= 0.58 ? 'centre' : y <= 0.8 ? 'right of centre' : 'right wing');
/** A spot on the field, in words: which half, and where across it. */
const zoneOf = (p) => p && `${p.x < 0.5 ? 'Own half' : 'Their half'}, ${across(p.y)}`;

/**
 * @param {object} props
 * @param {boolean} props.active Whether this layout's the one showing (it closes its sheet when it isn't).
 * @param {ReturnType<import('../../../../components/Player').usePlayer>} props.player
 * @param {(code: object) => object | undefined} props.onRecord Records a code; the new event, if it made one.
 * @param {(id: string) => { event: object, restore: () => void } | null} props.onDelete
 */
export function PhoneCoding({
  active,
  title,
  state,
  stateValue,
  onStateChange,
  angle,
  player,
  codes,
  codeSet,
  events,
  target,
  sides,
  players,
  tags,
  field,
  onBack,
  onRecord,
  onTag,
  onOutcome,
  onPlace,
  onPick,
  onRelease,
  onRetime,
  onDelete,
}) {
  const { token } = antdTheme.useToken();
  // The event being coded, a step at a time: its steps, the one showing, and whether it came from the
  // event's sheet (then it goes back there when done, rather than saying it's saved).
  const [flow, setFlow] = useState(/** @type {{ id: string, steps: string[], at: number, back?: boolean } | null} */ (null));
  // The events sheet: its list, or one event in it.
  const [sheet, setSheet] = useState(/** @type {{ view: 'list' } | { view: 'edit', id: string } | null} */ (null));
  // The events sheet's filter: a code, a player (by tag id), or both.
  const [filter, setFilter] = useState(/** @type {{ code: string | null, player: string | null }} */ ({ code: null, player: null }));
  const [toast, setToast] = useState(/** @type {{ key: number, title: string, onUndo?: () => void } | null} */ (null));
  const [side, setSide] = useState(0);
  const toastCount = useRef(0);
  const sheetDrag = useSheetDrag(() => setSheet(null));

  // A toast stays four seconds, or until the next.
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const now = player.currentTime;
  const byId = new Map(tags.map((t) => [t.id, t]));
  const playerOf = (e) => e && e.tags.map((id) => byId.get(id)).find((t) => t?.values.team);
  const teamName = (p) => p && tagName(byId.get(p.values.team));
  const coding = flow && events.find((e) => e.id === flow.id);
  const step = coding && flow.steps[flow.at];

  const say = (title, onUndo) => setToast({ key: ++toastCount.current, title, onUndo });
  // Just what was saved; its details are in the events sheet.
  const saved = (e) => say(`${e.code} saved`, () => onDelete(e.id));

  const tap = (code) => {
    const toggle = timingOf(code).mode === 'toggle';
    const event = onRecord(code);
    // A code that starts and stops runs till it's tapped again; its details wait for its sheet.
    if (!event || toggle) return;
    const steps = stepsOf(event);
    if (steps.length) {
      if (steps.includes('who')) setSide(0);
      // The last one's toast would sit over this one's buttons; it's in the events sheet to undo now.
      setToast(null);
      setFlow({ id: event.id, steps, at: 0 });
    } else {
      saved(event);
      onRelease();
    }
  };
  const finish = () => {
    const e = coding;
    setFlow(null);
    if (!e) return;
    if (flow.back) {
      setSheet({ view: 'edit', id: e.id });
      return;
    }
    saved(e);
    onRelease();
  };
  const next = () => (flow.at < flow.steps.length - 1 ? setFlow({ ...flow, at: flow.at + 1 }) : finish());
  // The event being coded, thrown away: it was tapped by mistake, or for the wrong moment. No toast; the
  // screen going back to the pad says it, and Discard is the choice the person just made.
  const discard = () => {
    const e = coding;
    setFlow(null);
    if (!e) return;
    onDelete(e.id);
    onRelease();
  };
  // A detail of an event in its sheet, changed: its step, on its own, then back to the sheet.
  const openStep = (e, name) => {
    onPick(e);
    const who = playerOf(e);
    if (name === 'who' && who)
      setSide(
        Math.max(
          0,
          sides.findIndex((s) => s.tag.id === who.values.team),
        ),
      );
    setSheet(null);
    setFlow({ id: e.id, steps: [name], at: 0, back: true });
  };

  // What each step has, so its button says Next (or Save) rather than Skip.
  const has = coding && {
    who: Boolean(playerOf(coding)),
    how: Boolean(coding.outcome && !coding.guessed.outcome),
    where: Boolean(coding.location),
  };
  const last = flow && flow.at === flow.steps.length - 1;
  // The event the timeline closes in on, to change its clip: the one being coded, or the one open in the sheet.
  const focus = coding || (active && sheet?.view === 'edit' && events.find((e) => e.id === sheet.id)) || null;
  // What the steps before this one picked, a tap from changing: how it turned out, then who.
  const before = flow ? flow.steps.slice(0, flow.at) : [];
  const picked = coding
    ? [before.includes('how') && has.how && coding.outcome, before.includes('who') && has.who && tagName(playerOf(coding))].filter(Boolean)
    : [];

  return (
    // No click ripple (antd's wave) on its buttons: on a phone the press itself (:active, phone.css) is the
    // feedback, and the ripple, drawn after the finger's gone, reads as a stuck focus ring.
    <ConfigProvider wave={{ disabled: true }}>
      <div className="coding-phone">
        <header className="coding-phone-head">
          <Button type="text" className="coding-phone-icon" icon={<LeftOutlined />} aria-label="Back to matches" onClick={onBack} />
          <h1 className="coding-phone-title">{title}</h1>
          {state && (
            <Dropdown placement="bottomRight"
              title={state.name}
              menu={{
                items: state.options.map((option) => ({
                  key: option,
                  label: option,
                  icon: option === stateValue ? <CheckOutlined /> : <span className="coding-phone-menu-blank" />,
                })),
                onClick: ({ key }) => onStateChange(state.id, key),
              }}
            >
              <button type="button" className="coding-phone-pill" aria-label={`${state.name}: ${stateValue}`}>
                {stateValue}
                <DownOutlined className="coding-phone-pill-caret" />
              </button>
            </Dropdown>
          )}
        </header>

        <div className="coding-phone-video" onClick={player.onPlayPause}>
          <div className="coding-video-host" data-clock-host="phone" />
          {angle && <span className="coding-phone-angle">{angle}</span>}
        </div>

        <div className="coding-phone-transport">
          <span className="coding-phone-time coding-num">
            {formatTime(now)} <span className="coding-phone-quiet">/ {formatTime(player.duration || 0)}</span>
          </span>
          <div className="coding-phone-controls">
            {/* A frame at a time (it pauses first), as the workspace's transport steps. */}
            <button type="button" className="coding-phone-jump" aria-label="Previous frame" onClick={() => player.onStep(-1)}>
              <StepBackIcon />
            </button>
            <button type="button" className="coding-phone-play" aria-label={player.playing ? 'Pause' : 'Play'} onClick={player.onPlayPause}>
              {player.playing ? <PauseIcon /> : <CaretRightFilled />}
            </button>
            <button type="button" className="coding-phone-jump" aria-label="Next frame" onClick={() => player.onStep(1)}>
              <StepForwardIcon />
            </button>
          </div>
          <div className="coding-phone-rate">
            <Dropdown placement="bottomRight"
              title="Speed"
              menu={{
                items: RATES.map((rate) => ({
                  key: String(rate),
                  label: `${rate}×`,
                  icon: rate === player.rate ? <CheckOutlined /> : <span className="coding-phone-menu-blank" />,
                })),
                onClick: ({ key }) => player.onRateChange(Number(key)),
              }}
            >
              <button type="button" className="coding-phone-pill coding-phone-pill-sm" aria-label={`Speed ${player.rate}×`}>
                {player.rate}×
              </button>
            </Dropdown>
          </div>
        </div>
        <Scrubber
          now={now}
          duration={player.duration}
          events={events}
          currentId={target?.id}
          playing={player.playing}
          onPlayPause={player.onPlayPause}
          onSeek={player.onSeek}
          focus={focus}
          onRetime={onRetime}
        />

        <div className="coding-phone-body">
          {coding ? (
            <section className="coding-phone-step" aria-label={`${coding.code}: ${STEP_NAMES[step]}`}>
              <div className="coding-phone-stepbody">
                <h2 className="coding-phone-steptitle">
                  {coding.code} <span className="coding-phone-quiet coding-num">· {formatTime(coding.time)}</span>
                </h2>

                {/* What's been picked so far, a tap from changing (not on the first step, nor on its own). */}
                {picked.length > 0 && (
                  <div className="coding-phone-done">
                    <ToneMark good size={16} className="coding-phone-tone coding-phone-done-check" />
                    <span className="coding-phone-done-text">
                      {picked[0]}
                      {picked[1] && <span className="coding-phone-quiet"> · {picked[1]}</span>}
                    </span>
                    <button type="button" className="coding-phone-link" onClick={() => setFlow({ ...flow, at: 0 })}>
                      Change
                    </button>
                  </div>
                )}

                {step === 'who' && <WhoStep event={coding} sides={sides} side={side} onSide={setSide} players={players} onTag={onTag} />}
                {step === 'how' && (
                  <Outcomes
                    name={coding.asks.outcome.name}
                    options={coding.asks.outcome.options}
                    picked={coding.guessed.outcome ? null : coding.outcome}
                    onPick={(outcome) => {
                      const picking = coding.outcome !== outcome || coding.guessed.outcome;
                      onOutcome(outcome);
                      // Picked, it moves on; tapped again (taken off), it stays.
                      if (picking) next();
                    }}
                  />
                )}
                {step === 'where' && (
                  <div className="coding-phone-where">
                    {field ? (
                      <>
                        <Field
                          field={field}
                          view={FIELD_FIT}
                          onView={() => {}}
                          location={coding.location}
                          to={coding.to}
                          guessed={coding.guessed.to}
                          label={`Where ${coding.code} happened`}
                          onPick={onPlace}
                        />
                        <div className="coding-phone-hint">
                          <span>
                            {coding.asks.path ? (coding.location && !coding.to ? 'Tap where it ended' : 'Tap where it started') : 'Tap where it happened'}
                          </span>
                          <span className="coding-phone-quiet">{zoneOf(coding.to ?? coding.location)}</span>
                        </div>
                      </>
                    ) : (
                      <p className="coding-phone-quiet">This dataset has no field to mark on.</p>
                    )}
                  </div>
                )}
              </div>

              {/* Its actions at the foot, under the thumb: throw it away (or, from the sheet, go back), and move on. */}
              <div className="coding-phone-stepfoot">
                <div className="coding-phone-stepactions">
                  {flow.back ? (
                    <Button variant="filled" color="default" size="large" onClick={finish}>
                      Back
                    </Button>
                  ) : (
                    <Button variant="filled" color="default" size="large" onClick={discard}>
                      Discard
                    </Button>
                  )}
                  <Button
                    size="large"
                    variant={has[step] ? 'solid' : 'filled'}
                    color={has[step] ? 'primary' : 'default'}
                    onClick={next}
                    iconPlacement="end"
                    icon={has[step] && !last ? <RightOutlined aria-hidden /> : undefined}
                  >
                    {!has[step] ? 'Skip' : last ? (flow.back ? 'Done' : 'Save') : 'Next'}
                  </Button>
                </div>
              </div>
            </section>
          ) : (
            <section className="coding-phone-pad" aria-label="Codes">
              <div className="coding-phone-padhead">
                <span>{codeSet || 'Codes'}</span>
              </div>
              {codes.length ? (
                <div className="coding-phone-codes">
                  {codes.map((code) => {
                    const running = events.find((e) => e.running && e.codeId === code.id);
                    const toggle = timingOf(code).mode === 'toggle';
                    return (
                      <button
                        key={code.id}
                        type="button"
                        className="coding-phone-code"
                        data-live={running ? true : undefined}
                        aria-pressed={toggle ? Boolean(running) : undefined}
                        onClick={() => tap(code)}
                      >
                        <span className="coding-phone-code-name">
                          {running && <span className="coding-phone-live-dot" aria-hidden />}
                          {code.name}
                        </span>
                        {running && <span className="coding-phone-elapsed coding-num">{formatTime(Math.max(0, now - running.time))} · tap to stop</span>}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="coding-phone-quiet">This page has no codes. Add a Codes block on a wider screen.</p>
              )}
            </section>
          )}

          {/* The events bar, and what was just saved (or deleted) above it, with Undo, clear of the bar so it can still be opened. */}
          <div className="coding-phone-dock">
            {!coding && (
              <button
                type="button"
                className="coding-phone-bar"
                aria-haspopup="dialog"
                aria-expanded={Boolean(sheet)}
                onClick={() => setSheet({ view: 'list' })}
              >
                <span className="coding-phone-bar-title">Events</span>
                <span className="coding-phone-round" aria-hidden>
                  <UpOutlined />
                </span>
              </button>
            )}

            {toast && (
              <div key={toast.key} className="coding-phone-toast" role="status">
                <ToneMark good size={16} className="coding-phone-tone coding-phone-done-check" />
                <span className="coding-phone-toast-text">{toast.title}</span>
                {toast.onUndo && (
                  <Button
                    variant="filled"
                    color="default"
                    className="coding-phone-undo"
                    onClick={() => {
                      toast.onUndo();
                      setToast(null);
                    }}
                  >
                    Undo
                  </Button>
                )}
              </div>
            )}
          </div>

          <Drawer
            placement="bottom"
            // Off a phone (a wider window), it's shut: its content is the workspace's there.
            open={Boolean(sheet) && active}
            onClose={() => setSheet(null)}
            closable={false}
            getContainer={false}
            // In the room under the timeline, so the video stays in view; a little of the pad shows above it.
            size="calc(100% - 8px)"
            rootClassName="coding-phone-sheet"
            aria-label="Events"
            styles={{
              section: { borderStartStartRadius: token.borderRadiusLG, borderStartEndRadius: token.borderRadiusLG },
              body: { padding: 0, display: 'flex', flexDirection: 'column', minHeight: 0 },
            }}
            afterOpenChange={sheetDrag.reset}
          >
            <div className="coding-phone-grab" {...sheetDrag.handlers}>
              <span className="coding-phone-handle" aria-hidden />
            </div>
            {sheet?.view === 'edit' ? (
              <EventSheet
                grab={sheetDrag.handlers}
                event={events.find((e) => e.id === sheet.id)}
                who={playerOf(events.find((e) => e.id === sheet.id))}
                teamName={teamName}
                player={player}
                onBack={() => setSheet({ view: 'list' })}
                onStep={openStep}
                onRetime={onRetime}
                onDone={() => {
                  setSheet(null);
                  onRelease();
                }}
                onDelete={(e) => {
                  const deleted = onDelete(e.id);
                  setSheet({ view: 'list' });
                  if (deleted) say(`${e.code} deleted`, deleted.restore);
                }}
              />
            ) : (
              <EventList
                grab={sheetDrag.handlers}
                events={events}
                now={now}
                currentId={target?.id}
                filter={filter}
                onFilter={setFilter}
                playerOf={playerOf}
                teamName={teamName}
                onClose={() => setSheet(null)}
                onOpen={(e) => {
                  onPick(e);
                  setSheet({ view: 'edit', id: e.id });
                }}
              />
            )}
          </Drawer>
        </div>
      </div>
    </ConfigProvider>
  );
}

/**
 * How it turned out: a tile each, as many across (three, two or one) as keeps every name on one line, so the
 * tiles are one height and none wraps. Measured after layout, and again when the width changes; it sets the
 * grid's column count directly (no re-render).
 */
function Outcomes({ name, options, picked, onPick }) {
  const grid = useRef(null);
  useLayoutEffect(() => {
    const el = grid.current;
    if (!el) return undefined;
    const fit = () => {
      const tiles = [...el.children];
      if (!tiles.length) return;
      const style = getComputedStyle(tiles[0]);
      // A tile's room for its name: its padding and border off its width.
      const chrome = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
      const widest = Math.max(...tiles.map((t) => t.firstElementChild.scrollWidth));
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const cols = [3, 2].find((n) => (el.clientWidth - gap * (n - 1)) / n - chrome >= widest) ?? 1;
      el.style.setProperty('--outcome-cols', String(cols));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [options]);
  return (
    <div ref={grid} className="coding-phone-outcomes" role="group" aria-label={name}>
      {options.map((outcome) => (
        <button key={outcome} type="button" className="coding-phone-outcome" aria-pressed={picked === outcome} onClick={() => onPick(outcome)}>
          <span className="coding-phone-outcome-name">{outcome}</span>
        </button>
      ))}
    </div>
  );
}

/** Who did it: the two sides, then their players, two across. Who it went to is picked the same way, after. */
function WhoStep({ event, sides, side, onSide, players, onTag }) {
  const team = sides[side]?.tag.id;
  const shown = team ? players.filter((p) => p.values.team === team) : players;
  return (
    <div className="coding-phone-who">
      {sides.length === 2 && (
        <Segmented block className="coding-phone-sides" value={side} onChange={onSide} options={sides.map((s, i) => ({ value: i, label: tagName(s.tag) }))} />
      )}
      <div className="coding-phone-players" role="group" aria-label="Players">
        {shown.map((p) => {
          const on = event.tags.includes(p.id);
          const receiver = event.receiver === p.id;
          return (
            <button
              key={p.id}
              type="button"
              className="coding-phone-player"
              aria-pressed={on || receiver}
              data-guessed={(receiver && event.guessed.receiver) || undefined}
              onClick={() => onTag(p)}
            >
              {receiver && <span className="coding-phone-quiet">to </span>}
              {tagName(p)}
            </button>
          );
        })}
        {!shown.length && <p className="coding-phone-quiet">No players on this side.</p>}
      </div>
    </div>
  );
}

/** A menu's rows with a tick beside the one picked (and a blank where it isn't, so the words line up). */
const ticked = (options, value) =>
  options.map((o) =>
    o.children
      ? { ...o, children: ticked(o.children, value) }
      : { ...o, icon: o.key === (value ?? '') ? <CheckOutlined /> : <span className="coding-phone-menu-blank" /> },
  );

/**
 * The events sheet: every event, newest first; one tapped opens it. Filtered by code, by player, or both:
 * a pill each under its title, listing only what's in the events (players under their sides), and saying
 * what it's set to; Clear, once either is, sets both back.
 */
function EventList({ grab, events, now, currentId, filter, onFilter, playerOf, teamName, onClose, onOpen }) {
  const codes = [...new Set(events.map((e) => e.code))].sort();
  const people = new Map();
  for (const e of events) {
    const p = playerOf(e);
    if (p) people.set(p.id, p);
  }
  const bySide = new Map();
  for (const p of [...people.values()].sort((a, b) => tagName(a).localeCompare(tagName(b)))) {
    const side = teamName(p) || 'Players';
    bySide.set(side, [...(bySide.get(side) ?? []), p]);
  }
  const shown = events
    .filter((e) => (!filter.code || e.code === filter.code) && (!filter.player || playerOf(e)?.id === filter.player))
    .sort((a, b) => b.time - a.time);
  const filtered = Boolean(filter.code || filter.player);
  // The one picked, or else the one the playhead's in (or last passed).
  const current = currentId ?? shown.find((e) => e.time <= now)?.id;
  return (
    <>
      <div className="coding-phone-grab" {...grab}>
        <div className="coding-phone-sheethead">
          <h2 className="coding-phone-sheettitle">Events</h2>
          <Button type="text" className="coding-phone-icon-sm" icon={<DownOutlined />} aria-label="Close events" onClick={onClose} />
        </div>
        <div className="coding-phone-filters" role="group" aria-label="Filter events">
          <Dropdown placement="bottomRight"
            title="Code"
            menu={{
              items: ticked([{ key: '', label: 'All codes' }, ...codes.map((c) => ({ key: c, label: c }))], filter.code),
              onClick: ({ key }) => onFilter({ ...filter, code: key || null }),
            }}
          >
            <button type="button" className="coding-phone-pill" data-on={filter.code ? true : undefined} aria-label={`Code: ${filter.code ?? 'all'}`}>
              {filter.code ?? 'All codes'}
              <DownOutlined className="coding-phone-pill-caret" />
            </button>
          </Dropdown>
          <Dropdown placement="bottomRight"
            title="Player"
            menu={{
              items: ticked(
                [
                  { key: '', label: 'All players' },
                  ...[...bySide].map(([side, ps]) => ({
                    type: 'group',
                    key: `side:${side}`,
                    label: side,
                    children: ps.map((p) => ({ key: p.id, label: tagName(p) })),
                  })),
                ],
                filter.player,
              ),
              onClick: ({ key }) => onFilter({ ...filter, player: key || null }),
            }}
          >
            <button
              type="button"
              className="coding-phone-pill"
              data-on={filter.player ? true : undefined}
              aria-label={`Player: ${filter.player ? tagName(people.get(filter.player)) : 'all'}`}
            >
              {filter.player && people.get(filter.player) ? tagName(people.get(filter.player)) : 'All players'}
              <DownOutlined className="coding-phone-pill-caret" />
            </button>
          </Dropdown>
          {filtered && (
            <button type="button" className="coding-phone-link" onClick={() => onFilter({ code: null, player: null })}>
              Clear
            </button>
          )}
        </div>
      </div>
      <ol className="coding-phone-rows">
        {shown.map((e) => {
          const who = playerOf(e);
          const needs = missing(e).outcome;
          return (
            <li key={e.id}>
              <button type="button" className="coding-phone-row" aria-current={e.id === current || undefined} onClick={() => onOpen(e)}>
                <span className="coding-phone-row-time coding-num">{formatTime(e.time)}</span>
                <span className="coding-phone-row-main">
                  <span className="coding-phone-row-code">{e.code}</span>
                  <span className="coding-phone-row-meta">
                    {who && <span>{tagName(who)}</span>}
                    {e.outcome ? (
                      <>
                        <span className="coding-phone-dot" data-tone={succeeded(e.asks, e.outcome) ? 'good' : 'bad'} aria-hidden />
                        <span>{e.outcome}</span>
                      </>
                    ) : (
                      needs && <span className="coding-phone-live">Needs outcome</span>
                    )}
                  </span>
                </span>
                <RightOutlined className="coding-phone-chevron" aria-hidden />
              </button>
            </li>
          );
        })}
      </ol>
      {!shown.length && (
        <p className="coding-phone-quiet coding-phone-empty">{filtered ? 'No events match these filters.' : 'No events yet. Tap a code to record one.'}</p>
      )}
    </>
  );
}

/** One event: its details a tap from changing, its time a second at a time, and Play clip. */
function EventSheet({ grab, event, who, teamName, player, onBack, onStep, onRetime, onDone, onDelete }) {
  if (!event) return null;
  const fields = [
    event.asks.outcome && {
      key: 'how',
      label: 'How',
      value: event.outcome,
      tone: event.outcome && (succeeded(event.asks, event.outcome) ? 'good' : 'bad'),
    },
    event.asks.tag && {
      key: 'who',
      label: 'Who',
      value: who ? tagName(who) : null,
      detail: who && teamName(who),
    },
    event.asks.location && {
      key: 'where',
      label: 'Where',
      value: zoneOf(event.location) && (event.to ? `${zoneOf(event.location)} → ${zoneOf(event.to)}` : zoneOf(event.location)),
    },
  ].filter(Boolean);
  return (
    <div className="coding-phone-edit">
      <div className="coding-phone-edithead coding-phone-grab" {...grab}>
        <Button type="text" className="coding-phone-icon-sm" icon={<LeftOutlined />} aria-label="Back to events" onClick={onBack} />
        <h2 className="coding-phone-edittitle coding-num">
          {event.code} · {formatTime(event.time)}
        </h2>
        <Button
          type="text"
          danger
          className="coding-phone-icon-sm"
          icon={<DeleteOutlined />}
          aria-label={`Delete ${event.code}`}
          onClick={() => onDelete(event)}
        />
      </div>
      <div className="coding-phone-editbody">
        <div className="coding-phone-fields">
          {fields.map((f) => (
            <button key={f.key} type="button" className="coding-phone-field" onClick={() => onStep(event, f.key)}>
              <span className="coding-phone-field-label">{f.label}</span>
              <span className="coding-phone-field-value">
                {f.tone && <span className="coding-phone-dot" data-tone={f.tone} aria-hidden />}
                <span>
                  {f.value ?? <span className="coding-phone-quiet">Not set</span>}
                  {f.detail && <span className="coding-phone-quiet"> · {f.detail}</span>}
                </span>
              </span>
              <RightOutlined className="coding-phone-chevron" aria-hidden />
            </button>
          ))}
        </div>
        <ClipRow event={event} player={player} onRetime={onRetime} />
      </div>
      <div className="coding-phone-editfoot">
        <Button
          variant="filled"
          color="default"
          size="large"
          icon={<CaretRightFilled />}
          onClick={() => {
            player.onSeek(event.time);
            if (!player.playing) player.onPlayPause();
          }}
        >
          Play clip
        </Button>
        <Button type="primary" size="large" onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  );
}

/** Seconds as the trim shows them: to a tenth ("2:31.4"). */
const clockTenths = (t) => `${formatTime(t)}.${Math.floor((t * 10) % 10)}`;
/** The stretch of match the trim shows: the clip, and as long again (five seconds at least) either side. */
const windowFor = (start, end, duration) => {
  const pad = Math.max(5, end - start);
  const from = Math.max(0, start - pad);
  return { from, span: Math.min(duration || end + pad, end + pad) - from };
};
const MIN_CLIP = 0.5;

/**
 * An event's clip in its sheet: its times and length, and its ends set to the video's frame (step the video to
 * the moment, then Start here or End here), for when a drag on the timeline isn't fine enough. The timeline
 * above shows the clip close up while the sheet's open, to drag. One still running has no end yet.
 */
function ClipRow({ event, player, onRetime }) {
  const now = player.currentTime;
  const end = event.running ? Math.max(now, event.time + MIN_CLIP) : event.end;
  return (
    <section className="coding-phone-trim" aria-label="Clip">
      <div className="coding-phone-trim-head">
        <span className="coding-phone-field-label">Clip</span>
        <span className="coding-phone-trim-times coding-num">
          {clockTenths(event.time)} – {event.running ? 'now' : clockTenths(end)}
        </span>
        <span className="coding-phone-quiet coding-num">{(end - event.time).toFixed(1)}s</span>
      </div>
      <div className="coding-phone-trim-set">
        <Button variant="filled" color="default" onClick={() => onRetime(event.id, { start: now })}>
          Start here
        </Button>
        <Button variant="filled" color="default" disabled={event.running} onClick={() => onRetime(event.id, { start: event.time, end: now })}>
          End here
        </Button>
      </div>
    </section>
  );
}

/**
 * The events sheet's top, dragged down to close it. It follows the finger down and gives a little up; let go
 * past a quarter of the sheet, or flicked, it closes, else it springs back. It moves the drawer's panel
 * itself (antd's own, by its class), and only once the finger's moved, so a tap on the head's buttons still
 * clicks them; a second finger is ignored.
 * @param {() => void} onClose
 */
function useSheetDrag(onClose) {
  const drag = useRef(null);
  const settle = (e, cancelled) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (!d.moved) return;
    const { panel } = d;
    const velocity = d.dy / Math.max(1, e.timeStamp - d.t);
    panel.style.transition = 'transform 240ms cubic-bezier(0.32, 0.72, 0, 1)';
    if (!cancelled && d.dy > 0 && (d.dy > panel.offsetHeight / 4 || velocity > 0.11)) {
      // Off the bottom, then shut; antd's own exit then has nowhere to go. reset() clears this once it's shut.
      panel.style.transform = 'translateY(100%)';
      onClose();
    } else {
      panel.style.transform = '';
    }
  };
  return {
    /** For the drawer's afterOpenChange: what a drag left on the panel goes, so it opens as antd moves it. */
    reset: (open) => {
      if (open) return;
      const panel = document.querySelector('.coding-phone-sheet .ant-drawer-content-wrapper');
      if (panel) panel.style.transition = panel.style.transform = '';
    },
    handlers: {
      onPointerDown: (e) => {
        if (drag.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const panel = e.currentTarget.closest('.ant-drawer-content-wrapper');
        if (panel) drag.current = { id: e.pointerId, y: e.clientY, t: e.timeStamp, dy: 0, moved: false, panel };
      },
      onPointerMove: (e) => {
        const d = drag.current;
        if (!d || e.pointerId !== d.id) return;
        const dy = e.clientY - d.y;
        if (!d.moved) {
          if (Math.abs(dy) < 6) return;
          d.moved = true;
          d.t = e.timeStamp;
          d.y = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
          d.panel.style.transition = 'none';
          return;
        }
        d.dy = dy;
        // Down, with the finger; up (it's already open), a few pixels at most, slower the further it goes.
        const y = dy >= 0 ? dy : -12 * (1 - Math.exp(dy / 60));
        d.panel.style.transform = `translateY(${y}px)`;
      },
      onPointerUp: (e) => settle(e, false),
      onPointerCancel: (e) => settle(e, true),
    },
  };
}

/**
 * The match under the transport: what's played, every event's clip, and the playhead. Drag or tap to go there.
 * While it's held the playhead stays under the finger, the video seeks at most once a frame (not on every
 * move), and playback pauses, picking up where it was let go, as a phone's own player does.
 *
 * With an event open (being coded, or in its sheet) it closes in on that event: a stretch of the match around
 * its clip, with the clip framed and an end to drag at either side, or the clip itself to move both (the
 * whole match is too small for this on a phone, a few pixels a clip). The video pauses and follows the end
 * that's held, so it's set by eye, and a label over it gives the time to a tenth and the length. Let go, it's
 * kept. It's half a second long at least; one still running has only a start. Done, it opens back out.
 */
function Scrubber({ now, duration, events, currentId, playing, onPlayPause, onSeek, focus, onRetime }) {
  const track = useRef(null);
  const drag = useRef(null);
  const frame = useRef(0);
  // While a finger's down: where the playhead is (scrubbing), or the clip's ends (trimming); and the stretch
  // shown when it went down, held still so what's under the finger doesn't slide away.
  const [held, setHeld] = useState(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const live = focus?.running;
  const clip = focus && {
    start: held?.start ?? focus.time,
    end: held?.end ?? (live ? Math.max(now, focus.time + MIN_CLIP) : focus.end),
  };
  const view = held?.view ?? (focus ? windowFor(focus.time, clip.end, duration) : { from: 0, span: duration || 1 });
  const at = (t) => `${clamp(((t - view.from) / view.span) * 100, 0, 100)}%`;
  const shown = held?.time ?? now;
  const timeAt = (x, within) => {
    const r = track.current.getBoundingClientRect();
    return within.from + clamp((x - r.left) / r.width, 0, 1) * within.span;
  };
  const seekSoon = (t) => {
    drag.current.seek = t;
    if (!frame.current)
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        if (drag.current) onSeek(drag.current.seek);
      });
  };
  const fit = (part, from, d) => {
    const hi = duration || Infinity;
    if (part === 'start') return { start: clamp(from.start + d, 0, from.end - MIN_CLIP), end: from.end };
    if (part === 'end') return { start: from.start, end: clamp(from.end + d, from.start + MIN_CLIP, hi) };
    const by = clamp(d, -from.start, hi - from.end);
    return { start: from.start + by, end: from.end + by };
  };
  const down = (e) => {
    if (drag.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const part = focus ? e.target.closest('[data-part]')?.dataset.part : undefined;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (part && !(live && part !== 'start')) {
      // Trimming: it stays paused after, on the frame it was set to.
      if (playing) onPlayPause();
      const from = { start: clip.start, end: clip.end };
      drag.current = { id: e.pointerId, part, x0: timeAt(e.clientX, view), from, view, last: from };
      setHeld({ ...from, part, view });
      return;
    }
    drag.current = { id: e.pointerId, part: null, resume: playing, view, last: now };
    if (playing) onPlayPause();
    move(e);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    if (!d.part) {
      d.last = timeAt(e.clientX, d.view);
      setHeld({ time: d.last, view: d.view });
      seekSoon(d.last);
      return;
    }
    d.last = fit(d.part, d.from, timeAt(e.clientX, d.view) - d.x0);
    setHeld({ ...d.last, part: d.part, view: d.view });
    seekSoon(d.part === 'end' ? d.last.end : d.last.start);
  };
  const up = (e) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    setHeld(null);
    if (!d.part) {
      onSeek(d.last);
      if (d.resume) onPlayPause();
      return;
    }
    onSeek(d.part === 'end' ? d.last.end : d.last.start);
    onRetime(focus.id, live ? { start: d.last.start } : d.last);
  };
  // The end being dragged, and its label.
  const edge = held?.part && (held.part === 'end' ? held.end : held.start);
  const handle = (part, t) => (
    <span
      className="coding-phone-trim-handle"
      data-part={part}
      style={{ left: at(t) }}
      role="slider"
      tabIndex={0}
      aria-label={part === 'start' ? `${focus.code} start` : `${focus.code} end`}
      aria-valuemin={0}
      aria-valuemax={Math.round(duration || 0)}
      aria-valuenow={Math.round(t * 10) / 10}
      aria-valuetext={clockTenths(t)}
      onKeyDown={(e) => {
        const step = { ArrowLeft: -0.1, ArrowRight: 0.1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = fit(part, { start: clip.start, end: clip.end }, e.shiftKey ? step * 10 : step);
        onRetime(focus.id, live ? { start: next.start } : next);
        onSeek(part === 'end' ? next.end : next.start);
      }}
    />
  );
  const scrub = !focus && {
    role: 'slider',
    tabIndex: 0,
    'aria-label': 'Match time',
    'aria-valuemin': 0,
    'aria-valuemax': Math.round(duration || 0),
    'aria-valuenow': Math.round(shown),
    'aria-valuetext': formatTime(shown),
    onKeyDown: (e) => {
      const by = { ArrowLeft: -5, ArrowRight: 5 }[e.key];
      if (!by) return;
      e.preventDefault();
      onSeek(clamp(now + by, 0, duration || 0));
    },
  };
  return (
    <div
      className="coding-phone-scrub"
      {...scrub}
      role={focus ? 'group' : 'slider'}
      aria-label={focus ? `${focus.code} clip` : 'Match time'}
      data-focus={focus ? true : undefined}
      data-dragging={held ? true : undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <div ref={track} className="coding-phone-track">
        {events.map(
          (e) =>
            // Close in, only the events in the stretch shown (the rest would pile up at its ends).
            e.id !== focus?.id &&
            e.time < view.from + view.span &&
            (e.running ? now : e.end) > view.from && (
              <span
                key={e.id}
                className="coding-phone-mark"
                data-current={e.id === currentId || undefined}
                style={{ left: at(e.time), width: `max(4px, calc(${at(e.running ? now : e.end)} - ${at(e.time)}))` }}
              />
            ),
        )}
        {focus && (
          <>
            <span
              className="coding-phone-trim-clip"
              data-part={live ? undefined : 'body'}
              style={{ left: at(clip.start), right: `calc(100% - ${at(clip.end)})` }}
            />
            {handle('start', clip.start)}
            {!live && handle('end', clip.end)}
          </>
        )}
        <span className="coding-phone-playhead" style={{ left: at(shown) }} />
        {edge !== undefined && edge !== null && (
          <span className="coding-phone-trim-label coding-num" style={{ left: at(edge) }} aria-hidden>
            {clockTenths(edge)} · {(clip.end - clip.start).toFixed(1)}s
          </span>
        )}
      </div>
    </div>
  );
}
