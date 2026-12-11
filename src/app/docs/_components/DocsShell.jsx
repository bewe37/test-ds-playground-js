"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { theme as antdTheme } from "antd";
import { useMode } from "../../providers";
import { useComponentTokens } from "../../../components/useComponentTokens";
import { groups, guides } from "../../../docs/registry";
import { ExternalIcon } from "./ExternalLink";
import { STORYBOOK_URL } from "./storybook";
import { ThemeSwitch } from "./ThemeSwitch";
import { docsVars } from "./docsVars";

// The docs' frame: the sidebar (brand, filter, the components by group, Storybook and the theme), and the
// page beside it. Below 1024px the sidebar is a drawer behind a menu button: the page is inert while
// it's open, Escape or a link closes it, and focus goes back to the button.

const href = (slug) => (slug ? `/docs/${slug}` : "/docs");

export function DocsShell({ children }) {
  const { token } = antdTheme.useToken();
  const { mode } = useMode();
  const menu = useComponentTokens("Menu");
  const layout = useComponentTokens("Layout");
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  // Open on this path: moving to another page closes it, with no effect to sync.
  const [openOn, setOpenOn] = useState(null);
  const open = openOn === pathname;
  const filterRef = useRef(null);
  const menuButtonRef = useRef(null);
  const sidebarId = useId();
  const filterId = useId();

  // ⌘K / Ctrl+K: straight to the filter, from anywhere on the page (opening the drawer if it's hidden).
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpenOn(
          window.matchMedia("(max-width: 1023px)").matches ? pathname : null,
        );
        // At once, so the first keys typed land in it; a frame later when the drawer had to open first.
        filterRef.current?.focus();
        if (document.activeElement !== filterRef.current)
          requestAnimationFrame(() => filterRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pathname]);

  // Opened as a drawer: focus moves into it (onto the panel, not the filter, so a phone's keyboard
  // doesn't jump up over it).
  const sidebarRef = useRef(null);
  useEffect(() => {
    if (open) sidebarRef.current?.focus();
  }, [open]);

  const close = () => {
    setOpenOn(null);
    menuButtonRef.current?.focus();
  };

  const q = query.trim().toLowerCase();
  const matches = (name) => !q || name.toLowerCase().includes(q);
  const shown = groups
    .map((g) => ({ ...g, items: g.items.filter((item) => matches(item.name)) }))
    .filter((g) => g.items.length);
  const shownGuides = guides.filter((g) => matches(g.name));

  const navLink = (item) => {
    const to = href(item.slug);
    const current = pathname === to;
    return (
      <li key={item.slug || "intro"}>
        <Link
          href={to}
          className="docs-nav-link"
          aria-current={current ? "page" : undefined}
        >
          {item.name}
        </Link>
      </li>
    );
  };

  return (
    <div
      className="docs"
      data-mode={mode}
      style={docsVars(token, { menu, layout, mode })}
    >
      <a className="docs-skip" href="#docs-main">
        Skip to content
      </a>

      <header className="docs-topbar">
        <button
          ref={menuButtonRef}
          type="button"
          className="docs-icon-button"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls={sidebarId}
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <Brand />
      </header>

      {open && (
        <div className="docs-scrim" onClick={close} aria-hidden="true" />
      )}

      <aside
        ref={sidebarRef}
        tabIndex={-1}
        id={sidebarId}
        className="docs-sidebar"
        data-open={open || undefined}
        aria-label="Docs"
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) close();
        }}
      >
        <div className="docs-sidebar-head">
          <Brand />
        </div>

        <div className="docs-filter" role="search" aria-label="Components">
          <label htmlFor={filterId} className="docs-visually-hidden">
            Filter components
          </label>
          <svg
            className="docs-filter-icon"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={filterRef}
            id={filterId}
            type="search"
            className="docs-filter-input"
            placeholder="Filter components"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.stopPropagation();
                setQuery("");
              }
            }}
          />
          <kbd className="docs-kbd" aria-hidden="true">
            ⌘K
          </kbd>
        </div>

        <nav className="docs-nav" aria-label="Components">
          {shownGuides.length > 0 && (
            <NavGroup label="Getting started">
              {shownGuides.map(navLink)}
            </NavGroup>
          )}
          {shown.map((g) => (
            <NavGroup key={g.name} label={g.name}>
              {g.items.map(navLink)}
              {g.name === "Ant Design" && <AllInStorybook />}
            </NavGroup>
          ))}
          {!shown.length && !shownGuides.length && (
            <p className="docs-nav-empty" role="status">
              Nothing called “{query.trim()}”.
            </p>
          )}
        </nav>

        <div className="docs-sidebar-foot">
          <Link href="/" className="docs-foot-link">
            Open Code
          </Link>
          <ThemeSwitch />
        </div>
      </aside>

      <main
        id="docs-main"
        className="docs-main"
        tabIndex={-1}
        inert={open || undefined}
      >
        {children}
      </main>
    </div>
  );
}

function NavGroup({ label, children }) {
  const id = useId();
  return (
    <div className="docs-nav-group">
      <h2 id={id} className="docs-nav-label">
        {label}
      </h2>
      <ul aria-labelledby={id}>{children}</ul>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/docs" className="docs-brand">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 3 21.5 20h-19L12 3Z"
          stroke="var(--docs-brand)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M12 3v17" stroke="var(--docs-text)" strokeWidth="2" />
      </svg>
      <span>Prism</span>
      <span className="docs-version">Docs</span>
    </Link>
  );
}

// The rest of antd, themed but unchanged by Prism: every component's story, at the foot of the
// Ant Design group.
function AllInStorybook() {
  return (
    <li>
      <a
        className="docs-nav-link"
        href={`${STORYBOOK_URL}/?path=/docs/ant-design-general-button--docs`}
        target="_blank"
        rel="noreferrer"
      >
        All components in Storybook
        <ExternalIcon />
      </a>
    </li>
  );
}
