'use client';

// What a row opens to (a tag type's form, a stream tag's or field's editor, the Sessions list and Sharing
// switches): kept on the page, and grown to its height and faded in as it opens rather than dropped in.
// Closed, it's inert, so its fields are out of the tab order and hidden from assistive tech.

/**
 * @param {{ open: boolean, id?: string, children: import('react').ReactNode }} props
 */
export function Reveal({ open, id, children }) {
  return (
    <div id={id} className="wizard-reveal" data-open={open || undefined} inert={!open || undefined}>
      <div className="wizard-reveal-inner">{children}</div>
    </div>
  );
}
