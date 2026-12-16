"use client";

import { Dropdown } from "../../../components/Dropdown";
import { CopyButton } from "./CopyButton";

// The page's own actions, as one split button: Copy page (its Markdown), and beside it a menu that opens
// the page in an assistant, with a prompt that points it at this page.

const prompt = (url) =>
  `I’m looking at this Prism documentation: ${url}.\nHelp me understand how to use it. Be ready to explain concepts, give examples, or help debug based on it.`;

const ASSISTANTS = {
  chatgpt: {
    name: "ChatGPT",
    url: (q) =>
      `https://chatgpt.com/?${new URLSearchParams({ hints: "search", q })}`,
  },
  claude: {
    name: "Claude",
    url: (q) => `https://claude.ai/new?${new URLSearchParams({ q })}`,
  },
};

const items = Object.entries(ASSISTANTS).map(([key, a]) => ({
  key,
  icon: <span className="docs-menu-logo" data-logo={key} aria-hidden="true" />,
  label: `Open in ${a.name}`,
}));

export function PageActions({ markdown }) {
  // The page's address at the moment it's asked for, without a section's #.
  const open = ({ key }) => {
    const url = window.location.href.split("#")[0];
    window.open(
      ASSISTANTS[key].url(prompt(url)),
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div className="docs-split">
      <CopyButton text={markdown} label="Copy page as Markdown">
        Copy page
      </CopyButton>
      <Dropdown
        placement="bottomRight"
        label="Open this page in an assistant"
        menu={{ items, onClick: open }}
      >
        <button
          type="button"
          className="docs-button docs-split-more"
          aria-label="Open this page in an assistant"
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
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </Dropdown>
    </div>
  );
}
