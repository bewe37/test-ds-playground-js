'use client';

import { Children, cloneElement, isValidElement, useId } from 'react';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Form } from 'antd';
import { Tooltip } from '../Tooltip';
import './InputField.css';

// Prism "Input field": antd's own field, Form.Item, laid out and wired for Prism. Its name over the control
// (and "(Optional)" when it is), what it's for behind an ⓘ after the name, then, only when there is one, an
// error or a note under the control. For any form: a settings card's fields, a flow's steps.
//
// It takes Form.Item's props as they are (label, htmlFor, help with validateStatus, extra, tooltip and the
// rest), so a field reads as antd's. What it adds is what Form.Item only does inside an antd Form with named
// fields, which this app doesn't use (its forms keep their own state):
// - the control is named by the label's words alone (aria-labelledby), so the ⓘ isn't read as part of its name;
// - the tooltip, the help (an error) and the extra (a note) describe the control (aria-describedby), so a
//   screen reader hears them with it; an error marks it aria-invalid;
// - the ⓘ takes focus, so its tooltip opens from the keyboard (antd's is tabIndex -1);
// - `disabled` reaches the control and dims the name with it, so the field reads as off as a whole;
// - `required` marks the name with an asterisk (shown, not read) and the control aria-required (read), for
//   a form where most fields are optional. Where most are required, mark the optional ones instead.

/**
 * @param {import('antd').FormItemProps & {
 *   optional?: boolean,
 *   required?: boolean,
 *   disabled?: boolean,
 *   labelId?: string,
 *   tooltip?: string,
 * }} props
 *   optional: says "(Optional)" after the name.
 *   required: an asterisk after the name, and the control marked aria-required.
 *   disabled: the control is disabled and the name dimmed.
 *   labelId: the name's id, for a control a `<label>` can't point at (a Segmented): give it no htmlFor, and
 *     the control is labelled by this id.
 *   tooltip: what it's for, behind the ⓘ. Words only.
 */
export function InputField({
  label,
  htmlFor,
  labelId,
  optional = false,
  required = false,
  disabled = false,
  tooltip,
  help,
  validateStatus,
  extra,
  className,
  children,
  ...rest
}) {
  const uid = useId();
  const base = htmlFor ?? labelId ?? uid;
  const nameId = labelId ?? `${base}-label`;
  const optionalId = optional ? `${base}-optional` : undefined;
  const tooltipId = tooltip ? `${base}-tooltip` : undefined;
  const helpId = help ? `${base}-help` : undefined;
  const extraId = extra ? `${base}-extra` : undefined;
  const invalid = validateStatus === 'error' && Boolean(help);

  const labelNode = label && (
    <span className="input-field-label">
      <span id={nameId}>{label}</span>
      {tooltip && (
        <>
          <Tooltip title={tooltip}>
            <span className="input-field-help" tabIndex={0} role="img" aria-label={tooltip}>
              <InfoCircleOutlined />
            </span>
          </Tooltip>
          <span id={tooltipId} className="input-field-sr-only">
            {tooltip}
          </span>
        </>
      )}
      {required && (
        <span className="input-field-required" aria-hidden>
          *
        </span>
      )}
      {optional && (
        <span id={optionalId} className="input-field-optional">
          (Optional)
        </span>
      )}
    </span>
  );

  // The control is the first element child; anything after it (a preview) goes with it, 8px apart.
  const describedBy = [tooltipId, helpId, extraId].filter(Boolean).join(' ');
  const items = Children.toArray(children);
  const first = items.findIndex((child) => isValidElement(child));
  const wired = items.map((child, i) => {
    if (i !== first) return child;
    const own = child.props;
    return cloneElement(child, {
      'aria-labelledby': own['aria-labelledby'] ?? (label ? [nameId, optionalId].filter(Boolean).join(' ') : undefined),
      'aria-describedby': [own['aria-describedby'], describedBy].filter(Boolean).join(' ') || undefined,
      'aria-invalid': own['aria-invalid'] ?? (invalid || undefined),
      'aria-required': own['aria-required'] ?? (required || undefined),
      ...(disabled ? { disabled: true } : {}),
    });
  });

  return (
    <Form.Item
      layout="vertical"
      label={labelNode}
      htmlFor={labelId ? undefined : htmlFor}
      help={help && <span id={helpId}>{help}</span>}
      validateStatus={validateStatus}
      extra={extra && <span id={extraId}>{extra}</span>}
      className={['input-field', disabled && 'input-field-disabled', className].filter(Boolean).join(' ')}
      {...rest}
    >
      {items.length > 1 ? <div className="input-field-control">{wired}</div> : wired}
    </Form.Item>
  );
}
