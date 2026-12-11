/**
 * A colour at a fraction of its own opacity: `rgba(0, 0, 0, 0.02)` at 0.6 is `rgba(0, 0, 0, 0.012)`. For
 * tints a step quieter than a global fill token, kept a plain rgba (as the tokens are) rather than a
 * color-mix, so it reads the same in a token table, a story's controls or a Figma variable. A colour it
 * can't read (a hex, a name) comes back as it is.
 * @param {string} color
 * @param {number} factor
 */
export function fade(color, factor) {
  const match = /^rgba?\(([^)]+)\)$/.exec(color.trim());
  if (!match) return color;
  const [r, g, b, a = '1'] = match[1].split(',').map((part) => part.trim());
  const alpha = Math.round(parseFloat(a) * factor * 1000) / 1000;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
