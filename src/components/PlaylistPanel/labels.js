// "1 clip", "3 clips".
export function countLabel(count, noun) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

// Times: shared with the player.
export { formatTime, toSeconds } from '../time';

// People: shared with the video card and the player.
export { avatarColor, initials } from '../people';
