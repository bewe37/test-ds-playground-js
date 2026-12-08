'use client';

import Icon from '@ant-design/icons';

// The chevron every custom component uses (dropdown triggers, the previous/next and submenu arrows):
// an open V with round ends, drawn to sit with antd's outlined icons beside it: their proportions (it
// spans about 70% by 40% of its box, as antd's chevrons do) and their outline weight (it scales with
// the icon, about 7% of its size, as antd's 72-on-1024 does), so it reads as one set with the user,
// swap and log-out icons next to it. Wrapped in antd's Icon, so it sizes, colours and spaces like them.

// antd's Icon passes its sizing, colour and rotation down as props: take them, but keep the V
// unfilled.
function ChevronSvg(props) {
  return (
    <svg viewBox="0 0 16 16" width="1em" height="1em" {...props} fill="none" aria-hidden>
      <path d="M2.5 5 8 11l5.5-6" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const turn = { down: 0, up: 180, left: 90, right: -90 };

/**
 * @param {object} props
 * @param {'down' | 'up' | 'left' | 'right'} [props.direction] Down by default.
 * @param {string} [props.className]
 * @param {import('react').CSSProperties} [props.style]
 */
export function Chevron({ direction = 'down', ...props }) {
  return <Icon component={ChevronSvg} rotate={turn[direction]} aria-hidden {...props} />;
}

// A dropdown submenu's arrow ("Switch dataset ›"), for a Dropdown's menu.expandIcon: antd's Dropdown
// otherwise draws its own chevron there. Same classes as antd's, so it sits and colours as before. At
// the menu's icon size (12px), centred on the row like the icons on the left. antd puts its box 8px
// from the item's edge, on the content edge (items are padded 8px; theme.js); the V's point sits
// 3.75px inside the box, so 3.75px on puts the point on the content edge, where the labels, the Theme
// switch's selected half and the dataset check marks end.
export const submenuArrow = (
  <span className="ant-dropdown-menu-submenu-arrow">
    <Chevron direction="right" className="ant-dropdown-menu-submenu-arrow-icon" style={{ fontSize: 12, translate: '3.75px -0.5px' }} />
  </span>
);
