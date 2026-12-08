'use client';

import { useId } from 'react';
import { DatePicker, Input, InputNumber, Select, Switch, theme as antdTheme } from 'antd';
import dayjs from 'dayjs';
import { tagName } from './tags';

// A tag's properties as fields (Figma: Tags · Player · v1), for its page and the Add dialog: its name
// across the top, then the rest two to a row (one on a narrow screen), each the control its detail's type wants: text, a list
// to pick from, another tag (a player's team), a date, a whole number, yes or no. Details set on each
// match (a shirt number) aren't here; a line under the fields says where they are.

/**
 * @param {{
 *   type: import('./tags').TagType,
 *   values: Record<string, any>,
 *   onChange: (part: Record<string, any>) => void,
 *   tags: import('./tags').Tag[],
 *   showErrors?: boolean,
 *   onEnter?: () => void,
 *   autoFocus?: boolean,
 * }} props `tags`: every tag, for the details that pick one. `showErrors`: an empty name says it needs one.
 */
export function TagFields({ type, values, onChange, tags, showErrors = false, onEnter, autoFocus = false }) {
  const { token } = antdTheme.useToken();
  const id = useId();
  const [nameDetail, ...rest] = type.details;
  const fields = rest.filter((d) => !d.perMatch);
  const perMatch = rest.filter((d) => d.perMatch);
  const nameMissing = showErrors && !String(values.name ?? '').trim();
  const field = { display: 'flex', flexDirection: 'column', gap: token.marginXS, minWidth: 0 };
  const label = { fontWeight: 500, color: token.colorText };

  const control = (detail) => {
    const fieldId = `${id}-${detail.id}`;
    const value = values[detail.id];
    const set = (v) => onChange({ [detail.id]: v });
    switch (detail.type) {
      case 'list':
        return (
          <Select
            id={fieldId}
            allowClear
            placeholder="None"
            value={value ?? undefined}
            onChange={(v) => set(v ?? null)}
            options={detail.options.map((o) => ({ value: o, label: o }))}
          />
        );
      case 'tag':
        return (
          <Select
            id={fieldId}
            allowClear
            showSearch={{ optionFilterProp: 'label' }}
            placeholder="None"
            value={value ?? undefined}
            onChange={(v) => set(v ?? null)}
            options={tags
              .filter((t) => t.typeId === detail.tagType)
              .map((t) => ({ value: t.id, label: tagName(t) }))
              .sort((a, b) => a.label.localeCompare(b.label))}
          />
        );
      case 'date':
        return (
          <DatePicker
            id={fieldId}
            style={{ width: '100%' }}
            format="MMM D, YYYY"
            value={value ? dayjs(value) : null}
            onChange={(d) => set(d ? d.format('YYYY-MM-DD') : null)}
          />
        );
      case 'whole':
        return <InputNumber id={fieldId} style={{ width: '100%' }} min={0} precision={0} value={value ?? null} onChange={(v) => set(v ?? null)} />;
      case 'yesno':
        return (
          <div style={{ display: 'flex', alignItems: 'center', height: token.controlHeight }}>
            <Switch id={fieldId} checked={Boolean(value)} onChange={set} />
          </div>
        );
      default:
        return <Input id={fieldId} value={value ?? ''} onChange={(e) => set(e.target.value)} onPressEnter={onEnter} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: token.margin }}>
      <div style={field}>
        <label htmlFor={`${id}-name`} style={label}>
          {nameDetail.name}
        </label>
        <Input
          id={`${id}-name`}
          autoFocus={autoFocus}
          placeholder={`${type.name} name`}
          value={values.name ?? ''}
          status={nameMissing ? 'error' : undefined}
          aria-invalid={nameMissing || undefined}
          onChange={(e) => onChange({ name: e.target.value })}
          onPressEnter={onEnter}
        />
        {nameMissing && <span style={{ color: token.colorError }}>Give the {type.name.toLowerCase()} a name.</span>}
      </div>
      {fields.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(max(240px, calc(50% - 6px)), 1fr))',
            gap: `${token.margin}px ${token.marginSM}px`,
          }}
        >
          {fields.map((detail) => (
            <div key={detail.id} style={field}>
              <label htmlFor={`${id}-${detail.id}`} style={label}>
                {detail.name}
              </label>
              {control(detail)}
            </div>
          ))}
        </div>
      )}
      {perMatch.length > 0 && (
        <p style={{ margin: 0, color: token.colorTextSecondary }}>
          {perMatch.map((d) => d.name).join(' and ')} {perMatch.length === 1 ? 'is' : 'are'} set on each match, not here.
        </p>
      )}
    </div>
  );
}

/**
 * Deletes a tag. One that's been coded takes its clips' tags with it, so it asks first, saying how many;
 * one that hasn't goes straight away.
 * @param {(options: object) => void} confirm The page's confirm dialog.
 * @param {import('./tags').Tag} tag
 * @param {() => void} remove
 */
export function deleteTag(confirm, tag, remove) {
  if (!tag.clips) return remove();
  const name = tagName(tag);
  confirm({
    title: `Delete ${name}?`,
    content: `${name} has been coded ${tag.clips} ${tag.clips === 1 ? 'time' : 'times'}, across ${tag.matches} ${tag.matches === 1 ? 'match' : 'matches'}. Deleting removes this tag from every one of those clips. This can’t be undone.`,
    okText: 'Delete',
    okButtonProps: { danger: true },
    onOk: remove,
  });
}
