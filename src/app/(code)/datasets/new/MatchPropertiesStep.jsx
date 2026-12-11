'use client';

import { memo, useId, useMemo } from 'react';
import { DownOutlined, HolderOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Input, Select, Switch } from 'antd';
import { Tag } from '../../../../components/Tag';
import { OverflowMenu } from '../../../../components/OverflowMenu';
import { InputField } from '../../../../components/InputField';
import { Tree } from '../../../../components/Tree';
import { deleteItem, MoreActions } from './MoreActions';
import { MatchTagEditor } from './MatchTagEditor';
import { Reveal } from './Reveal';
import { useStableCallback } from './useStableCallback';
import { descendantsOf, fieldTypes, fitSlots, newId, ruleSummary, typeLabel, useSession } from './wizardData';

// Step 3, Match properties (Paper: New dataset · 3 Match properties · Team selected): everything a
// match records. Tags, as a tree (a tag under another is linked to it, as players to their team) with
// an editor for the one picked; stream tags, picked for each video stream; and fields, typed in.

const lower = (text) => text.charAt(0).toLowerCase() + text.slice(1);

/**
 * @param {{
 *   setup: ReturnType<typeof import('./wizardData').startingSetup>,
 *   onChange: (change: object) => void,
 *   selectedId: string | null,
 *   onSelect: (id: string | null) => void,
 *   openRows: Record<string, boolean>,
 *   onToggleRow: (id: string) => void,
 *   Section?: import('react').ComponentType<SectionProps>,
 *   confirmDelete?: (options: { title: string, content: string, onOk: () => void }) => void,
 *   parts?: ('tags' | 'streams' | 'fields')[],
 * }} props parts: which of its parts to draw, all three by default (Settings shows them on separate tabs). Section: what each part (Tags, Stream tags, Fields) sits in; a wizard panel by default, a
 *   Settings card on the dataset's Settings. confirmDelete: asks before a tag with tags under it goes
 *   (Settings, where it's saved); without it, it goes straight away (the flow, where nothing's saved yet).
 */
