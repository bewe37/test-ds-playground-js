'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CaretRightFilled,
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  DownOutlined,
  LeftOutlined,
  PauseOutlined,
  RightOutlined,
  UpOutlined,
} from '@ant-design/icons';
import { Button, Drawer, Segmented, theme as antdTheme } from 'antd';
import { OverflowMenu } from '../../../../components/OverflowMenu';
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
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/** The steps an event's code asks for, in the order they're coded. */
const stepsOf = (event) => [event.asks.tag && 'who', event.asks.outcome && 'how', event.asks.location && 'where'].filter(Boolean);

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
  subtitle,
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
  const [codeFilter, setCodeFilter] = useState(null);
  const [toast, setToast] = useState(/** @type {{ key: number, title: string, detail?: string, onUndo?: () => void } | null} */ (null));
  const [side, setSide] = useState(0);
  const toastCount = useRef(0);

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
  const latest = events.reduce((a, e) => (!a || (e.seq ?? 0) > (a.seq ?? 0) ? e : a), null);

  const say = (title, detail, onUndo) => setToast({ key: ++toastCount.current, title, detail, onUndo });
  const saved = (e) => {
    const who = playerOf(e);
    say(`${e.code} saved`, [who && tagName(who), e.outcome].filter(Boolean).join(' · '), () => onDelete(e.id));
  };

  const tap = (code) => {
    const toggle = timingOf(code).mode === 'toggle';
    const event = onRecord(code);
    // A code that starts and stops runs till it's tapped again; its details wait for its sheet.
    if (!event || toggle) return;
    const steps = stepsOf(event);
    if (steps.length) {
      const who = steps[0] === 'who' && sides.length;
      if (who) setSide(0);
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

  return (
    <div className="coding-phone">
      <header className="coding-phone-head">
        <Button type="text" className="coding-phone-icon" icon={<LeftOutlined />} aria-label="Back to matches" onClick={onBack} />
        <div className="coding-phone-heading">
          <h1 className="coding-phone-title">{title}</h1>
          {subtitle && <p className="coding-phone-subtitle">{subtitle}</p>}
        </div>
        {state && (
          <OverflowMenu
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
          </OverflowMenu>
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
          <button type="button" className="coding-phone-jump coding-num" aria-label="Back 10 seconds" onClick={() => player.onSeek(Math.max(0, now - 10))}>
            −10
          </button>
          <button type="button" className="coding-phone-play" aria-label={player.playing ? 'Pause' : 'Play'} onClick={player.onPlayPause}>
            {player.playing ? <PauseOutlined /> : <CaretRightFilled />}
          </button>
          <button
            type="button"
            className="coding-phone-jump coding-num"
            aria-label="Forward 10 seconds"
            onClick={() => player.onSeek(Math.min(player.duration || now + 10, now + 10))}
          >
            +10
          </button>
        </div>
        <div className="coding-phone-rate">
          <OverflowMenu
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
          </OverflowMenu>
        </div>
      </div>
      <Scrubber now={now} duration={player.duration} events={events} currentId={target?.id} onSeek={player.onSeek} />

      <div className="coding-phone-body">
        {coding ? (
          <section className="coding-phone-step" aria-label={`${coding.code}: ${STEP_NAMES[step]}`}>
            <div className="coding-phone-stepbar">
              <Button type="text" className="coding-phone-icon-sm" icon={<CloseOutlined />} aria-label="Done with this event" onClick={finish} />
              <span className="coding-phone-chip">{coding.code}</span>
              <ol className="coding-phone-crumbs">
                {flow.steps.map((name, i) => (
                  <li key={name} aria-current={i === flow.at ? 'step' : undefined}>
                    {STEP_NAMES[name]}
                  </li>
                ))}
              </ol>
              <Button
                shape="round"
                variant={has[step] ? 'solid' : 'filled'}
                color={has[step] ? 'primary' : 'default'}
                className="coding-phone-next"
                onClick={next}
                iconPlacement="end"
                icon={has[step] && !last ? <RightOutlined /> : undefined}
              >
                {!has[step] ? 'Skip' : last ? (flow.back ? 'Done' : 'Save') : 'Next'}
              </Button>
            </div>

            {/* What's been picked so far, a tap from changing (not on the first step, nor on its own). */}
            {flow.at > 0 && has.who && (
              <div className="coding-phone-done">
                <CheckOutlined className="coding-phone-done-check" />
                <span className="coding-phone-done-text">
                  {tagName(playerOf(coding))}
                  <span className="coding-phone-quiet">
                    {' · '}
                    {step === 'where' && coding.outcome ? coding.outcome : teamName(playerOf(coding))}
                  </span>
                </span>
                <button type="button" className="coding-phone-link" onClick={() => setFlow({ ...flow, at: 0 })}>
                  Change
                </button>
              </div>
            )}

            {step === 'who' && <WhoStep event={coding} sides={sides} side={side} onSide={setSide} players={players} onTag={onTag} />}
            {step === 'how' && (
              <div className="coding-phone-outcomes" role="group" aria-label={coding.asks.outcome.name}>
                {coding.asks.outcome.options.map((outcome) => (
                  <button
                    key={outcome}
                    type="button"
                    className="coding-phone-outcome"
                    aria-pressed={coding.outcome === outcome && !coding.guessed.outcome}
                    onClick={() => {
                      const picking = coding.outcome !== outcome || coding.guessed.outcome;
                      onOutcome(outcome);
                      // Picked, it moves on; tapped again (taken off), it stays.
                      if (picking) next();
                    }}
                  >
                    <span className="coding-phone-dot" data-tone={succeeded(coding.asks, outcome) ? 'good' : 'bad'} aria-hidden />
                    {outcome}
                  </button>
                ))}
              </div>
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
          <button type="button" className="coding-phone-bar" aria-haspopup="dialog" aria-expanded={Boolean(sheet)} onClick={() => setSheet({ view: 'list' })}>
            <span className="coding-phone-bar-text">
              <span className="coding-phone-bar-title">
                Events <span className="coding-phone-count coding-num">{events.length}</span>
              </span>
              <span className="coding-phone-bar-status coding-num">{statusOf(coding, step, latest, playerOf)}</span>
            </span>
            <span className="coding-phone-round" aria-hidden>
              <UpOutlined />
            </span>
          </button>

          {toast && (
            <div key={toast.key} className="coding-phone-toast" role="status">
              <CheckOutlined className="coding-phone-done-check" />
              <span className="coding-phone-toast-text">
                {toast.title}
                {toast.detail && <span className="coding-phone-quiet"> · {toast.detail}</span>}
              </span>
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
        >
          <span className="coding-phone-handle" aria-hidden />
          {sheet?.view === 'edit' ? (
            <EventSheet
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
                if (deleted) say(`${e.code} deleted`, undefined, deleted.restore);
              }}
            />
          ) : (
            <EventList
              events={events}
              now={now}
              currentId={target?.id}
              codeFilter={codeFilter}
              onCodeFilter={setCodeFilter}
              playerOf={playerOf}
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
  );
}

/** The events bar's second line: what's being coded and what it's waiting on, or the last event. */
function statusOf(coding, step, latest, playerOf) {
  if (coding) {
    const who = playerOf(coding);
    const by = who ? ` by ${tagName(who)}` : ` at ${formatTime(coding.time)}`;
    const ask = { who: 'pick who', how: 'how did it go?', where: 'where?' }[step];
    return `Coding: ${coding.code}${by} · ${ask}`;
  }
  if (!latest) return 'Nothing coded yet';
  const who = playerOf(latest);
  return ['Last:', [latest.code, who && tagName(who), formatTime(latest.time)].filter(Boolean).join(' · ')].join(' ');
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

/** The events sheet: every event, newest first, filtered by code; one tapped opens it. */
function EventList({ events, now, currentId, codeFilter, onCodeFilter, playerOf, onClose, onOpen }) {
  const names = [...new Set(events.map((e) => e.code))].sort();
  const shown = events.filter((e) => !codeFilter || e.code === codeFilter).sort((a, b) => b.time - a.time);
  // The one picked, or else the one the playhead's in (or last passed).
  const current = currentId ?? shown.find((e) => e.time <= now)?.id;
  return (
    <>
      <div className="coding-phone-sheethead">
        <h2 className="coding-phone-sheettitle">
          Events <span className="coding-phone-count coding-num">{shown.length}</span>
        </h2>
        <OverflowMenu
          title="Codes"
          menu={{
            items: [null, ...names].map((name) => ({
              key: name ?? '',
              label: name ?? 'All codes',
              icon: (name ?? null) === codeFilter ? <CheckOutlined /> : <span className="coding-phone-menu-blank" />,
            })),
            onClick: ({ key }) => onCodeFilter(key || null),
          }}
        >
          <button type="button" className="coding-phone-pill">
            {codeFilter ?? 'All codes'}
            <DownOutlined className="coding-phone-pill-caret" />
          </button>
        </OverflowMenu>
        <Button
          variant="filled"
          color="default"
          shape="circle"
          className="coding-phone-round-btn"
          icon={<DownOutlined />}
          aria-label="Close events"
          onClick={onClose}
        />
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
                <RightOutlined className="coding-phone-chevron" />
              </button>
            </li>
          );
        })}
      </ol>
      {!shown.length && <p className="coding-phone-quiet coding-phone-empty">No events yet. Tap a code to record one.</p>}
    </>
  );
}

/** One event: its details a tap from changing, its time a second at a time, and Play clip. */
function EventSheet({ event, who, teamName, player, onBack, onStep, onRetime, onDone, onDelete }) {
  if (!event) return null;
  const nudge = (by) => onRetime(event.id, { start: event.time + by, ...(!event.running && { end: event.end + by }) });
  const fields = [
    event.asks.tag && {
      key: 'who',
      label: 'Who',
      value: who ? tagName(who) : null,
      detail: who && teamName(who),
    },
    event.asks.outcome && {
      key: 'how',
      label: 'How',
      value: event.outcome,
      tone: event.outcome && (succeeded(event.asks, event.outcome) ? 'good' : 'bad'),
    },
    event.asks.location && {
      key: 'where',
      label: 'Where',
      value: zoneOf(event.location) && (event.to ? `${zoneOf(event.location)} → ${zoneOf(event.to)}` : zoneOf(event.location)),
    },
  ].filter(Boolean);
  return (
    <div className="coding-phone-edit">
      <div className="coding-phone-edithead">
        <Button type="text" className="coding-phone-icon-sm" icon={<LeftOutlined />} aria-label="Back to events" onClick={onBack} />
        <h2 className="coding-phone-edittitle coding-num">
          {event.code} · {formatTime(event.time)}
        </h2>
        <Button
          color="danger"
          variant="filled"
          shape="circle"
          className="coding-phone-round-btn"
          icon={<DeleteOutlined />}
          aria-label={`Delete ${event.code}`}
          onClick={() => onDelete(event)}
        />
      </div>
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
            <RightOutlined className="coding-phone-chevron" />
          </button>
        ))}
        <div className="coding-phone-field coding-phone-field-time">
          <span className="coding-phone-field-label">Time</span>
          <span className="coding-phone-field-value coding-num">
            {formatTime(event.time)} – {event.running ? 'now' : formatTime(event.end)}
          </span>
          <span className="coding-phone-nudges">
            <Button variant="filled" color="default" className="coding-phone-nudge" aria-label="A second earlier" onClick={() => nudge(-1)}>
              −1s
            </Button>
            <Button variant="filled" color="default" className="coding-phone-nudge" aria-label="A second later" onClick={() => nudge(1)}>
              +1s
            </Button>
          </span>
        </div>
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

/** The match under the transport: what's played, every event's clip, and the playhead. Drag or tap to go there. */
function Scrubber({ now, duration, events, currentId, onSeek }) {
  const track = useRef(null);
  const span = duration || 1;
  const at = (s) => `${clamp((s / span) * 100, 0, 100)}%`;
  const seekTo = (e) => {
    const r = track.current.getBoundingClientRect();
    onSeek(clamp((e.clientX - r.left) / r.width, 0, 1) * (duration || 0));
  };
  return (
    <div
      className="coding-phone-scrub"
      role="slider"
      tabIndex={0}
      aria-label="Match time"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration || 0)}
      aria-valuenow={Math.round(now)}
      aria-valuetext={formatTime(now)}
      onKeyDown={(e) => {
        const by = { ArrowLeft: -5, ArrowRight: 5 }[e.key];
        if (!by) return;
        e.preventDefault();
        onSeek(clamp(now + by, 0, duration || 0));
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        seekTo(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && seekTo(e)}
    >
      <div ref={track} className="coding-phone-track">
        <span className="coding-phone-played" style={{ width: at(now) }} />
        {events.map((e) => (
          <span
            key={e.id}
            className="coding-phone-mark"
            data-current={e.id === currentId || undefined}
            style={{ left: at(e.time), width: `max(4px, ${clamp((((e.running ? now : e.end) - e.time) / span) * 100, 0, 100)}%)` }}
          />
        ))}
        <span className="coding-phone-playhead" style={{ left: at(now) }} />
      </div>
    </div>
  );
}
