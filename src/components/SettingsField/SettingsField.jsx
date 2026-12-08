'use client';

import { Children, cloneElement, isValidElement, useId } from 'react';
import { InfoCircleOutlined } from '@ant-design/icons';
import { theme as antdTheme } from 'antd';
import { Tip } from '../Tip';
import './SettingsField.css';

// Prism "Settings / Field": one setting in a form, the way every settings page and flow lays them out.
// Its name (and "(Optional)" when it is), what it's for behind an ⓘ after the name, the control under
// it, then, only when there is one, an error or a note that answers what's been entered ("A press at
// 0:30 makes 0:27–0:35"). The names are enough to scan a form by; the help is a hover or a tab away.
//
// The help and the error describe the control: they're added to the first element child's
// aria-describedby, so a screen reader hears them with it. The ⓘ takes focus, so the tip opens from the
// keyboard too.

/**
 * @param {object} props
 * @param {import('react').ReactNode} props.label The setting's name.
 * @param {string} [props.htmlFor] The control's id, for a `<label>`. Without it the name is a `<span>` (give it labelId and point
 *   the control's aria-labelledby at it), for a control a label can't point at, like a Segmented.
 * @param {string} [props.labelId] The name's id, when it's a `<span>`.
 * @param {boolean} [props.optional] Says "(Optional)" after the name.
 * @param {string} [props.help] What it's for: behind the ⓘ.
 * @param {import('react').ReactNode} [props.error] What's wrong with what's entered, in the error colour, under the control.
 * @param {import('react').ReactNode} [props.note] A line that answers what's entered, under the control.
 * @param {import('react').ReactNode} props.children The control (and anything that goes with it, like a preview).
 * @param {string} [props.className]
 * @param {import('react').CSSProperties} [props.style]
 */
export function SettingsField({ label, htmlFor, labelId, optional = false, help, error, note, children, className, style }) {
  const { token } = antdTheme.useToken();
  const uid = useId();
  const base = htmlFor ?? labelId ?? uid;
  const helpId = help ? `${base}-help` : undefined;
  const errorId = error ? `${base}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(' ');

  // The help and the error describe the control: the first element child.
  const items = Children.toArray(children);
  const first = describedBy ? items.findIndex((child) => isValidElement(child)) : -1;
  const content =
    first < 0
      ? children
      : items.map((child, i) => {
          if (i !== first) return child;
          const own = child.props['aria-describedby'];
          return cloneElement(child, { 'aria-describedby': own ? `${own} ${describedBy}` : describedBy });
        });

  // Small secondary text ("(Optional)", a note, an error): 12/20 at the regular weight.
  const small = {
    fontSize: token.fontSizeSM,
    lineHeight: `${Math.round(token.fontSizeSM * token.lineHeightSM)}px`,
    fontWeight: 400,
    letterSpacing: 'normal',
  };

  // The name sits 8px (marginXS) above the control; a note or error hangs 4px (marginXXS) under it, so
  // it reads as the control's, not as the start of the next field. The 4px is the field's gap; the name
  // line adds the other 4 under itself.
  return (
    <div className={['settings-field', className].filter(Boolean).join(' ')} style={{ gap: token.marginXXS, ...style }}>
      <div
        className="settings-field-label"
        style={{
          gap: token.marginXXS,
          marginBottom: token.marginXS - token.marginXXS,
          color: token.colorText,
          fontSize: token.fontSize,
          lineHeight: `${Math.round(token.fontSize * token.lineHeight)}px`,
        }}
      >
        {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span id={labelId}>{label}</span>}
        {help && (
          <>
            <Tip title={help}>
              <span className="settings-field-help" tabIndex={0} role="img" aria-label={help} style={{ fontSize: token.fontSizeSM }}>
                <InfoCircleOutlined />
              </span>
            </Tip>
            <span id={helpId} className="settings-field-sr-only">
              {help}
            </span>
          </>
        )}
        {optional && (
          <span className="settings-field-optional" style={{ ...small, marginInlineStart: token.marginXXS, color: token.colorTextSecondary }}>
            (Optional)
          </span>
        )}
      </div>
      {/* A control with something that goes with it (a preview) keeps them 8px apart, as the name is from
          the control; the note or error is the 4px one. */}
      {items.length > 1 ? (
        <div className="settings-field-control" style={{ gap: token.marginXS }}>
          {content}
        </div>
      ) : (
        content
      )}
      {error && (
        <p id={errorId} className="settings-field-text" style={{ ...small, color: token.colorError }}>
          {error}
        </p>
      )}
      {note && (
        <p className="settings-field-text" style={{ ...small, color: token.colorTextSecondary }}>
          {note}
        </p>
      )}
    </div>
  );
}