export function MatchPropertiesStep({
  setup,
  onChange,
  selectedId,
  onSelect,
  openRows,
  onToggleRow,
  Section = WizardPanel,
  confirmDelete,
  parts = ['tags', 'streams', 'fields'],
}) {
  const { tagTypes, matchTags, streamTags, fields } = setup;
  const session = useSession();
  const nameOf = (tagTypeId) => tagTypes.find((t) => t.id === tagTypeId)?.name ?? 'Tag';
  const inUse = new Set([...matchTags.map((t) => t.tagTypeId), ...streamTags.map((t) => t.tagTypeId)]);
  const unused = tagTypes.filter((t) => !inUse.has(t.id));
  const selected = matchTags.find((t) => t.id === selectedId) ?? null;

  const setMatchTag = (id, change) => onChange({ matchTags: matchTags.map((t) => (t.id === id ? { ...t, ...change } : t)) });

  const addMatchTag = (tagTypeId) => {
    const rule = { mode: 'exactly', min: 1, max: 1 };
    const tag = {
      id: newId('m'),
      tagTypeId,
      parentId: null,
      rule,
      slots: fitSlots([], rule, nameOf(tagTypeId)),
      column: true,
      filter: true,
      afterParent: false,
      sharing: true,
    };
    onChange({ matchTags: [...matchTags, tag] });
    onSelect(tag.id);
  };

  // With the tags under it; asked first when there are some and the caller asks (see confirmDelete).
  const removeMatchTag = (id) => {
    const under = [...descendantsOf(matchTags, id)];
    const gone = new Set([id, ...under]);
    const remove = () => {
      const rest = matchTags.filter((t) => !gone.has(t.id));
      onChange({ matchTags: rest });
      if (gone.has(selectedId)) onSelect(rest[0]?.id ?? null);
    };
    if (!confirmDelete || !under.length) return remove();
    const tag = matchTags.find((t) => t.id === id);
    const names = under.map((u) => nameOf(matchTags.find((t) => t.id === u).tagTypeId));
    confirmDelete({
      title: `Delete ${nameOf(tag.tagTypeId)}?`,
      content: `${listOf(names)} under it ${names.length === 1 ? 'goes' : 'go'} with it.`,
      onOk: remove,
    });
  };

  const items = useMemo(
    () =>
      matchTags.map((tag) => {
        const name = (id) => tagTypes.find((t) => t.id === id)?.name ?? 'Tag';
        const parent = matchTags.find((t) => t.id === tag.parentId);
        return {
          id: tag.id,
          parentId: tag.parentId,
          label: name(tag.tagTypeId),
          name: name(tag.tagTypeId),
          meta: `${ruleSummary(tag.rule)}${parent ? ` per ${lower(name(parent.tagTypeId))}` : ''}`,
        };
      }),
    [matchTags, tagTypes],
  );

  // One identity each, so opening a row re-renders that row (and the one closing), not the tree, the
  // editor and every other row's form.
  const selectTag = useStableCallback(onSelect);
  const treeMenuClick = useStableCallback((key, item) => key === 'delete' && removeMatchTag(item.id));
  const changeSelected = useStableCallback((change) => setMatchTag(selectedId, change));
  const toggleRow = useStableCallback(onToggleRow);
  const setStreamValues = useStableCallback((id, values) => onChange({ streamTags: streamTags.map((s) => (s.id === id ? { ...s, values } : s)) }));
  const deleteStream = useStableCallback((id) => onChange({ streamTags: streamTags.filter((s) => s.id !== id) }));
  const setField = useStableCallback((id, change) => onChange({ fields: fields.map((f) => (f.id === id ? { ...f, ...change } : f)) }));
  const deleteField = useStableCallback((id) => onChange({ fields: fields.filter((f) => f.id !== id) }));

  const addMenu = (onPick) => ({
    items: unused.length
      ? unused.map((t) => ({ key: t.id, label: t.name }))
      : [{ key: 'none', label: 'Every tag type is in use. Add more in Tags.', disabled: true }],
    onClick: ({ key }) => onPick(key),
  });

  return (
    <>
      {parts.includes('tags') && (
        <Section
          part="tags"
          title="Tags"
          hint="Picked from your tag types. Put one under another to link them, like players under a team."
          action={
            <OverflowMenu title="Add a tag" placement="bottomRight" menu={addMenu(addMatchTag)}>
              <Button icon={<PlusOutlined />}>Add tag</Button>
            </OverflowMenu>
          }
        >
          <div className="wizard-structure">
            <MemoTree
              label={`${session.title} tags`}
              rootLabel={session.title}
              items={items}
              selectedId={selectedId}
              onSelect={selectTag}
              menuItems={treeMenu}
              onMenuClick={treeMenuClick}
            />
            {selected ? (
              <Editor key={selected.id} tag={selected} matchTags={matchTags} tagTypes={tagTypes} onChange={changeSelected} />
            ) : (
              <p className="wizard-help">Pick a tag in the tree to set it up.</p>
            )}
          </div>
        </Section>
      )}

      {parts.includes('streams') && (
        <Section
          part="streams"
          title="Stream tags"
          hint="Picked for each video stream, like the camera angle."
          action={
            <OverflowMenu
              title="Add a stream tag"
              placement="bottomRight"
              menu={addMenu((tagTypeId) => onChange({ streamTags: [...streamTags, { id: newId('s'), tagTypeId, values: [] }] }))}
            >
              <Button icon={<PlusOutlined />}>Add stream tag</Button>
            </OverflowMenu>
          }
        >
          {streamTags.map((stream) => (
            <StreamRow
              key={stream.id}
              stream={stream}
              name={nameOf(stream.tagTypeId)}
              open={!!openRows[stream.id]}
              onToggle={toggleRow}
              onValues={setStreamValues}
              onDelete={deleteStream}
            />
          ))}
        </Section>
      )}

      {parts.includes('fields') && (
        <Section
          part="fields"
          title="Fields"
          hint="Typed in, like the weather or the crowd."
          action={
            <Button
              icon={<PlusOutlined />}
              onClick={() => {
                const field = { id: newId('f'), name: '', type: 'text', options: [], required: false };
                onChange({ fields: [...fields, field] });
                onToggleRow(field.id);
              }}
            >
              Add field
            </Button>
          }
        >
          {fields.map((field) => (
            <FieldRow key={field.id} field={field} open={!!openRows[field.id]} onToggle={toggleRow} onChange={setField} onDelete={deleteField} />
          ))}
        </Section>
      )}
    </>
  );
}

/**
 * @typedef {{ part: 'tags' | 'streams' | 'fields', title: string, hint: string, action: import('react').ReactNode,
 *   children: import('react').ReactNode }} SectionProps
 */

