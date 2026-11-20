// People as the player and the playlist show them: initials, and an avatar colour when there's no photo.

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
