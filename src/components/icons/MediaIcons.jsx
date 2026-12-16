// Pause and a frame back and on, solid: antd's PauseOutlined and Step*Outlined are hairlines (about 1px at
// 16), too light beside CaretRightFilled's solid Play and the 500-weight text around them, and hard to read
// on a phone. Drawn on a 24 grid with rounded ends, 1em square and in currentColor, as antd's icons are;
// the anticon class lets antd's Button space them as its own.

const Icon = ({ className, children }) => (
  <span role="img" aria-hidden className={className ? `anticon ${className}` : 'anticon'}>
    <svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" focusable="false">
      {children}
    </svg>
  </span>
);

/** Two solid bars. */
export function PauseIcon({ className }) {
  return (
    <Icon className={className}>
      <rect x="5.5" y="4" width="4.5" height="16" rx="1.5" />
      <rect x="14" y="4" width="4.5" height="16" rx="1.5" />
    </Icon>
  );
}

/** A frame back: a bar, then a solid triangle pointing to it. */
export function StepBackIcon({ className }) {
  return (
    <Icon className={className}>
      <rect x="4" y="5" width="3.5" height="14" rx="1.25" />
      <path d="M19.5 6.6v10.8a1.5 1.5 0 0 1-2.3 1.27L9.6 13.27a1.5 1.5 0 0 1 0-2.54l7.6-5.4a1.5 1.5 0 0 1 2.3 1.27Z" />
    </Icon>
  );
}

/** A frame on: a solid triangle pointing to a bar. */
export function StepForwardIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M4.5 6.6v10.8a1.5 1.5 0 0 0 2.3 1.27l7.6-5.4a1.5 1.5 0 0 0 0-2.54l-7.6-5.4A1.5 1.5 0 0 0 4.5 6.6Z" />
      <rect x="16.5" y="5" width="3.5" height="14" rx="1.25" />
    </Icon>
  );
}
