'use client';

import { DownOutlined } from '@ant-design/icons';
import { Checkbox, Input, InputNumber, Select } from 'antd';
import { tagName } from '../../../../data/tags';
import { ruleBounds, ruleSummary, useSession } from './wizardData';

// The match properties page as a new match will open it (Paper: New dataset · 3 Match properties ·
// Preview), built from a dataset's setup. Tags on the match with tags under them (Team → Player) become
// cards, one per slot; other tags become pickers, one per slot, or a note when they start with none; then
// each stream's tags, then the typed-in fields.
// Read-only in the new-dataset flow (what a new match opens with). Given a `form`, it's the page itself,
// filled in (Create match): each control is a real one, its tags from the Tags store, and the tags under
// a card's tag (a team's players and coach) only those that belong to the one picked there.

const lower = (text) => text.charAt(0).toLowerCase() + text.slice(1);

/**
 * What a filled-in page holds, by where each value goes:
 * - a picker or a card's own slot: its slot id → a tag id;
 * - a tag with none to start with: its id → tag ids;
 * - under a card: `<card slot id>:<slot id>` → a tag id, or `<card slot id>:<tag id>` → tag ids;
 * - a stream: its id → the values picked; a field: its id → what was typed or picked.
 * @typedef {Record<string, any>} MatchValues
 */

/**
 * @param {{
 *   setup: ReturnType<typeof import('./wizardData').startingSetup>,
 *   form?: { values: MatchValues, onChange: (key: string, value: any) => void, tags: import('../../../../data/tags').Tag[] },
 * }} props
 */
