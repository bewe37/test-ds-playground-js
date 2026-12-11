"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ConfigProvider, theme as antdTheme } from "antd";
import { AppState, useMode } from "../../providers";
import { floatingConfigs, locale, themes, typography } from "../../../theme";
import { CopyButton } from "./CopyButton";
import { ExternalIcon } from "./ExternalLink";

// One example: the component running, and the code that made it (read from the example's own file on the
// server, so what's shown is what runs). Tabs between the two, operable as tabs are (arrow keys, Home,
// End). The stage can show the other mode without changing the page's, and reset the example.

const TABS = ["preview", "code"];

// The stage's theme stands alone (inherit: false), so the page's mode never leaks component overrides into
// an example shown in the other one.
const STAGE_THEMES = {
  light: { ...themes.light, inherit: false },
  dark: { ...themes.dark, inherit: false },
};

/**
 * @param {object} props
 * @param {string} props.label What the example shows, for the tabs' name.
 * @param {string} props.file Its file, under src/docs/examples/.
 * @param {string} props.code Its source, for Copy.
 * @param {import('react').ReactNode} props.codeView Its source, highlighted (rendered on the server).
 * @param {{ src: string, width: number, height: number, title: string }} [props.frame] A page-level example,
 *   shown in an iframe of its own (src + '/' + mode) at width × height, scaled down to fit the stage.
 * @param {import('react').ReactNode} [props.children] The example, running (when it isn't framed).
 */
export function Preview({ label, file, code, codeView, frame, children }) {
  const { mode: pageMode } = useMode();
  // null follows the page's mode; set, it's this example's own.
  const [ownMode, setOwnMode] = useState(null);
  const mode = ownMode ?? pageMode;
  const other = mode === "dark" ? "light" : "dark";
  const [tab, setTab] = useState("preview");
  const [run, setRun] = useState(0);
  const id = useId();
  const tabRefs = useRef({});

  const onTabKey = (e) => {
    const at = TABS.indexOf(tab);
    const to = {
      ArrowRight: TABS[(at + 1) % 2],
      ArrowLeft: TABS[(at + 1) % 2],
      Home: TABS[0],
      End: TABS[1],
    }[e.key];
    if (!to) return;
    e.preventDefault();
    setTab(to);
    tabRefs.current[to]?.focus();
  };

  const stageTheme = themes[mode];
  // An example that reads the app's mode (a Sidebar's Theme row) gets the stage's, and setting it
  // switches this stage only, never the page.
  const setStageMode = (m) => setOwnMode(m === pageMode ? null : m);

  return (
    <div className="docs-preview">
      <div className="docs-preview-bar">
        <div
          role="tablist"
          aria-label={`${label}: preview or code`}
          className="docs-tabs"
          onKeyDown={onTabKey}
        >
          {TABS.map((name) => (
            <button
              key={name}
              ref={(el) => {
                tabRefs.current[name] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-${name}-tab`}
              aria-selected={tab === name}
              aria-controls={`${id}-${name}`}
              tabIndex={tab === name ? 0 : -1}
              className="docs-tab"
              onClick={() => setTab(name)}
            >
              {name === "preview" ? "Preview" : "Code"}
            </button>
          ))}
        </div>
        <div className="docs-preview-tools">
          {tab === "preview" ? (
            <>
              <button
                type="button"
                className="docs-icon-button"
                aria-label={`Show in ${other} mode`}
                title={`Show in ${other} mode`}
                onClick={() => setOwnMode(other === pageMode ? null : other)}
              >
                {other === "light" ? <SunIcon /> : <MoonIcon />}
              </button>
              {frame && (
                <a
                  className="docs-icon-button"
                  href={`${frame.src}/${mode}`}
                  target="_blank"
                  rel="noreferrer"
                  title="Open full size"
                >
                  <span className="docs-visually-hidden">
                    Open {label} full size
                  </span>
                  <ExternalIcon />
                </a>
              )}
              <button
                type="button"
                className="docs-icon-button"
                aria-label="Reset example"
                title="Reset example"
                onClick={() => setRun((n) => n + 1)}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>
            </>
          ) : (
            <>
              <span className="docs-file">{file}</span>
              <CopyButton text={code} label="Copy code" />
            </>
          )}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`${id}-preview`}
        aria-labelledby={`${id}-preview-tab`}
        hidden={tab !== "preview"}
        className="docs-stage"
        data-frame={frame ? "" : undefined}
        style={{ background: stageTheme.components.Layout.bodyBg }}
      >
        {frame ? (
          <Frame key={run} {...frame} src={`${frame.src}/${mode}`} />
        ) : (
          /* The app's state (collapsed sidebar, notifications, dataset) per example, so one example's
            clicks don't leak into another's, and Reset starts it over. Keyed on the mode too: antd
            leaves the last theme's component-scoped CSS variables in place when the new theme doesn't
            set them (dark's Button colorPrimary outlives a switch to light), and a remount gets a
            fresh variable scope. */
          <AppState key={`${run}-${mode}`} mode={mode} setMode={setStageMode}>
            <ConfigProvider
              theme={STAGE_THEMES[mode]}
              typography={typography}
              locale={locale}
              {...floatingConfigs[mode]}
            >
              <StageText>{children}</StageText>
            </ConfigProvider>
          </AppState>
        )}
      </div>
      {/* Focusable, so the code can be scrolled sideways from the keyboard. */}
      <div
        role="tabpanel"
        id={`${id}-code`}
        aria-labelledby={`${id}-code-tab`}
        hidden={tab !== "code"}
        className="docs-preview-code"
        tabIndex={0}
      >
        {codeView}
      </div>
    </div>
  );
}

// A framed example at its own width, scaled to the stage's (never up), so a desktop layout shows as a
// desktop layout. Hidden until measured, so it doesn't paint at full size first.
function Frame({ src, width, height, title }) {
  const box = useRef(null);
  const [scale, setScale] = useState(null);
  useLayoutEffect(() => {
    const stage = box.current?.parentElement;
    if (!stage) return undefined;
    const measure = () => {
      const style = getComputedStyle(stage);
      const room =
        stage.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      setScale(Math.min(1, room / width));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [width]);
  const shown = scale ?? 0;
  return (
    <div
      ref={box}
      className="docs-frame"
      style={{
        width: width * shown,
        height: height * shown,
        visibility: scale ? undefined : "hidden",
      }}
    >
      <iframe
        src={src}
        title={title}
        width={width}
        height={height}
        loading="lazy"
        style={{ transform: `scale(${shown})` }}
      />
    </div>
  );
}

// The stage's text in its own theme's colour and type, so an example's loose text reads as it would in
// the app in that mode, not in the page's.
function StageText({ children }) {
  const { token } = antdTheme.useToken();
  return (
    <div
      className="docs-stage-inner"
      style={{
        color: token.colorText,
        fontFamily: token.fontFamily,
        fontSize: token.fontSize,
        lineHeight: token.lineHeight,
        letterSpacing: "-0.01em",
      }}
    >
      {children}
    </div>
  );
}

function SunIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
    </svg>
  );
}
