// "1 clip", "3 clips".
export function countLabel(count, noun) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

// "39:47" or "1:02:05" in seconds.
export function toSeconds(time) {
  return time.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

// Seconds as "39:47", or "1:02:05" past the hour.
export function formatTime(total) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(Math.floor(total % 60)).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

// "Jordan Mason" → "JM"; one name gives one letter.
export function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

// People without a photo get their initials on one of these preset colours, picked by name so it
// stays put. `token` is antd's (its blue6, green6 and so on).
const avatarColors = ['orange', 'green', 'magenta', 'blue', 'purple', 'cyan'];

export function avatarColor(token, name) {
  const sum = [...name].reduce((total, ch) => total + ch.charCodeAt(0), 0);
  return token[`${avatarColors[sum % avatarColors.length]}6`];
}
