'use client';

import { CaretRightFilled, EditOutlined, MoreOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { Button, Grid, Progress, Table, theme as antdTheme } from 'antd';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useSyncExternalStore } from 'react';
import { OverflowMenu } from '../../components/OverflowMenu';
import { CellMeta } from '../../components/DataTable';
import { CollectionCard } from '../../components/CollectionCard';
import { SectionCard, useSectionCardTokens } from '../../components/SectionCard';
import { Tag } from '../../components/Tag';
import { Tooltip } from '../../components/Tooltip';
import { TruncatedText } from '../../components/TruncatedText';
import { MediaCard } from '../../components/MediaCard';
import { codingStatus, eventCount, progressOf, recentlyCoded, season, toContinue } from '../../data/codingProgress';
import { matchHref, matchSettingsHref, matchStore } from '../../data/matches';
import { playlistHref, playlistMeta, playlists } from '../../data/playlists';
import { useMode } from '../providers';
import { AppFrame } from './AppFrame';
import { useAccount } from './useAccount';
import './home.css';

// Home (Code-V1 725:1555, "Home · Simple"): a greeting, the match to pick up again (where its coding got
// to, and a button straight back into it), the recent matches and the recent playlists. Laid out one of
// three ways while we settle on one (HomeLayout); the parts are the same in each.
//
// Type is the app's: every heading 16/24 at the normal weight (500), as page and card titles are; body
// 14/22 and details 12/20 at 400, secondary where they describe. The recent matches are a list table and
// follow the list tables' rules (DataTable): name first, counts in a 120px column of tabular figures,
// each row's More menu last, and on a narrow screen only the name and the menu, the rest under the name.

/**
 * @typedef {'focus' | 'split' | 'spotlight'} HomeLayout
 * - focus: one column. The match to continue across the top, then the matches, then the playlists in a row.
 * - split: the match to continue across the top; under it the matches, and beside them the playlists as a list
 *   in a rail, as many as stand as tall as the table (four), so the two end together.
 * - spotlight: the match to continue as a tall card beside the matches; the playlists in a row under both.
 */

const RECENT_MATCHES = 5;


const dayFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
});
const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const todayFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'short',
  day: 'numeric',
});
const ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
};

/** Match time, as the clock shows it: minutes run on past the hour ("80:00", not "1:20:00"). */
const matchClock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** "Good morning", "Good afternoon" or "Good evening", by the hour. */
const greetingAt = (date) => {
  const hour = date.getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
};

/** "2 hours ago", "yesterday", "3 days ago". */
const hoursAgo = (hours) => (hours < 24 ? ago.format(-hours, 'hour') : ago.format(-Math.round(hours / 24), 'day'));

/** An <a> styled as a Button that navigates in the app (a new tab still works). */
function LinkButton({ href, ...props }) {
  const router = useRouter();
  return (
    <Button
      href={href}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        router.push(href);
      }}
      {...props}
    />
  );
}

/**
 * The link to everything of a block's kind ("All matches"), in its head: a default button, as Match settings
 * is. It's 32px tall but takes the heading's 24px line (home.css), so a head with it is as tall as one without.
 */
function MoreLink({ href, what }) {
  return (
    <LinkButton href={href} className="home-block-more">
      All {what}
    </LinkButton>
  );
}

/**
 * A block, as the settings pages are made of (SectionCard): its name in the tinted head (no line under it:
 * what each holds is plain from what's in it), with the link to everything of its kind at the head's end,
 * where a settings card keeps its action.
 */
function Block({ title, href, more, className, children }) {
  // `more` names what "All …" lists: "matches", "playlists".
  return (
    <div className={className}>
      <SectionCard title={title} extra={href && <MoreLink href={href} what={more} />}>
        {children}
      </SectionCard>
    </div>
  );
}

/**
 * @typedef {'compact' | 'stats' | 'banner'} HomeCardStyle How In progress lays out its match, while we settle on one:
 * - compact: a smaller frame, and beside it the details, progress and buttons together at the top.
 * - stats: the frame, the details with the buttons at their end, then what's coded as three figures over the bar.
 * - banner: the frame across the whole block, darkened toward its start, with the details, progress and buttons on it.
 */
const CardStyle = createContext(/** @type {HomeCardStyle} */ ('stats'));

/**
 * The match coded most recently and not finished: its frame, where coding got to, and back into it.
 * @param {{ match: import('../../data/matches').Match, tall?: boolean }} props Tall (spotlight): the frame above the details,
 *   on a wide enough page (home.css); here it only sizes the picture's download.
 */
