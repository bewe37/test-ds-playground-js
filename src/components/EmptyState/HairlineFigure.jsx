'use client';

import { useEffect, useRef } from 'react';
import { theme as antdTheme } from 'antd';

// A Hairline figure (@lucasmarkes/hairline, made with the hairline-create skill): an isometric line
// drawing that answers the pointer. The engine (public/hairline/kernel.js) and each figure
// (public/hairline/<name>.js) are the skill's files, unchanged: the kernel is a classic script that
// defines HL, and a figure is a module that ends by calling hairline({ name, mount, ... }). So the
// kernel loads once, then the figure, which hands itself to the registry below; then it's mounted
// here, on the app's colours rather than the package's own.

/** @type {Map<string, Promise<any>>} */
const loading = new Map();
/** @type {Map<string, (figure: any) => void>} */
const waiting = new Map();

function loadScript(src, module) {
  if (loading.has(src)) return loading.get(src);
  const promise = new Promise((resolve, reject) => {
    const el = document.createElement('script');
    if (module) el.type = 'module';
    el.src = src;
    el.onload = resolve;
    el.onerror = () => reject(new Error(`Couldn’t load ${src}`));
    document.head.appendChild(el);
  });
  loading.set(src, promise);
  return promise;
}

/** The figure called `name`, once the kernel and its file have loaded. */
function loadFigure(name) {
  const key = `figure:${name}`;
  if (loading.has(key)) return loading.get(key);
  const promise = loadScript('/hairline/kernel.js', false).then(
    () =>
      new Promise((resolve, reject) => {
        // Every figure file calls hairline(figure) when it runs; it's matched to its name here.
        window.hairline ??= (figure) => waiting.get(figure.name)?.(figure);
        waiting.set(name, resolve);
        loadScript(`/hairline/${name}.js`, true).catch(reject);
      }),
  );
  loading.set(key, promise);
  return promise;
}

/**
 * @param {{ name: string, width?: number, value?: number, plate?: string }} props
 *   `name`: the figure's file in public/hairline. `value`: its slider's number (its own default if left
 *   out). `plate`: the colour behind it, which its solids are filled with (the container's, by default).
 */
export function HairlineFigure({ name, width = 200, value, plate }) {
  const { token } = antdTheme.useToken();
  const stageRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    let handle = null;
    let cancelled = false;
    loadFigure(name)
      .then((figure) => {
        if (cancelled || !stage) return;
        const { HL } = window;
        HL.inject(document);
        const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
        // The read-out names what's under the pointer; the page around an empty state says it in words.
        const read = { textContent: '' };
        handle = figure.mount({ stage, svg, read }, value ?? figure.range[1]);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      handle?.destroy();
      stage?.replaceChildren();
    };
  }, [name, value]);

  return (
    <div
      ref={stageRef}
      data-hairline={name}
      aria-hidden="true"
      style={{
        width,
        maxWidth: '100%',
        // The app's palette, for both colour modes: plates filled with what's behind them, the one bright
        // stroke at the secondary text colour (quiet, for an empty state), the rest the border greys.
        '--hairline-plate': plate ?? token.colorBgContainer,
        '--hairline-hi': token.colorTextSecondary,
        '--hairline-edge': token.colorTextQuaternary,
        '--hairline-mid': token.colorBorder,
        '--hairline-lo': token.colorBorderSecondary,
      }}
    />
  );
}
