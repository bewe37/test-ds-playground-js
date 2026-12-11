'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  CheckCircleFilled,
  ClockCircleOutlined,
  CloseCircleFilled,
  CloseOutlined,
  DownloadOutlined,
  LoadingOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons';
import { Button, Progress, theme as antdTheme } from 'antd';
import { Chevron } from '../icons/Chevron';
import { Tooltip } from '../Tooltip';
import { countLabel } from './labels';

// Prism "Export / Toast" (Figma 518:73491; Code V1 flow 4): the files an export makes, docked at the
// bottom of the panel while they're made and until they're downloaded. Two phases:
// - Exporting: overall progress, Cancel, and Details, which lists each file as it goes (done,
//   exporting with its percentage, or queued).
// - Ready: Download all, and Files, which lists the files by clip with their sizes. Download all hands
//   the files to the browser's own downloads and the toast closes: the browser shows the progress.
//   Where the export's kept (the Files page) is linked under the title, for later.
// It stays mounted while it fades out, showing the job it closed with.

/**
 * @typedef {object} ExportFile
 * @property {string} id
 * @property {string} clipId
 * @property {string} clipTitle
 * @property {string} angle e.g. "Primary"
 * @property {'queued' | 'exporting' | 'ready' | 'failed'} status
 * @property {number} [progress] 0–100, while exporting.
 * @property {number} [size] In bytes, once known.
 * @property {string} [url] Where the browser downloads it from, once ready.
 * @property {string} [fileName] The name to save it as; otherwise the server's.
 */

/**
 * @typedef {object} ExportJob
 * @property {string} id A new id is a new export: the toast starts collapsed again.
 * @property {ExportFile[]} files
 * @property {string} [summary] The settings, e.g. "1080p · Auto · 12 Mbps".
 * @property {string} [url] One archive of every file. Download all takes it instead of each file's
 *   url, which the browser may ask to allow as several downloads.
 * @property {string} [fileName]
 */

const megabytes = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
const gigabytes = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

export function formatSize(bytes) {
  return bytes >= 1e9 ? `${gigabytes.format(bytes / 1e9)} GB` : `${megabytes.format(bytes / 1e6)} MB`;
}

const exporting = (file) => file.status === 'queued' || file.status === 'exporting';

// Export progress: finished files count in full, queued ones not at all; failed ones drop out.
function exportPercent(files) {
  const counted = files.filter((file) => file.status !== 'failed');
  if (!counted.length) return 100;
  const total = counted.reduce((sum, file) => sum + (file.status === 'ready' ? 100 : file.status === 'exporting' ? (file.progress ?? 0) : 0), 0);
  return Math.floor(total / counted.length);
}

// The files grouped by clip, in the order they were exported.
function byClip(files) {
  const groups = new Map();
  for (const file of files) {
    if (!groups.has(file.clipId)) groups.set(file.clipId, { title: file.clipTitle, files: [] });
    groups.get(file.clipId).files.push(file);
  }
  return [...groups.values()];
}

// Hands downloads to the browser, as a link with `download` would: the archive if there is one,
// otherwise each file. (`download` names the file for same-origin and blob: URLs; a file elsewhere
// needs the server's Content-Disposition.)
export function saveWithBrowser(job, files) {
  const sources = job.url ? [job] : files.filter((file) => file.url);
  for (const { url, fileName } of sources) {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName ?? '';
    link.rel = 'noopener';
    document.body.append(link);
    link.click();
    link.remove();
  }
}

function StatusIcon({ status }) {
  const { token } = antdTheme.useToken();
  if (status === 'failed') return <CloseCircleFilled style={{ color: token.colorError }} />;
  if (status === 'exporting') return <LoadingOutlined />;
  if (status === 'queued') return <ClockCircleOutlined style={{ color: token.colorTextSecondary }} />;
  // Done: the tick pops in (see .playlist-export-tick).
  return <CheckCircleFilled className="playlist-export-tick" style={{ color: token.colorSuccess }} />;
}

