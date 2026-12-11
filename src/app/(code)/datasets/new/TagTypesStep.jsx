'use client';

import { memo, useId, useMemo } from 'react';
import { DownOutlined, HolderOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Input, Segmented, Select, Switch } from 'antd';
import { Tag } from '../../../../components/Tag';
import { InputField } from '../../../../components/InputField';
import { MoreActions } from './MoreActions';
import { Reveal } from './Reveal';
import { useStableCallback } from './useStableCallback';
import { moveItem, useSortable } from './useSortable';
import { detailTypes, newId, useSession } from './wizardData';

// Step 2, Tag types (Paper: New dataset · 2 Tag types): the things a dataset tags, one card each.
// Closed, a card lists its details; open (one at a time), it edits its names, the tag type that
// narrows it, and its details: each a name, a type, whether it's fixed or set on each match, and
// whether it's also a column in the tags table (every detail is on the tag's form).

/** @typedef {import('./wizardData').TagType} TagType */

/**
 * @param {{
 *   tagTypes: TagType[],
 *   openId: string | null,
 *   onOpenChange: (id: string | null) => void,
 *   onChange: (tagTypes: TagType[]) => void,
 *   onDelete?: (tagType: TagType) => void,
 * }} props onDelete: deletes it its own way (Settings asks first when it's in use); by default it goes
 *   straight away.
 */
export function TagTypesStep({ tagTypes, openId, onOpenChange, onChange, onDelete }) {
  const update = (id, change) => onChange(tagTypes.map((t) => (t.id === id ? { ...t, ...change } : t)));
  // Straight away, as nothing's saved until the dataset's created: its details go with it, and tag
  // types it filtered lose that link (the wizard takes it out of the later steps too).
  const remove = (tagType) => onChange(tagTypes.filter((t) => t.id !== tagType.id).map((t) => (t.filteredBy === tagType.id ? { ...t, filteredBy: null } : t)));
  const add = () => {
    const id = newId('tag');
    onChange([...tagTypes, { id, name: 'New tag type', plural: 'New tag types', filteredBy: null, details: [] }]);
    onOpenChange(id);
  };
  // One identity each, so a card that didn't change (open, or its tag type) isn't re-rendered.
  const toggle = useStableCallback((id) => onOpenChange(openId === id ? null : id));
  const changeOne = useStableCallback(update);
  const deleteOne = useStableCallback((tagType) => (onDelete ?? remove)(tagType));
  // Reordered by their grips. A card gets the getter and its drag state as a string, so only
  // the cards a drag is over re-render as it moves.
  const sortable = useSortable(
    tagTypes.map((t) => t.id),
    (id, to) => onChange(moveItem(tagTypes, id, to)),
  );
  // The getter is new each render (it reads the drag as it is now); the card ignores that, re-rendering on sortState.

  return (
    <div className="wizard-step-list" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Button className="wizard-add-row" block icon={<PlusOutlined />} onClick={add}>
        Add tag type
      </Button>
      {tagTypes.map((tagType) => {
        const { row } = sortable(tagType.id, tagType.name || 'Untitled');
        return (
          <TagTypeCard
            key={tagType.id}
            tagType={tagType}
            tagTypes={tagTypes}
            open={openId === tagType.id}
            onToggle={toggle}
            onChange={changeOne}
            onDelete={deleteOne}
            getSort={sortable}
            sortState={`${row['data-sorting']}|${row['data-dragging']}|${row['data-drop']}`}
          />
        );
      })}
    </div>
  );
}

// A card re-renders when its own props change, not for a new sortable getter (one each render), which it reads
// only while rendering for one of those other changes: its drag state comes in as sortState.
const sameCard = (prev, next) => Object.keys(next).every((key) => key === 'getSort' || prev[key] === next[key]);

const TagTypeCard = memo(function TagTypeCard({ tagType, tagTypes, open, onToggle: toggle, onChange: change, onDelete: remove, getSort, sortState }) {
  const session = useSession();
  const id = useId();
  const sort = getSort(tagType.id, tagType.name || 'Untitled');
  const onToggle = () => toggle(tagType.id);
  const onChange = (part) => change(tagType.id, part);
  const onDelete = () => remove(tagType);
  const count = `${tagType.details.length} ${tagType.details.length === 1 ? 'detail' : 'details'}`;

  const name = tagType.name || 'Untitled';

  return (
    <section className="wizard-card" data-open={open || undefined} aria-labelledby={`${id}-head`} {...sort.row}>
      {/* The tag type's own actions sit at the end of its header, open or not, as a detail's do at the
          end of its row: apart from Add detail, so Delete can't be read as deleting details. Its grip
          leads, as a detail's does. */}
      <div className="wizard-card-bar" data-sortable>
        <span className="wizard-grip" {...sort.grip}>
          <HolderOutlined aria-hidden />
        </span>
        <button type="button" id={`${id}-head`} className="wizard-card-head" aria-expanded={open} aria-controls={`${id}-body`} onClick={onToggle}>
          <span className="wizard-card-name">{name}</span>
          {!open && (
            <span className="wizard-chips">
              {tagType.details.map((d) => (
                <Tag key={d.id} variant="outlined">
                  {d.name || 'Untitled'}
                </Tag>
              ))}
            </span>
          )}
          <span className="wizard-card-end">
            {open && count}
            <DownOutlined className="wizard-chevron" aria-hidden />
          </span>
        </button>
        <MoreActions className="wizard-card-more" name={name} onAction={onDelete} />
      </div>

      <Reveal open={open} id={`${id}-body`}>
        <div className="wizard-card-body">
          <TagTypeNames tagType={tagType} tagTypes={tagTypes} onChange={onChange} />
          <div className="wizard-details">
            <TagTypeDetails tagType={tagType} onChange={onChange} />
          </div>
        </div>
      </Reveal>
    </section>
  );
}, sameCard);

