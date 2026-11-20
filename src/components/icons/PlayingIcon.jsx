// Figma's "Playing" mark in a video card's lead: three level bars, in place of the clip's number.
// 14px, so beside the 16px checkbox it fits the lead's 34px and doesn't push the thumbnail over.
export function PlayingIcon({ className }) {
  return (
    <svg className={className} width="14" height="14" viewBox="3 3 14 14" fill="currentColor" aria-hidden>
      <rect x="5" y="8" width="2" height="7" rx="1" />
      <rect x="9" y="5" width="2" height="10" rx="1" />
      <rect x="13" y="10" width="2" height="5" rx="1" />
    </svg>
  );
}