function ContinueCard({ match, tall = false }) {
  const style = useContext(CardStyle);
  const progress = progressOf(match.id);
  const percent = Math.round((progress.codedTo / progress.duration) * 100);
  const href = matchHref(match);
  const status = codingStatus[progress.status];
  const meta = [`Last coded ${hoursAgo(progress.lastCoded)}`, match.round !== null && `Round ${match.round}`, shortDate.format(new Date(match.date))];
  const bar = <Progress percent={percent} showInfo={false} strokeColor="var(--home-progress)" aria-label={`${percent}% coded`} />;

  return (
    <div className="home-continue" data-style={style}>
      {/* The frame opens the match too; the button is the one keyboards and screen readers get. */}
      <Link href={href} className="home-continue-frame" tabIndex={-1} aria-hidden>
        {/* The page's largest picture, above the fold: loaded first, at the size it shows. */}
        {progress.frame && (
          <Image
            src={progress.frame}
            alt=""
            fill
            sizes={style === 'banner' ? '100vw' : tall ? '(max-width: 640px) 100vw, 560px' : '(max-width: 640px) 100vw, 360px'}
            preload
          />
        )}
        {/* How far coding got, over the picture, unless the figures beside it already say (stats) or there's no corner for it (banner). */}
        {style === 'compact' && <span className="home-chip home-num">{matchClock(progress.codedTo)}</span>}
      </Link>
      <div className="home-continue-body">
        <div className="home-continue-info">
          <div className="home-continue-heading">
            <h3 className="home-heading">{match.name}</h3>
            <Tag tone={status.tone}>{status.label}</Tag>
          </div>
          <p className="home-text home-num">{meta.filter(Boolean).join(' · ')}</p>
        </div>
        {style === 'stats' ? (
          <div className="home-progress">
            <dl className="home-stats home-num">
              <div>
                <dt>Events</dt>
                <dd>{progress.events}</dd>
              </div>
              <div>
                <dt>Coded to</dt>
                <dd>
                  {matchClock(progress.codedTo)} <span className="home-stat-of">of {matchClock(progress.duration)}</span>
                </dd>
              </div>
              <div>
                <dt>Done</dt>
                <dd>{percent}%</dd>
              </div>
            </dl>
            {bar}
          </div>
        ) : (
          <div className="home-progress">
            <div className="home-progress-label home-num">
              <span>
                <span className="home-strong">{eventCount(progress.events)}</span>, coded to {matchClock(progress.codedTo)} of {matchClock(progress.duration)}
              </span>
              <span className="home-strong">{percent}%</span>
            </div>
            {bar}
          </div>
        )}
        <div className="home-continue-actions">
          <LinkButton type="primary" href={href} icon={<CaretRightFilled />}>
            Continue coding
          </LinkButton>
          <LinkButton href={matchSettingsHref(match)}>Match settings</LinkButton>
        </div>
      </div>
    </div>
  );
}

const matchMenu = [
  { key: 'open', icon: <PlayCircleOutlined />, label: 'Open' },
  { key: 'edit', icon: <EditOutlined />, label: 'Edit' },
];