/**
 * A tag type's names (one, and many) and the tag type that narrows it: in its card here, and on its own
 * Settings in Tags.
 * @param {{ tagType: TagType, tagTypes: TagType[], onChange: (part: Partial<TagType>) => void }} props
 */
export function TagTypeNames({ tagType, tagTypes, onChange }) {
  const id = useId();
  const others = useMemo(() => tagTypes.filter((t) => t.id !== tagType.id), [tagTypes, tagType.id]);
  return (
    <div className="wizard-tag-names">
      <InputField className="wizard-field" label="Name" htmlFor={`${id}-name`}>
        <Input id={`${id}-name`} value={tagType.name} onChange={(e) => onChange({ name: e.target.value })} />
      </InputField>
      <InputField className="wizard-field" label="Plural" htmlFor={`${id}-plural`}>
        <Input id={`${id}-plural`} value={tagType.plural} onChange={(e) => onChange({ plural: e.target.value })} />
      </InputField>
      <InputField className="wizard-field" label="Filtered by" htmlFor={`${id}-filter`}>
        <Select
          id={`${id}-filter`}
          value={tagType.filteredBy ?? 'none'}
          onChange={(value) => onChange({ filteredBy: value === 'none' ? null : value })}
          options={[{ value: 'none', label: 'None' }, ...others.map((t) => ({ value: t.id, label: t.name }))]}
        />
      </InputField>
    </div>
  );
}

/**
 * A tag type's details: what's kept about each of its tags, each a name, a type, whether it's fixed or set
 * on each session, and whether it's a column in the tags table; dragged by its grip to reorder, and Add
 * detail at the head. In its card here, and on its own Settings in Tags.
 * @param {{ tagType: TagType, onChange: (part: Partial<TagType>) => void, bare?: boolean }} props
 *   bare: without its own head (Add detail goes wherever its card puts it, via TagTypeDetails.add).
 */
export function TagTypeDetails({ tagType, onChange, bare = false }) {
  const session = useSession();
  const detailSort = useSortable(
    tagType.details.map((d) => d.id),
    (detailId, to) => onChange({ details: moveItem(tagType.details, detailId, to) }),
  );
  const setDetail = (detailId, part) => onChange({ details: tagType.details.map((d) => (d.id === detailId ? { ...d, ...part } : d)) });
  return (
    <>
      {!bare && (
        <div className="wizard-panel-head">
          <h3 className="wizard-panel-title">Details</h3>
          <Button icon={<PlusOutlined />} onClick={() => onChange(addDetail(tagType))}>
            Add detail
          </Button>
        </div>
      )}

      {tagType.details.length > 0 && (
        <div role="table" aria-label={`${tagType.name} details`} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="wizard-detail-row" data-header role="row">
            <span />
            <span role="columnheader">Name</span>
            <span role="columnheader">Type</span>
            <span role="columnheader">Value</span>
            <span role="columnheader">In table</span>
            <span />
          </div>
          {tagType.details.map((detail) => {
            const ds = detailSort(detail.id, detail.name || 'this detail');
            return (
              <div key={detail.id} className="wizard-detail-row" role="row" {...ds.row}>
                <span className="wizard-grip" {...ds.grip}>
                  <HolderOutlined aria-hidden />
                </span>
                <Input
                  aria-label="Detail name"
                  placeholder="Detail name"
                  value={detail.name}
                  autoFocus={!detail.name}
                  onChange={(e) => setDetail(detail.id, { name: e.target.value })}
                />
                <Select
                  aria-label={`${detail.name || 'Detail'} type`}
                  value={detail.type}
                  options={detailTypes}
                  onChange={(type) => setDetail(detail.id, { type })}
                />
                <Segmented
                  block
                  aria-label={`${detail.name || 'Detail'} value`}
                  value={detail.perMatch ? 'match' : 'fixed'}
                  onChange={(value) => setDetail(detail.id, { perMatch: value === 'match' })}
                  options={[
                    { value: 'fixed', label: 'Fixed' },
                    { value: 'match', label: `Per ${session.one}` },
                  ]}
                />
                <Switch
                  aria-label={`Show ${detail.name || 'this detail'} in the table`}
                  checked={Boolean(detail.inTable)}
                  onChange={(inTable) => setDetail(detail.id, { inTable })}
                />
                <MoreActions name={detail.name || 'this detail'} onAction={() => onChange({ details: tagType.details.filter((d) => d.id !== detail.id) })} />
              </div>
            );
          })}
        </div>
      )}
      {tagType.details.length === 0 && (
        <p className="wizard-help">No details yet. Add what you keep about each {tagType.name.toLowerCase() || 'tag'}, like a name.</p>
      )}
    </>
  );
}

/** A tag type with a new, empty detail at the end (Add detail). @param {TagType} tagType */
export const addDetail = (tagType) => ({ details: [...tagType.details, { id: newId('d'), name: '', type: 'text', perMatch: false, inTable: false }] });
