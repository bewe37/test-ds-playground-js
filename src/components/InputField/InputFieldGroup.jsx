'use client';

import { useId } from 'react';
import { theme as antdTheme } from 'antd';
import './InputField.css';

// Prism "Input field group": several Input Fields as one block of a form, 16px apart, one under another or
// in `columns` when the group is wide enough (one column again under 440px, by its own width). With a
// `legend` it's a fieldset, named by it, so a screen reader says which part of the form a field is in.

/**
 * @param {object} props
 * @param {import('react').ReactNode} [props.legend] The group's name, over its fields. Makes it a fieldset.
 * @param {import('react').ReactNode} [props.description] A line under the legend on what the fields are for.
 * @param {number} [props.columns] Fields to a row when there's room. 1 by default.
 * @param {string} [props.className]
 * @param {import('react').CSSProperties} [props.style]
 * @param {import('react').ReactNode} props.children The fields.
 */
export function InputFieldGroup({ legend, description, columns = 1, className, style, children }) {
  const { token } = antdTheme.useToken();
  const id = useId();
  const Root = legend ? 'fieldset' : 'div';
  const descriptionId = description ? `${id}-description` : undefined;
  return (
    <Root
      className={['input-field-group', className].filter(Boolean).join(' ')}
      aria-describedby={legend ? descriptionId : undefined}
      style={{
        // The theme's values, as CSS variables for InputField.css: antd sets its own only inside its
        // components, and the group isn't one.
        '--input-field-group-row-gap': `${token.margin}px`,
        '--input-field-group-column-gap': `${token.marginLG}px`,
        '--input-field-group-head-gap': `${token.margin}px`,
        ...style,
      }}
    >
      {legend && (
        <legend
          className="input-field-group-legend"
          style={{
            color: token.colorText,
            fontSize: token.fontSizeLG,
            lineHeight: token.lineHeightLG,
            fontWeight: token.fontWeightStrong,
          }}
        >
          {legend}
        </legend>
      )}
      {description && (
        <p
          id={descriptionId}
          className="input-field-group-description"
          style={{ marginTop: token.marginXXS, color: token.colorTextSecondary }}
        >
          {description}
        </p>
      )}
      <div className="input-field-group-fields" style={{ '--input-field-group-columns': columns }}>
        {children}
      </div>
    </Root>
  );
}