export function MatchPagePreview({ setup, form }) {
  const session = useSession();
  const nameOf = (tagTypeId) => setup.tagTypes.find((t) => t.id === tagTypeId)?.name ?? 'Tag';
  const pluralOf = (tagTypeId) => setup.tagTypes.find((t) => t.id === tagTypeId)?.plural ?? 'Tags';
  const childrenOf = (id) => setup.matchTags.filter((t) => t.parentId === id);
  const top = setup.matchTags.filter((t) => t.parentId === null);
  const pickers = top.filter((t) => !childrenOf(t.id).length && t.slots.length);
  const empty = top.filter((t) => !childrenOf(t.id).length && !t.slots.length);
  const groups = top.filter((t) => childrenOf(t.id).length);

  // A tag type's tags, for a real picker: all of them, or only those on a team (`within`).
  const optionsOf = (tagTypeId, within) =>
    (form?.tags ?? [])
      .filter((t) => t.typeId === tagTypeId && (!within || t.values.team === within))
      .sort((a, b) => tagName(a).localeCompare(tagName(b)))
      .map((t) => ({ value: t.id, label: tagName(t) }));
  /** A picker: a real Select when filling the page in, its look otherwise. */
  const pick = (key, tagTypeId, { preset, within, many = false, max, disabled, style } = {}) => {
    const placeholder = many ? `Pick ${lower(pluralOf(tagTypeId))}` : `Pick a ${lower(nameOf(tagTypeId))}`;
    if (!form) return <Control value={preset} placeholder={placeholder} style={style} />;
    const options = optionsOf(tagTypeId, within);
    const value = form.values[key] ?? (many ? [] : undefined);
    return (
      <Select
        aria-label={placeholder}
        style={style}
        showSearch={{ optionFilterProp: 'label' }}
        allowClear
        mode={many ? 'multiple' : undefined}
        maxCount={many && Number.isFinite(max) ? max : undefined}
        maxTagCount="responsive"
        disabled={disabled}
        placeholder={disabled ? `Pick the ${lower(nameOf(disabled))} first` : placeholder}
        value={value}
        onChange={(next) => form.onChange(key, next)}
        options={options}
        // Picking many (a team's players): Select all at the top of the list, as many as the rule allows.
        popupRender={
          many && options.length > 1
            ? (menu) => (
                <>
                  <SelectAll options={options} value={value} max={max} plural={lower(pluralOf(tagTypeId))} onChange={(next) => form.onChange(key, next)} />
                  {menu}
                </>
              )
            : undefined
        }
      />
    );
  };

  return (
    <div className="wizard-preview">
      {pickers.length > 0 && (
        <div className="wizard-preview-grid">
          {pickers.flatMap((tag) =>
            tag.slots.map((slot) => (
              <div key={slot.id} className="wizard-field">
                <span className="wizard-label">
                  {slot.name || nameOf(tag.tagTypeId)}
                  <span className="wizard-optional">{ruleSummary(tag.rule)}</span>
                </span>
                {pick(slot.id, tag.tagTypeId, { preset: slot.preset })}
              </div>
            )),
          )}
        </div>
      )}

      {empty.map((tag) => (
        <div key={tag.id} className="wizard-field">
          <span className="wizard-label">
            {pluralOf(tag.tagTypeId)}
            <span className="wizard-optional">{ruleSummary(tag.rule)}</span>
          </span>
          {form ? (
            pick(tag.id, tag.tagTypeId, { many: true, max: ruleBounds(tag.rule)[1] })
          ) : (
            <div className="wizard-preview-empty">Added on each {session.one}, so none to start with</div>
          )}
        </div>
      ))}

      {groups.map((tag) => (
        <div key={tag.id} className="wizard-field">
          <span className="wizard-label">
            {pluralOf(tag.tagTypeId)}
            <span className="wizard-optional">{ruleSummary(tag.rule)}</span>
          </span>
          <div className="wizard-preview-grid">
            {tag.slots.map((slot) => {
              // The tag picked on this card (a team): what the tags under it are narrowed to.
              const picked = form?.values[slot.id];
              return (
                <div key={slot.id} className="wizard-preview-card">
                  <div style={{ display: 'flex', gap: 8 }}>
                    <div className="wizard-preview-control" data-filled style={{ flex: 1 }}>
                      {slot.name || nameOf(tag.tagTypeId)}
                    </div>
                    {pick(slot.id, tag.tagTypeId, { preset: slot.preset, style: { flex: 1, minWidth: 0 } })}
                  </div>
                  {childrenOf(tag.id).map((child) => (
                    <div key={child.id} className="wizard-field">
                      <span className="wizard-label">
                        {pluralOf(child.tagTypeId)}
                        <span className="wizard-optional">{ruleSummary(child.rule)}</span>
                      </span>
                      {child.slots.length ? (
                        form ? (
                          child.slots.map((s) => (
                            <div key={s.id}>
                              {pick(`${slot.id}:${s.id}`, child.tagTypeId, { within: picked, disabled: !picked && tag.tagTypeId, style: { width: '100%' } })}
                            </div>
                          ))
                        ) : (
                          <div className="wizard-preview-slots">
                            {child.slots.map((s, i) => (
                              <div key={s.id} className="wizard-preview-slot">
                                <span className="wizard-slot-number" style={{ flexBasis: 16 }}>
                                  {i + 1}
                                </span>
                                <span>{s.name || nameOf(child.tagTypeId)}</span>
                              </div>
                            ))}
                          </div>
                        )
                      ) : form ? (
                        pick(`${slot.id}:${child.id}`, child.tagTypeId, {
                          many: true,
                          max: ruleBounds(child.rule)[1],
                          within: picked,
                          disabled: !picked && tag.tagTypeId,
                        })
                      ) : (
                        <div className="wizard-preview-empty">Added on each {session.one}</div>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {setup.streamTags.length > 0 && (
        <div className="wizard-field">
          <span className="wizard-label">
            Each stream
            <span className="wizard-optional">Stream tags</span>
          </span>
          <div className="wizard-preview-grid">
            {setup.streamTags.map((stream) => (
              <div key={stream.id} className="wizard-field">
                <span className="wizard-help">{nameOf(stream.tagTypeId)}</span>
                {form ? (
                  <Select
                    aria-label={nameOf(stream.tagTypeId)}
                    mode="multiple"
                    placeholder={`The ${lower(pluralOf(stream.tagTypeId))} it has`}
                    value={form.values[stream.id] ?? []}
                    onChange={(value) => form.onChange(stream.id, value)}
                    options={stream.values.map((v) => ({ value: v, label: v }))}
                  />
                ) : (
                  <Control placeholder={stream.values.join(', ') || `Pick a ${lower(nameOf(stream.tagTypeId))}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {setup.fields.length > 0 && (
        <div className="wizard-preview-grid">
          {setup.fields.map((field) => (
            <div key={field.id} className="wizard-field">
              <span className="wizard-label">
                {field.name || 'Untitled field'}
                {!field.required && <span className="wizard-optional">(Optional)</span>}
              </span>
              {form ? (
                <FieldControl field={field} value={form.values[field.id]} onChange={(value) => form.onChange(field.id, value)} />
              ) : (
                <Control
                  placeholder={field.type === 'list' ? field.options.join(', ') : field.type === 'yesno' ? 'Yes or no' : 'Typed in'}
                  list={field.type === 'list' || field.type === 'yesno'}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * The first row of a many-picker's list: a checkbox for all of them (ticked, part-ticked or not), with how
 * many there are; with a limit (Up to 15), as many as it allows, first in the list. Pressed again with
 * them all picked, it clears them. It keeps the list open (a mouse-down on it doesn't take the focus).
 */
function SelectAll({ options, value, max, plural, onChange }) {
  const most = Number.isFinite(max) ? Math.min(max, options.length) : options.length;
  const all = options.slice(0, most).map((o) => o.value);
  const full = value.length >= most;
  const toggle = () => onChange(full ? [] : all);
  return (
    <div className="wizard-select-all" onMouseDown={(e) => e.preventDefault()}>
      <Checkbox checked={full} indeterminate={value.length > 0 && !full} onChange={toggle}>
        {most < options.length ? `Select the first ${most}` : `Select all ${options.length} ${plural}`}
      </Checkbox>
    </div>
  );
}

/** A typed-in field, filled in: a list or yes/no to pick from, a number, or text. */
function FieldControl({ field, value, onChange }) {
  const label = field.name || 'Untitled field';
  if (field.type === 'list' || field.type === 'yesno') {
    const options = field.type === 'yesno' ? ['Yes', 'No'] : field.options;
    return (
      <Select aria-label={label} allowClear placeholder="Pick one" value={value} onChange={onChange} options={options.map((o) => ({ value: o, label: o }))} />
    );
  }
  if (field.type === 'whole' || field.type === 'decimal' || field.type === 'number') {
    return (
      <InputNumber aria-label={label} style={{ width: '100%' }} min={0} precision={field.type === 'whole' ? 0 : undefined} value={value} onChange={onChange} />
    );
  }
  return <Input aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} />;
}

/** A select or input as it'll look on the page: its preset if it has one, else its placeholder. */
function Control({ value, placeholder, list = true, style }) {
  return (
    <div className="wizard-preview-control" data-filled={value ? '' : undefined} style={style}>
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value || placeholder}</span>
      {list && <DownOutlined style={{ fontSize: 10, color: 'var(--wizard-color-text-quaternary)' }} aria-hidden />}
    </div>
  );
}
