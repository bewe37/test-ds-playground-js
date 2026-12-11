"use client";

import { useEffect, useState } from "react";

// Copies text, then says so: the icon turns into a check for a moment (a cross-fade, so it reads as one
// icon changing), and "Copied" is announced to screen readers.
export function CopyButton({ text, label = "Copy", children }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard refused (an insecure origin, or permission): nothing to confirm.
    }
  };

  return (
    <>
      <button
        type="button"
        className={children ? "docs-button" : "docs-icon-button"}
        aria-label={children ? undefined : label}
        title={children ? undefined : label}
        onClick={copy}
      >
        <span
          className="docs-swap"
          data-swapped={copied || undefined}
          aria-hidden="true"
        >
          <svg
            className="docs-swap-a"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="9" y="9" width="12" height="12" rx="2" />
            <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
          </svg>
          <svg
            className="docs-swap-b"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 5 5L20 7" />
          </svg>
        </span>
        {children}
      </button>
      <span className="docs-visually-hidden" role="status">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}
