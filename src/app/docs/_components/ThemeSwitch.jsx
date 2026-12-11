"use client";

import { useMode } from "../../providers";

// Light or dark for the docs and the app alike (it's the app's own mode). Two buttons, each saying
// which it is and whether it's on, rather than one that flips: what a press will do is never a guess.
// No animation: it's pressed often, and the whole page changing is the feedback.
export function ThemeSwitch() {
  const { mode, setMode } = useMode();
  return (
    <div className="docs-theme" role="group" aria-label="Theme">
      <button
        type="button"
        className="docs-theme-option"
        aria-pressed={mode === "light"}
        aria-label="Light"
        onClick={() => setMode("light")}
      >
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
      </button>
      <button
        type="button"
        className="docs-theme-option"
        aria-pressed={mode === "dark"}
        aria-label="Dark"
        onClick={() => setMode("dark")}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
        </svg>
      </button>
    </div>
  );
}
