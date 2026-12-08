// A small drawing of the field a Location coding section draws on, for the Basics step: each sport's
// markings, to scale, in muted colours with quiet lines, so it reads as a picture of the choice and not
// as something to press. A hairline outline keeps its edge from bleeding into the page.

import { fieldLayouts as layouts } from './fieldLayouts';

/**
 * @param {{ layout: keyof typeof layouts, width?: number }} props
 * width: how wide it's drawn, in pixels; the height follows the field's own proportions.
 */
export function FieldPreview({ layout, width = 390 }) {
  const field = layouts[layout];
  if (!field) return null;
  const label = layout.charAt(0).toUpperCase() + layout.slice(1);
  return (
    <svg
      className="wizard-pitch"
      role="img"
      aria-label={`${label} field`}
      width={width}
      height={Math.round((width * field.height) / field.width)}
      viewBox={`0 0 ${field.width} ${field.height}`}
      preserveAspectRatio="none"
      style={{ background: field.surface }}
    >
      {/* Strokes stay 1px at any size (wizard.css). */}
      {field.draw()}
    </svg>
  );
}
