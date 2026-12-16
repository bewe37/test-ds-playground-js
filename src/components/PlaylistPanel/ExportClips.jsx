'use client';

import { useId, useState } from 'react';
import { CheckOutlined, DownloadOutlined } from '@ant-design/icons';
import { Button, Segmented, Select, theme as antdTheme } from 'antd';
import { Dropdown } from '../Dropdown';
import { Chevron } from '../icons/Chevron';
import { countLabel } from './labels';

// Prism "Playlist / Selection bar", State=Export All Angles and Export Select Angles (Figma
// 26313:76297, 26295:2276): export the checked clips with every recorded angle, or pick each clip's
// angles from a list of "Playlist / Clips Item" rows (no checkbox). Then resolution and bitrate.

export const defaultExportResolutions = [
  { value: '720p', label: '720p' },
  { value: '1080p', label: '1080p' },
  { value: '4k', label: '4K', disabled: true },
];

export const defaultExportBitrates = [
  { value: 'auto', label: 'Auto · 12 Mbps' },
  { value: '8', label: '8 Mbps' },
  { value: '16', label: '16 Mbps' },
  { value: '24', label: '24 Mbps' },
];

const angleModes = [
  { value: 'all', label: 'All angles' },
  { value: 'clip', label: 'Per Clip' },
];

// A clip's recorded angles. One without any listed exports as a single file.
function anglesOf(clip) {
  return clip.angles ?? [];
}

function AngleRow({ clip, index, picked, onChange }) {
  const { token } = antdTheme.useToken();
  const [open, setOpen] = useState(false);
  const angles = anglesOf(clip);
  const toggle = (angle) => onChange(picked.includes(angle) ? picked.filter((a) => a !== angle) : angles.filter((a) => a === angle || picked.includes(a)));

  return (
    // --i staggers the rows in as the list opens.
    <li className="playlist-export-clip" style={{ '--i': index, gap: token.marginSM, paddingInline: token.paddingXS, borderRadius: token.borderRadius }}>
      <span className="playlist-export-thumbnail" style={{ borderRadius: token.borderRadiusSM, background: token.colorFillTertiary }}>
        {clip.thumbnail && <img src={clip.thumbnail} alt="" loading="lazy" decoding="async" />}
      </span>
      <span className="playlist-export-text">
        <span className="playlist-ellipsis" style={{ fontWeight: token.fontWeightNormal }}>
          {clip.title}
        </span>
        <span className="playlist-ellipsis" style={{ color: token.colorTextSecondary, fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM }}>
          {[clip.time, clip.period].filter(Boolean).join(' · ')}
        </span>
      </span>
      {angles.length > 0 && (
        <Dropdown
          label={`Angles for ${clip.title}`}
          placement="bottomRight"
          open={open}
          // Picking an angle keeps the menu open, so several can be changed in one go.
          onOpenChange={(next, info) => {
            if (next || info.source === 'trigger') setOpen(next);
          }}
          menu={{
            items: angles.map((angle) => ({
              key: angle,
              label: angle,
              // A clip exports at least one angle.
              disabled: picked.length === 1 && picked.includes(angle),
              // The tick keeps its place when it's off, so the menu (anchored on its right edge)
              // doesn't narrow and pull its left edge in.
              extra: picked.includes(angle) ? <CheckOutlined aria-label="Included" /> : <CheckOutlined aria-hidden style={{ visibility: 'hidden' }} />,
            })),
            onClick: ({ key }) => toggle(key),
          }}
        >
          <Button
            type="text"
            size="small"
            iconPlacement="end"
            icon={<Chevron />}
            aria-label={`Angles for ${clip.title}: ${picked.join(', ')}`}
            style={{ flexShrink: 0 }}
          >
            {/* As wide as its longest label, so "2 Angles" becoming "1 Angle" doesn't move the chevron. */}
            <span className="playlist-sizer">
              <span>{countLabel(picked.length, 'Angle')}</span>
              <span aria-hidden>{countLabel(angles.length, 'Angle')}</span>
            </span>
          </Button>
        </Dropdown>
      )}
    </li>
  );
}

/**
 * @param {object} props
 * @param {import('./PlaylistPanel').Clip[]} props.clips
 * @param {{ value: string, label: string, disabled?: boolean }[]} props.resolutions Starts on the highest enabled one.
 * @param {{ value: string, label: string }[]} props.bitrates Starts on the first.
 * @param {(details: { angles: Record<string, string[]>, resolution: string, bitrate: string, files: number }) => void} props.onExport
 */
export function ExportClips({ clips, resolutions, bitrates, onExport }) {
  const { token } = antdTheme.useToken();
  const id = useId();
  const [mode, setMode] = useState('all');
  const [picked, setPicked] = useState({});
  const [resolution, setResolution] = useState(resolutions.findLast((o) => !o.disabled)?.value);
  const [bitrate, setBitrate] = useState(bitrates[0]?.value);

  // Per clip starts from every recorded angle.
  const pickedFor = (clip) => (mode === 'all' ? anglesOf(clip) : (picked[clip.id] ?? anglesOf(clip)));
  const files = clips.reduce((total, clip) => total + Math.max(pickedFor(clip).length, 1), 0);

  const label = { color: token.colorTextSecondary, fontWeight: token.fontWeightNormal };

  return (
    <>
      {/* Figma's 10px between rows (off the spacing scale) is on the rows; see .playlist-export-reveal. */}
      <div className="playlist-popover-fields" style={{ columnGap: token.marginSM }}>
        <span id={`${id}-angles`} style={label}>
          Angles
        </span>
        <Segmented block aria-labelledby={`${id}-angles`} options={angleModes} value={mode} onChange={setMode} />

        {/* Always there, closed to no height under All angles, so Per Clip can open it (see the CSS). */}
        <div className="playlist-export-reveal" data-open={mode === 'clip'} inert={mode !== 'clip'}>
          <div>
            <ul
              className="playlist-export-clips playlist-scroll"
              aria-label="Angles per clip"
              // Figma's 2px between rows, as in the playlist.
              style={{ gap: 2, padding: token.paddingXXS, borderRadius: token.borderRadiusLG, background: token.colorFillQuaternary }}
            >
              {clips.map((clip, index) => (
                <AngleRow
                  key={clip.id}
                  clip={clip}
                  index={index}
                  picked={pickedFor(clip)}
                  onChange={(angles) => setPicked((all) => ({ ...all, [clip.id]: angles }))}
                />
              ))}
            </ul>
          </div>
        </div>

        <span id={`${id}-resolution`} style={label}>
          Resolution
        </span>
        <Segmented block aria-labelledby={`${id}-resolution`} options={resolutions} value={resolution} onChange={setResolution} />

        <label htmlFor={`${id}-bitrate`} style={label}>
          Bitrate
        </label>
        <Select id={`${id}-bitrate`} options={bitrates} value={bitrate} onChange={setBitrate} />
      </div>
      <div className="playlist-popover-footer" style={{ marginBlockStart: token.marginXXS }}>
        <Button
          type="primary"
          icon={<DownloadOutlined aria-hidden />}
          onClick={() => onExport({ angles: Object.fromEntries(clips.map((clip) => [clip.id, pickedFor(clip)])), resolution, bitrate, files })}
        >
          Export {countLabel(files, 'file')}
        </Button>
      </div>
    </>
  );
}