/** A part of the step in the wizard: a bordered panel, its title and hint on the left, its add button on the right. */
function WizardPanel({ part, title, hint, action, children }) {
  const id = `wizard-${part}`;
  return (
    <section className="wizard-panel" aria-labelledby={id}>
      <div className="wizard-panel-head">
        <h2 id={id} className="wizard-panel-title">
          {title}
          <span className="wizard-panel-hint">{hint}</span>
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

// The tree and the editor, memoized: they only re-render when what they show changes.
const MemoTree = memo(Tree);
const Editor = memo(MatchTagEditor);
const treeMenu = () => [deleteItem];

/** A stream tag's row: its values as tags, opening to edit them. */
const StreamRow = memo(function StreamRow({ stream, name, open, onToggle, onValues, onDelete }) {
  return (
    <Row name={name} chips={stream.values} draggable open={open} onToggle={() => onToggle(stream.id)} onDelete={() => onDelete(stream.id)}>
      <Select
        mode="tags"
        aria-label={`${name} tags`}
        placeholder="Type a tag and press Enter"
        value={stream.values}
        onChange={(values) => onValues(stream.id, values)}
      />
    </Row>
  );
});

/** A field's row: its type (and options, and whether it's required) as tags, opening to edit it. */
const FieldRow = memo(function FieldRow({ field, open, onToggle, onChange, onDelete }) {
  const chips = [typeLabel(field.type), field.type === 'list' && field.options.join(', '), field.required && 'Required'].filter(Boolean);
  return (
    <Row name={field.name || 'Untitled field'} chips={chips} open={open} onToggle={() => onToggle(field.id)} onDelete={() => onDelete(field.id)}>
      <FieldEditor field={field} onChange={(change) => onChange(field.id, change)} />
    </Row>
  );
});

// "Player", "Player and Coach", "Player, Coach and Referee".
const listOf = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** A summary row (name and chips) that opens to edit it, with its ⋯ at the end, as a tag type's. */
function Row({ name, chips, draggable = false, open, onToggle, onDelete, children }) {
  const id = useId();
  return (
    <div className="wizard-card" data-open={open || undefined}>
      <div className="wizard-card-bar">
        <button type="button" className="wizard-card-head" aria-expanded={!!open} aria-controls={id} onClick={onToggle}>
          {draggable && <HolderOutlined className="wizard-drag" aria-hidden />}
          <span className="wizard-card-name">{name}</span>
          <span className="wizard-chips">
            {chips.map((chip) => (
              <Tag key={chip} variant="outlined">
                {chip}
              </Tag>
            ))}
          </span>
          <span className="wizard-card-end">
            <DownOutlined className="wizard-chevron" aria-hidden />
          </span>
        </button>
        <MoreActions className="wizard-card-more" name={name} onAction={onDelete} />
      </div>
      <Reveal open={!!open} id={id}>
        <div className="wizard-card-body" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          {children}
        </div>
      </Reveal>
    </div>
  );
}

function FieldEditor({ field, onChange }) {
  const id = useId();
  return (
    <>
      <InputField className="wizard-field" style={{ flex: 1 }} label="Name" htmlFor={`${id}-name`}>
        <Input id={`${id}-name`} autoFocus={!field.name} placeholder="Attendance" value={field.name} onChange={(e) => onChange({ name: e.target.value })} />
      </InputField>
      <InputField className="wizard-field" style={{ width: 180 }} label="Type" htmlFor={`${id}-type`}>
        <Select id={`${id}-type`} value={field.type} options={fieldTypes} onChange={(type) => onChange({ type })} />
      </InputField>
      {field.type === 'list' && (
        <InputField className="wizard-field" style={{ flex: 1 }} label="Options" htmlFor={`${id}-options`}>
          <Select
            id={`${id}-options`}
            mode="tags"
            placeholder="Type an option and press Enter"
            value={field.options}
            onChange={(options) => onChange({ options })}
          />
        </InputField>
      )}
      <InputField className="wizard-field" label="Required" htmlFor={`${id}-required`}>
        <Switch
          id={`${id}-required`}
          checked={field.required}
          onChange={(required) => onChange({ required })}
          style={{ alignSelf: 'flex-start', marginTop: 5 }}
        />
      </InputField>
    </>
  );
}
