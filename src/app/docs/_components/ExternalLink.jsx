// A link that opens in a new tab, and says so: an arrow for the eye, words for a screen reader.
export function ExternalLink({ href, className, children }) {
  return (
    <a href={href} className={className} target="_blank" rel="noreferrer">
      {children}
      <ExternalIcon />
    </a>
  );
}

export function ExternalIcon() {
  return (
    <>
      <svg
        className="docs-external"
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7 17 17 7M8 7h9v9" />
      </svg>
      <span className="docs-visually-hidden"> (opens in a new tab)</span>
    </>
  );
}