// Exporting: each file in export order, with how it's going.
function ProgressList({ files }) {
  const { token } = antdTheme.useToken();
  const small = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM };
  return (
    <ul className="playlist-export-files">
      {files.map((file) => {
        const status = {
          ready: file.size ? formatSize(file.size) : 'Done',
          exporting: `${file.progress ?? 0}%`,
          queued: 'Queued',
          failed: 'Failed',
        }[file.status];
        return (
          // Figma's 10px between columns and 7px above and below, off the spacing scale.
          <li key={file.id} className="playlist-export-file" style={{ columnGap: 10, paddingBlock: 7 }}>
            <StatusIcon status={file.status} />
            <span
              className="playlist-ellipsis"
              style={{ fontWeight: token.fontWeightNormal, color: file.status === 'queued' ? token.colorTextSecondary : token.colorText }}
            >
              {file.clipTitle}
            </span>
            <span className="playlist-ellipsis" style={{ ...small, color: token.colorTextSecondary }}>
              {file.angle}
            </span>
            <span
              className="playlist-export-status"
              style={{
                ...small,
                fontWeight: token.fontWeightNormal,
                color: { exporting: token.colorText, failed: token.colorError }[file.status] ?? token.colorTextSecondary,
              }}
            >
              {status}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

// Ready: the files under their clip, with their sizes.
function FileList({ files }) {
  const { token } = antdTheme.useToken();
  const small = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM, fontWeight: token.fontWeightNormal, color: token.colorTextSecondary };
  return (
    <div className="playlist-export-groups" style={{ gap: token.marginXS }}>
      {byClip(files).map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h4 className="playlist-ellipsis" style={{ ...small, margin: 0 }} aria-hidden>
            {group.title}
          </h4>
          <ul className="playlist-export-files">
            {group.files.map((file) => (
              <li key={file.id} className="playlist-export-download" style={{ gap: token.marginXS }}>
                <VideoCameraOutlined aria-hidden style={{ color: token.colorIcon, fontSize: token.fontSizeSM + 2 }} />
                <span className="playlist-ellipsis" style={{ flex: 1, fontWeight: token.fontWeightNormal }}>
                  {file.angle}
                </span>
                {file.status === 'failed' ? (
                  <span style={{ ...small, color: token.colorError }}>Failed</span>
                ) : (
                  <span className="playlist-export-status" style={small}>
                    {file.size ? formatSize(file.size) : null}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/**
 * @param {object} props
 * @param {ExportJob | null} props.job
 * @param {boolean} props.selecting Clips are checked: the selection bar sits just above the toast.
 * @param {() => void} [props.onCancel] Cancels the export.
 * @param {() => void} [props.onDismiss] Closes the toast: its close button, or once the files are
 *   handed to the browser.
 * @param {(files: ExportFile[]) => void} [props.onDownload] The files the browser was given.
 * @param {string} [props.filesHref] Where the export is kept, linked once it's ready.
 * @param {() => void} [props.onOpenFiles] The link was clicked plainly (not to open a new tab): the app
 *   goes there itself, rather than the browser loading the page.
 * @param {(height: number) => void} props.onHeightChange The toast's height, 0 once it's gone, so the
 *   selection bar and the list's end can clear it.
 */
export function ExportToast({ job, selecting, onCancel, onDismiss, onDownload, filesHref, onOpenFiles, onHeightChange }) {
  const { token } = antdTheme.useToken();
  const cardRef = useRef(null);
  // Whether focus is in the toast, for when the button it's on goes away.
  const hadFocus = useRef(false);
  const detailsId = useId();
  const titleId = useId();
  const [expanded, setExpanded] = useState(false);

  // While it fades out, it keeps the job it closed with.
  const [shownJob, setShownJob] = useState(job);
  if (job && job !== shownJob) setShownJob(job);
  const current = job ?? shownJob;
  const open = Boolean(job);
  const files = current?.files ?? [];
  const phase = files.some(exporting) ? 'exporting' : 'ready';

  // The list closes for the selection bar, which sits where it opens, and for a new export, which
  // starts collapsed.
  const [jobId, setJobId] = useState(job?.id);
  const newJob = Boolean(job) && job.id !== jobId;
  if (newJob) setJobId(job.id);
  if (expanded && (selecting || newJob)) setExpanded(false);
  // Closing, the list fades out: it stays mounted until its fade has finished.
  const [listMounted, setListMounted] = useState(false);
  if (expanded && !listMounted) setListMounted(true);

  const ready = files.filter((file) => file.status === 'ready');
  const failed = files.length - ready.length;
  const percent = exportPercent(files);

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!open || !card) {
      onHeightChange(0);
      return undefined;
    }
    const measure = () => onHeightChange(card.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(card);
    return () => observer.disconnect();
  }, [open, onHeightChange]);

  // Ready brings its own buttons. If focus was on one that's gone (Details), it moves to the card's
  // first button (Dismiss) rather than falling to the page.
  useEffect(() => {
    const active = document.activeElement;
    if (hadFocus.current && (active === document.body || active === null)) cardRef.current?.querySelector('button')?.focus();
  }, [phase]);

  const download = () => {
    saveWithBrowser(current, ready);
    onDownload?.(ready);
    onDismiss?.();
  };

  const all = countLabel(files.length, 'file');
  const title = phase === 'exporting' ? `Exporting ${all}` : `${failed ? `${ready.length} of ${all}` : all} ready`;
  // Said once, when the files are ready, rather than every percentage on the way.
  const announcement = open && phase === 'ready' ? `${title} to download.${failed ? ` ${failed} failed.` : ''}` : '';
  const totalSize = ready.reduce((sum, file) => sum + (file.size ?? 0), 0);
  const meta = [current?.summary, phase === 'ready' && totalSize ? formatSize(totalSize) : null].filter(Boolean).join(' · ');
  const medium = { fontWeight: token.fontWeightNormal };
  const secondary = { ...medium, color: token.colorTextSecondary };
  const surface = { borderRadius: token.borderRadiusLG, background: token.colorBgElevated, boxShadow: token.boxShadowSecondary };
  const toggle = (
    <Button
      iconPlacement="end"
      icon={<Chevron direction={expanded ? 'down' : 'up'} />}
      aria-expanded={expanded}
      aria-controls={detailsId}
      disabled={selecting}
      onClick={() => setExpanded((value) => !value)}
    >
      {phase === 'exporting' ? 'Details' : 'Files'}
    </Button>
  );

  return (
    <section
      className="playlist-export"
      aria-labelledby={titleId}
      data-open={open}
      inert={!open}
      onFocus={() => {
        hadFocus.current = true;
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) hadFocus.current = false;
      }}
      style={{ gap: token.marginSM }}
    >
      <p className="playlist-sr-only" aria-live="polite">
        {announcement}
      </p>

      {listMounted && (
        <div
          id={detailsId}
          className="playlist-export-details playlist-scroll"
          data-open={expanded}
          inert={!expanded}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget && e.propertyName === 'opacity' && !expanded) setListMounted(false);
          }}
          style={{ ...surface, gap: token.marginXS, padding: `${token.paddingSM}px ${token.padding}px` }}
        >
          <h3 style={{ ...medium, margin: 0, color: token.colorTextHeading, fontSize: token.fontSize, lineHeight: token.lineHeight }}>{all}</h3>
          {phase === 'exporting' ? <ProgressList files={files} /> : <FileList files={files} />}
        </div>
      )}

      <div ref={cardRef} className="playlist-export-card" style={{ ...surface, padding: token.padding }}>
        {/* Ready fades in, slightly blurred (see the CSS), as it takes over the card. */}
        <div key={phase} className="playlist-export-card-content" style={{ gap: token.marginSM }}>
          {phase === 'exporting' ? (
            <>
              <div className="playlist-export-header" style={{ gap: token.marginXS }}>
                <Progress type="circle" percent={percent} size={token.fontSizeXL} showInfo={false} aria-hidden />
                <span id={titleId} className="playlist-ellipsis" style={{ ...medium, flex: 1 }}>
                  {title}
                </span>
                <span style={{ ...medium, fontVariantNumeric: 'tabular-nums' }} aria-hidden>
                  {percent}%
                </span>
              </div>
              <Progress percent={percent} showInfo={false} size={{ height: 6 }} aria-label="Export progress" style={{ margin: 0 }} />
              <div className="playlist-export-actions" style={{ gap: token.marginXS }}>
                <span className="playlist-ellipsis" style={{ ...secondary, flex: 1 }}>
                  {meta}
                </span>
                <Button type="text" onClick={onCancel}>
                  Cancel
                </Button>
                {toggle}
              </div>
            </>
          ) : (
            <>
              <div className="playlist-export-summary" style={{ gap: token.marginXXS }}>
                <div className="playlist-export-header" style={{ gap: token.marginXS }}>
                  {ready.length ? (
                    <CheckCircleFilled aria-hidden style={{ color: token.colorSuccess, fontSize: token.fontSizeXL }} />
                  ) : (
                    <CloseCircleFilled aria-hidden style={{ color: token.colorError, fontSize: token.fontSizeXL }} />
                  )}
                  <span id={titleId} className="playlist-ellipsis" style={{ ...medium, flex: 1 }}>
                    {title}
                  </span>
                  <Tooltip title="Dismiss">
                    <Button type="text" size="small" icon={<CloseOutlined />} aria-label="Dismiss" onClick={onDismiss} />
                  </Tooltip>
                </div>
                {/* Lines up with the title, past the 20px icon and its gap. */}
                {(meta || filesHref) && (
                  <span className="playlist-export-meta" style={{ ...secondary, gap: token.marginXS, paddingInlineStart: token.fontSizeXL + token.marginXS }}>
                    <span className="playlist-ellipsis">{meta}</span>
                    {filesHref && (
                      <a
                        href={filesHref}
                        className="playlist-export-link"
                        onClick={(e) => {
                          if (!onOpenFiles || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                          e.preventDefault();
                          onOpenFiles();
                        }}
                      >
                        See it in Files
                      </a>
                    )}
                  </span>
                )}
              </div>
              <div className="playlist-export-actions" style={{ gap: token.marginXS }}>
                <Button type="primary" block icon={<DownloadOutlined />} disabled={!ready.length} onClick={download}>
                  Download all
                </Button>
                {toggle}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
