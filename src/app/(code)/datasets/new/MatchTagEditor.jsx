'use client';

import { useId, useState } from 'react';
import { CloseOutlined, DownOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Input, InputNumber, Select, Switch } from 'antd';
import { Tip } from '../../../../components/Tip';
import { SettingsField } from '../../../../components/SettingsField';
import { Reveal } from './Reveal';
import { descendantsOf, fitSlots, newId, ruleBounds, ruleModes, useSession } from './wizardData';

// The editor beside the Match tags tree (Paper: New dataset · 3 Match properties): for the tag type
// picked in the tree, what it is, what it sits under (which links them), how many, and the slots a new
// match starts with; then, folded away under their summaries, the Sessions list and Sharing.

/** Tags to preset a slot with, standing in for a dataset's real tags. */
export const sampleTags = {
  season: ['2026', '2025'],
  competition: ['Super Rugby Pacific', 'The Rugby Championship'],
  team: ['Blues', 'Brumbies', 'Chiefs', 'Crusaders', 'Hurricanes'],
  referee: ['Ben O’Keeffe', 'Angus Gardner', 'Nika Amashukeli'],
  coach: ['Scott Robertson', 'Rassie Erasmus'],
};

/** 1st, 2nd, 3rd, 4th … 11th, 12th, 13th … 21st. */
const ordinal = (n) => {
  const suffixes = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]}`;
};
const lower = (text) => text.charAt(0).toLowerCase() + text.slice(1);

/**
 * @param {{
 *   tag: import('./wizardData').MatchTag,
 *   matchTags: import('./wizardData').MatchTag[],
 *   tagTypes: import('./wizardData').TagType[],
 *   onChange: (change: Partial<import('./wizardData').MatchTag>) => void,
 * }} props
 */
export function MatchTagEditor({ tag, matchTags, tagTypes, onChange }) {
  const session = useSession();
  const id = useId();
  const [open, setOpen] = useState({ sessions: false, sharing: false });
  const [showAllSlots, setShowAllSlots] = useState(false);
  const nameOf = (tagTypeId) => tagTypes.find((t) => t.id === tagTypeId)?.name ?? 'Tag';
  const name = nameOf(tag.tagTypeId);
  const parent = matchTags.find((t) => t.id === tag.parentId);
  const parentName = parent ? nameOf(parent.tagTypeId) : null;
  const perParent = parentName ? ` per ${lower(parentName)}` : '';
  const [min, max] = ruleBounds(tag.rule);

  const setRule = (change) => {
    const rule = { ...tag.rule, ...change };
    if (rule.mode === 'between' && rule.max < rule.min) rule.max = rule.min;
    onChange({ rule, slots: fitSlots(tag.slots, rule, name) });
  };
  const setSlot = (slotId, change) => onChange({ slots: tag.slots.map((s) => (s.id === slotId ? { ...s, ...change } : s)) });

  // Where it can sit: on the match, or under any other tag but its own descendants (a link can't loop).
  const below = descendantsOf(matchTags, tag.id);
  const parents = [
    { value: 'match', label: session.title },
    ...matchTags.filter((t) => t.id !== tag.id && !below.has(t.id)).map((t) => ({ value: t.id, label: nameOf(t.tagTypeId) })),
  ];
  const used = new Set(matchTags.filter((t) => t.id !== tag.id).map((t) => t.tagTypeId));

  // The Sessions list's filters run in tree order, so this one's place follows from where it sits.
  const order = [];
  const walk = (parentId) => matchTags.filter((t) => t.parentId === parentId).forEach((t) => (order.push(t), walk(t.id)));
  walk(null);
  const filters = order.filter((t) => t.filter);
  const place = filters.findIndex((t) => t.id === tag.id);
  const before = filters.slice(0, place).map((t) => nameOf(t.tagTypeId));
  const filterHint =
    place < 0
      ? 'Adds a filter for it to the Sessions list'
      : place === 0
        ? '1st filter'
        : `${ordinal(place + 1)} filter, after ${before.slice(-2).join(' and ')}`;

  const sessionsSummary = tag.column && tag.filter ? 'Column and filter' : tag.column ? 'Column' : tag.filter ? 'Filter' : 'Not shown';
  const sharingSummary = tag.sharing ? 'Can be shared' : parentName ? `With their ${lower(parentName)}` : 'Off';

  const shownSlots = tag.parentId && !showAllSlots ? tag.slots.slice(0, 6) : tag.slots;
  const slotCount = Number.isFinite(max) ? `${tag.slots.length} of ${max} slots` : `${tag.slots.length} ${tag.slots.length === 1 ? 'slot' : 'slots'}`;

  return (
    <aside className="wizard-editor" aria-label={`${name} settings`}>
      <SettingsField label="Tag type" htmlFor={`${id}-type`}>
        <Select
          id={`${id}-type`}
          value={tag.tagTypeId}
          onChange={(tagTypeId) => onChange({ tagTypeId })}
          options={tagTypes.map((t) => ({ value: t.id, label: t.name, disabled: used.has(t.id) }))}
        />
      </SettingsField>

      {/* The note answers the choice (what picking a parent does), so it stays in view. */}
      <SettingsField
        label="Belongs to"
        htmlFor={`${id}-parent`}
        note={parentName && `Choosing a ${lower(parentName)} narrows the ${lower(name)} options to theirs, everywhere you tag.`}
      >
        <Select
          id={`${id}-parent`}
          value={tag.parentId ?? 'match'}
          options={parents}
          onChange={(value) => onChange({ parentId: value === 'match' ? null : value, afterParent: false })}
        />
      </SettingsField>

      <SettingsField label="How many" labelId={`${id}-rule`}>
        <div className="wizard-rule" role="group" aria-labelledby={`${id}-rule`}>
          <Select
            aria-label="Rule"
            style={{ width: tag.rule.mode === 'any' ? '100%' : 112, flexShrink: 0 }}
            value={tag.rule.mode}
            options={ruleModes}
            onChange={(mode) => setRule({ mode, min: Math.max(mode === 'upTo' ? 0 : 1, tag.rule.min), max: Math.max(1, tag.rule.max) })}
          />
          {tag.rule.mode === 'between' ? (
            <>
              <InputNumber aria-label="Fewest" min={0} value={tag.rule.min} suffix="Min" onChange={(v) => setRule({ min: v ?? 0 })} style={{ flex: 1 }} />
              <InputNumber
                aria-label="Most"
                min={tag.rule.min}
                value={tag.rule.max}
                suffix="Max"
                onChange={(v) => setRule({ max: v ?? tag.rule.min })}
                style={{ flex: 1 }}
              />
            </>
          ) : (
            tag.rule.mode !== 'any' && (
              <InputNumber
                aria-label="How many"
                min={tag.rule.mode === 'upTo' ? 1 : 0}
                value={tag.rule.mode === 'upTo' ? tag.rule.max : tag.rule.min}
                suffix={perParent.trim() || undefined}
                onChange={(v) => setRule(tag.rule.mode === 'upTo' ? { max: v ?? 1 } : { min: v ?? 0 })}
                style={{ flex: 1 }}
              />
            )
          )}
        </div>
      </SettingsField>

      <div className="wizard-section">
        <div className="wizard-section-head">
          On a new {session.one}
          <span className="wizard-count">
            {slotCount}
            {perParent}
          </span>
        </div>
        {tag.slots.length === 0 && <p className="wizard-help">None to start with. They’re added on each {session.one}.</p>}
        {shownSlots.map((slot, i) => (
          <div key={slot.id} className="wizard-slot">
            {tag.parentId && <span className="wizard-slot-number">{i + 1}</span>}
            <Input aria-label={`Slot ${i + 1} name`} value={slot.name} onChange={(e) => setSlot(slot.id, { name: e.target.value })} />
            {!tag.parentId && (
              <Select
                aria-label={`${slot.name || `Slot ${i + 1}`} preset`}
                allowClear
                placeholder="Any"
                style={{ width: 128, flexShrink: 0 }}
                value={slot.preset ?? undefined}
                options={(sampleTags[tag.tagTypeId] ?? []).map((value) => ({ value, label: value }))}
                onChange={(preset) => setSlot(slot.id, { preset: preset ?? null })}
              />
            )}
            {tag.slots.length > min && (
              <Tip title="Remove slot">
                <Button
                  type="text"
                  size="small"
                  icon={<CloseOutlined />}
                  aria-label={`Remove ${slot.name || `slot ${i + 1}`}`}
                  onClick={() => onChange({ slots: tag.slots.filter((s) => s.id !== slot.id) })}
                />
              </Tip>
            )}
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8 }}>
          {tag.parentId && tag.slots.length > 6 && (
            <Button type="link" size="small" style={{ paddingInline: 0 }} onClick={() => setShowAllSlots((all) => !all)}>
              {showAllSlots ? 'Show fewer' : `Show all ${tag.slots.length}`}
            </Button>
          )}
          {tag.slots.length < max && (
            <Button
              type="link"
              size="small"
              icon={<PlusOutlined />}
              style={{ paddingInline: 0, marginInlineStart: 'auto' }}
              onClick={() => onChange({ slots: [...tag.slots, { id: newId('slot'), name: `${name} ${tag.slots.length + 1}`, preset: null }] })}
            >
              Add slot
            </Button>
          )}
        </div>
        <p className="wizard-help">
          {tag.parentId
            ? `Every ${lower(parentName)} starts with these. Names are optional.`
            : `Name each slot, and pick a ${lower(name)} only if it’s always the same.`}
        </p>
      </div>

      <div className="wizard-options">
        <OptionGroup label="Sessions list" summary={sessionsSummary} open={open.sessions} onToggle={() => setOpen((o) => ({ ...o, sessions: !o.sessions }))}>
          <SwitchRow label="Show as a column" hint={`Next to ${session.title} and Date`} checked={tag.column} onChange={(column) => onChange({ column })} />
          <SwitchRow
            label="Use as a filter"
            hint={filterHint}
            checked={tag.filter}
            onChange={(filter) => onChange({ filter, afterParent: filter && tag.afterParent })}
          />
          {/* Only when both it and its parent are filters: otherwise it can't apply. */}
          {tag.filter && parent?.filter && (
            <SwitchRow
              label={`Only after ${parentName} is filtered`}
              hint={`Off until a ${lower(parentName)} is picked`}
              checked={tag.afterParent}
              onChange={(afterParent) => onChange({ afterParent })}
            />
          )}
        </OptionGroup>
        <OptionGroup label="Sharing" summary={sharingSummary} open={open.sharing} onToggle={() => setOpen((o) => ({ ...o, sharing: !o.sharing }))}>
          <SwitchRow
            label="Can be shared"
            hint={parentName ? `Off: they’re shared with their ${lower(parentName)}` : `Each ${lower(name)} gets a Share button`}
            checked={tag.sharing}
            onChange={(sharing) => onChange({ sharing })}
          />
        </OptionGroup>
      </div>
    </aside>
  );
}

function OptionGroup({ label, summary, open, onToggle, children }) {
  const id = useId();
  return (
    <div>
      <button type="button" className="wizard-option-head" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <span>{label}</span>
        <span className="wizard-option-summary">
          {!open && summary}
          <DownOutlined className="wizard-chevron" aria-hidden />
        </span>
      </button>
      <Reveal open={!!open} id={id}>
        <div className="wizard-switches">{children}</div>
      </Reveal>
    </div>
  );
}

function SwitchRow({ label, hint, checked, onChange }) {
  const id = useId();
  return (
    <div className="wizard-switch">
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span id={id}>{label}</span>
        <span className="wizard-help">{hint}</span>
      </div>
      <Switch size="small" aria-labelledby={id} checked={checked} onChange={onChange} />
    </div>
  );
}
