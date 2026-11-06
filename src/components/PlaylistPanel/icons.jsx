// Icons antd doesn't have, drawn in currentColor at 1em so they size and colour like @ant-design/icons.

// Autoplay (src/assets/icons/autoplay-on.svg, autoplay-off.svg): the play triangle fills when it's on.
export function AutoplayIcon({ on }) {
  return (
    <span role="img" aria-hidden className="anticon">
      <svg width="1em" height="1em" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13.25 8A5.25 5.25 0 1 1 11.7 4.3" strokeWidth="1.15" />
        <path d="M12.25 1.75v2.75H9.5" strokeWidth="1.15" />
        <path d="M6.75 6v4l3.25-2z" fill={on ? 'currentColor' : 'none'} strokeWidth="1" />
      </svg>
    </span>
  );
}

// Figma's "Playing" mark in the clip row's lead: three level bars, in place of the clip's number.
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
