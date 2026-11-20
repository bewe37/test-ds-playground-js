// Times as the player and the playlist show them.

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