/** The recent matches, as a list table (DataTable's rules), without the search and loading. */
function RecentMatches({ matches }) {
  const router = useRouter();
  const wide = Grid.useBreakpoint().md;
  const statusOf = (match) => codingStatus[progressOf(match.id).status];
  const columns = [
    {
      title: 'Match',
      dataIndex: 'name',
      ellipsis: { showTitle: false },
      // On narrow screens, the hidden columns' status, events and day go under it.
      render: (name, match) => (
        <>
          <Link href={matchHref(match)} className="table-link" onClick={(e) => e.stopPropagation()}>
            <TruncatedText>{name}</TruncatedText>
          </Link>
          <CellMeta parts={[statusOf(match).label, eventCount(progressOf(match.id).events), dayFormat.format(new Date(match.date))]} />
        </>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 140,
      responsive: ['md'],
      render: (_, match) => <Tag tone={statusOf(match).tone}>{statusOf(match).label}</Tag>,
    },
    {
      title: 'Events',
      key: 'events',
      width: 120,
      responsive: ['md'],
      render: (_, match) => <span className="home-num">{progressOf(match.id).events}</span>,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      width: 140,
      responsive: ['md'],
      // Its header takes in the actions column's too (whose own is hidden), as on Matches.
      colSpan: wide ? 2 : 1,
      onHeaderCell: () => ({
        className: wide ? 'table-header-over-actions' : undefined,
      }),
      render: (date) => <span className="home-num">{dayFormat.format(new Date(date))}</span>,
    },
    {
      key: 'actions',
      title: <span style={visuallyHidden}>Actions</span>,
      colSpan: wide ? 0 : 1,
      width: 56,
      align: 'center',
      className: 'table-actions',
      onCell: () => ({
        style: { paddingBlock: 0 },
        onClick: (e) => e.stopPropagation(),
      }),
      render: (_, match) => (
        <OverflowMenu
          title={match.name}
          placement="bottomRight"
          menu={{
            items: matchMenu,
            onClick: ({ key }) => router.push(key === 'edit' ? matchSettingsHref(match) : matchHref(match)),
          }}
        >
          <Tooltip title="More actions">
            <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${match.name}`} />
          </Tooltip>
        </OverflowMenu>
      ),
    },
  ];
  return (
    <Table
      bordered
      rowKey="id"
      columns={columns}
      dataSource={matches}
      pagination={false}
      // Its name and "All matches" in the table's own title, tinted as a block's head: the table is the
      // block, rather than sitting in one inside a second frame.
      title={() => (
        <div className="home-table-head">
          <h2 className="home-heading">Recent matches</h2>
          <MoreLink href="/matches" what="matches" />
        </div>
      )}
      onRow={(match) => ({
        onClick: () => router.push(matchHref(match)),
        style: { cursor: 'pointer' },
      })}
    />
  );
}

/** The recent playlists as cards, in a row (focus, spotlight). */
const CLIPS = { one: 'clip', other: 'clips' };

function PlaylistCards({ items }) {
  return (
    <div className="home-collection-cards">
      {items.map((playlist) => (
        <CollectionCard
          key={playlist.id}
          name={playlist.name}
          href={playlistHref(playlist)}
          linkAs={Link}
          count={playlist.clips}
          noun={CLIPS}
          thumbnail={playlist.thumbnail}
          meta={playlistMeta(playlist)}
        />
      ))}
    </div>
  );
}

/** The recent playlists as a list, each a thumbnail beside its name (split's rail). */
function PlaylistList({ items }) {
  const router = useRouter();
  return (
    <ul className="home-playlist-list">
      {items.map((playlist) => (
        <MediaCard
          key={playlist.id}
          as="li"
          title={playlist.name}
          thumbnail={playlist.thumbnail}
          duration={`${playlist.clips} clips`}
          details={[playlistMeta(playlist)]}
          onClick={() => router.push(playlistHref(playlist))}
        />
      ))}
    </ul>
  );
}

// Now, on the client: the greeting and today's date are the viewer's own time. On the server there's no
// viewer yet, so the first paint waits for it rather than guessing a timezone and flipping after.
const subscribeNever = () => () => {};
const clientNow = typeof window === 'undefined' ? null : new Date();
const useNow = () =>
  useSyncExternalStore(
    subscribeNever,
    () => clientNow,
    () => null,
  );

/** @param {{ layout?: HomeLayout, card?: HomeCardStyle }} props */
export function HomePage({ layout = 'split', card = 'stats' }) {
  const { token } = antdTheme.useToken();
  const { tokens: cardTokens } = useSectionCardTokens();
  const { mode } = useMode();
  const { userName } = useAccount();
  const all = useSyncExternalStore(matchStore.subscribe, matchStore.getAll, matchStore.getAll);
  const now = useNow();
  const firstName = userName.split(' ')[0];
  const current = toContinue(all);
  const recent = recentlyCoded(all).slice(0, RECENT_MATCHES);
  const withClips = playlists.filter((p) => p.clips);

  const matchesBlock = (
    <div className="home-area-matches">
      <RecentMatches matches={recent} />
    </div>
  );
  const playlistsBlock = (
    <Block title="Recent playlists" href="/playlists" more="playlists" className="home-area-playlists">
      {layout === 'split' ? <PlaylistList items={withClips.slice(0, 4)} /> : <PlaylistCards items={withClips.slice(0, 4)} />}
    </Block>
  );

  return (
    <CardStyle.Provider value={card}>
      <AppFrame
        title={now ? `${greetingAt(now)}, ${firstName}` : `Welcome back, ${firstName}`}
        description={[now && todayFormat.format(now), `${season.team}, ${season.year} season`].filter(Boolean).join(' · ')}
      >
        <div
          className="home"
          data-layout={layout}
          style={{
            '--home-bg': token.colorBgContainer,
            '--home-border': token.colorBorderSecondary,
            '--home-radius': `${token.borderRadiusLG}px`,
            '--home-radius-sm': `${token.borderRadiusSM}px`,
            '--home-text': token.colorText,
            '--home-text-secondary': token.colorTextSecondary,
            '--home-text-tertiary': token.colorTextTertiary,
            '--home-fill': token.colorFillQuaternary,
            '--home-progress': token.colorSuccess,
            // A block's head tint (Section Card's headerBg), for the matches table's title.
            '--home-head-bg': cardTokens.headerBg,
            '--home-weight': token.fontWeightNormal ?? 500,
            // An image's outline: pure black or white at 10%, never a tinted grey that picks up the picture.
            '--home-image-outline': mode === 'dark' ? 'oklch(1 0 0 / 0.1)' : 'oklch(0 0 0 / 0.1)',
          }}
        >
          <div className="home-grid">
            {current && (
              <Block title="In progress" className="home-area-continue">
                <ContinueCard match={current} tall={layout === 'spotlight'} />
              </Block>
            )}
            {matchesBlock}
            {playlistsBlock}
          </div>
        </div>
      </AppFrame>
    </CardStyle.Provider>
  );
}
