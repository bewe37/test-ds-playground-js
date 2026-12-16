"use client";

import { useId, useRef, useSyncExternalStore } from "react";
import { CopyButton } from "./CopyButton";

// Code in a few forms, as tabs: CommandTabs for one command in each package manager, CodeTabs for one
// file per framework. The bar holds an icon or the tabs (the chosen one a pill), the file's name and a
// copy button; the code sits under a divider. The choice is remembered (localStorage) and shared by
// every block of the same kind on the page: pick pnpm once and every command shows pnpm.

const EVENT = "prism-docs-tabs";

function subscribe(onChange) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function remember(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage refused (private mode, a sandbox): the choice lasts until the page closes.
  }
  window.dispatchEvent(new Event(EVENT));
}

/**
 * @param {object} props
 * @param {string} props.label What the block is, naming its tabs and panel.
 * @param {string} props.storageKey Where the choice is kept; blocks sharing a key switch together.
 * @param {{ key: string, label: string, copy: string, file?: string, panel: import('react').ReactNode }[]} props.tabs
 * @param {string} props.panelClassName
 * @param {import('react').ReactNode} [props.icon]
 */
function TabbedBlock({ label, storageKey, tabs, panelClassName, icon }) {
  const keys = tabs.map((t) => t.key);
  const stored = useSyncExternalStore(
    subscribe,
    () => read(storageKey),
    () => null,
  );
  const current = tabs.find((t) => t.key === stored) ?? tabs[0];
  const id = useId();
  const tabRefs = useRef({});

  const pick = (key) => {
    remember(storageKey, key);
    tabRefs.current[key]?.focus();
  };

  const onKey = (e) => {
    const at = keys.indexOf(current.key);
    const to = {
      ArrowRight: keys[(at + 1) % keys.length],
      ArrowLeft: keys[(at - 1 + keys.length) % keys.length],
      Home: keys[0],
      End: keys.at(-1),
    }[e.key];
    if (!to) return;
    e.preventDefault();
    pick(to);
  };

  return (
    <div className="docs-preview docs-command">
      <div className="docs-preview-bar docs-command-bar">
        {icon}
        <div
          role="tablist"
          aria-label={label}
          className="docs-command-tabs"
          onKeyDown={onKey}
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              ref={(el) => {
                tabRefs.current[tab.key] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-${tab.key}`}
              aria-selected={tab.key === current.key}
              aria-controls={`${id}-panel`}
              tabIndex={tab.key === current.key ? 0 : -1}
              className="docs-command-tab"
              onClick={() => pick(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {current.file && <span className="docs-file">{current.file}</span>}
        <CopyButton
          text={current.copy.trimEnd()}
          label={`Copy ${current.file ?? `the ${current.label} command`}`}
        />
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${current.key}`}
        className={panelClassName}
        tabIndex={0}
      >
        {current.panel}
      </div>
    </div>
  );
}

const terminalIcon = (
  <svg
    className="docs-command-icon"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="m7 9 3 3-3 3M13 15h4" />
  </svg>
);

/**
 * One command per package manager, e.g. `{ pnpm: "pnpm dlx …", npm: "npx …" }`, in tab order.
 * @param {{ label: string, commands: Record<string, string> }} props
 */
export function CommandTabs({ label, commands }) {
  return (
    <TabbedBlock
      label={`${label}: package manager`}
      storageKey="prism-docs-package-manager"
      icon={terminalIcon}
      panelClassName="docs-command-code"
      tabs={Object.entries(commands).map(([manager, command]) => ({
        key: manager,
        label: manager,
        copy: command,
        panel: <code>{command}</code>,
      }))}
    />
  );
}

/**
 * One file per framework, highlighted on the server (`view`, a CodeView) and copied as `code`.
 * @param {{ label: string, tabs: { key: string, label: string, file: string, code: string, view: import('react').ReactNode }[] }} props
 */
export function CodeTabs({ label, tabs }) {
  return (
    <TabbedBlock
      label={`${label}: framework`}
      storageKey="prism-docs-framework"
      panelClassName="docs-preview-code"
      tabs={tabs.map((t) => ({ ...t, copy: t.code, panel: t.view }))}
    />
  );
}
