"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ConfigProvider, theme as antdTheme } from "antd";
import { AppState, useMode } from "../../providers";
import { floatingConfigs, locale, themes, typography } from "../../../theme";
import { CopyButton } from "./CopyButton";
import { ExternalIcon } from "./ExternalLink";
import { StayHere, stayOnPage } from "./StayHere";

// One example: the component running, and the code that made it (read from the example's own file on the
// server, so what's shown is what runs). Tabs between the two, operable as tabs are (arrow keys, Home,
// End). The stage is in the page's mode: the theme switch in the docs' sidebar changes every example at
// once, so there's no switch per example. Reset starts the example over. Nothing in an example leaves
// the page: its links and its router go nowhere (see StayHere).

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
  const { mode, setMode } = useMode();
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
          /* An example that sets the mode (a Sidebar's Theme row) sets the page's, as the switch does. */
          <AppState key={`${run}-${mode}`} mode={mode} setMode={setMode}>
            <ConfigProvider
              theme={STAGE_THEMES[mode]}
              typography={typography}
              locale={locale}
              {...floatingConfigs[mode]}
            >
              <StayHere>
                <StageText>{children}</StageText>
              </StayHere>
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
      onClickCapture={stayOnPage}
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
