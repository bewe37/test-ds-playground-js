"use client";

import { useLayoutEffect, useState } from "react";
import { ConfigProvider, theme as antdTheme } from "antd";
import { AppState, useMode } from "../../../../providers";
import {
  floatingConfigs,
  locale,
  themes,
  typography,
} from "../../../../../theme";
import { StayHere, stayOnPage } from "../../../../docs/_components/StayHere";

const STAGE_THEMES = {
  light: { ...themes.light, inherit: false },
  dark: { ...themes.dark, inherit: false },
};

/**
 * The frame's app: its own state and theme from the first render (so the server draws it in the right
 * mode), with the root's mode kept in step so the document behind it (background, colour scheme) matches.
 * @param {{ mode: 'light' | 'dark', children: import('react').ReactNode }} props
 */
export function FrameStage({ mode: initial, children }) {
  const { setMode: setRootMode } = useMode();
  const [mode, setMode] = useState(initial);
  useLayoutEffect(() => setRootMode(mode), [mode, setRootMode]);
  return (
    <AppState mode={mode} setMode={setMode}>
      {/* Keyed on the mode: a fresh CSS-variable scope, so no component variable of the last theme
          outlives the switch (see Preview.jsx). */}
      <ConfigProvider
        key={mode}
        theme={STAGE_THEMES[mode]}
        typography={typography}
        locale={locale}
        {...floatingConfigs[mode]}
      >
        <StayHere>
          <Canvas mode={mode}>{children}</Canvas>
        </StayHere>
      </ConfigProvider>
    </AppState>
  );
}

function Canvas({ mode, children }) {
  const { token } = antdTheme.useToken();
  return (
    <div
      onClickCapture={stayOnPage}
      style={{
        height: "100dvh",
        background: themes[mode].components.Layout.bodyBg,
        color: token.colorText,
        fontFamily: token.fontFamily,
        fontSize: token.fontSize,
        lineHeight: token.lineHeight,
        letterSpacing: typography.style.letterSpacing,
      }}
    >
      {children}
    </div>
  );
}
