'use client';

import { useId, useState } from 'react';
import { DeleteOutlined } from '@ant-design/icons';
import { Button, Checkbox, Input, Segmented, Select } from 'antd';
import { useCodeSets } from '../../../../data/codeSets';
import { blockKinds, canBeKey, OUTCOME_KEYS, playerKeys, templateStore, useTemplate } from '../../../../data/codingTemplate';
import { tagName, useTags } from '../../../../data/tags';
import { asksOf } from './chain';

// A block's settings, in the popover its header's chevron opens (Paper: Coding page · Widgets): its kind
// (changing it makes it another block in the same place), what it shows, by kind, then Remove. Where it sits and how big it is are set by Arrange, on the page itself.
// - Video: its name and its angle.
// - Codes: the code set, all its codes or some, and a key for each; and, when its codes have outcomes
//   (shown under them), a key for each outcome, by place (the first of any code's, the second…).
// - Tags: the one tag type it shows (players, or teams; not one another Tags block on the page shows),
//   and a key for each tag.
// - Matrix: what its columns count by, a tag type, a state or the outcome.
// - Events, Location: their name; the field is the dataset's.

/**
 * @param {{
 *   pageId: string,
 *   block: import('../../../../data/codingTemplate').Block,
 *   codesOf: (block: import('../../../../data/codingTemplate').CodesBlock) => import('../../../../data/codeSets').Code[],
 *   onRemove: () => void,
 * }} props
 */
export function BlockSettings({ pageId, block, codesOf, onRemove }) {
  const id = useId();
  const set = (part) => templateStore.updateBlock(pageId, block.id, part);

  return (
    <div className="coding-settings">
      {/* What it is: another kind takes its place, as big as it is (as dragging one onto another swaps where they are). */}
      <div className="coding-field">
        <label htmlFor={`${id}-kind`}>Shows</label>
        <Select
          id={`${id}-kind`}
          value={block.kind}
          onChange={(kind) => templateStore.changeKind(pageId, block.id, kind)}
          options={blockKinds.map((k) => ({ value: k.kind, label: k.name }))}
          // In the popover: its list opens over it, not under the page.
          getPopupContainer={(node) => node.parentElement}
        />
      </div>
      <div className="coding-field">
        <label htmlFor={`${id}-name`}>Name</label>
        <Input id={`${id}-name`} value={block.name} onChange={(e) => set({ name: e.target.value })} />
      </div>
      <KindSettings id={id} pageId={pageId} block={block} set={set} codesOf={codesOf} />

      <div className="coding-settings-foot">
        <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={onRemove}>
          Remove
        </Button>
      </div>
    </div>
  );
}

/** The outcome keys' names, by place. */
const places = ['First', 'Second', 'Third', 'Fourth'];

/** What a block shows, by kind. */
function KindSettings({ id, pageId, block, set, codesOf }) {
  const codeSets = useCodeSets();
  const { types, tags } = useTags();
  const template = useTemplate();

  if (block.kind === 'video') {
    return (
      <div className="coding-field">
        <span id={`${id}-angle`}>Angle</span>
        <Segmented
          block
          aria-labelledby={`${id}-angle`}
          value={block.angle}
          onChange={(angle) => set({ angle })}
          options={[
            { value: 'wide', label: 'Wide' },
            { value: 'tight', label: 'Tight' },
          ]}
        />
      </div>
    );
  }

  if (block.kind === 'location') {
    return <p className="coding-quiet coding-note">Coders tap where an event happened, on the dataset’s field. It goes on the event picked in Events.</p>;
  }

  if (block.kind === 'events') {
    return <p className="coding-quiet coding-note">Every event coded on this match, in match time, with a column for each tag type and state.</p>;
  }

  if (block.kind === 'matrix') {
    return (
      <div className="coding-field">
        <label htmlFor={`${id}-by`}>Count by</label>
        <Select
          id={`${id}-by`}
          showSearch={{ optionFilterProp: 'label' }}
          value={block.by}
          onChange={(by) => set({ by })}
          // How each code turned out first (its success rate), then tag types and states.
          options={[
            { label: 'Results', options: [{ value: 'outcome', label: 'Code outcomes' }] },
            { label: 'Tag types', options: types.map((t) => ({ value: `tag:${t.id}`, label: t.plural })) },
            { label: 'States', options: template.states.map((s) => ({ value: `state:${s.id}`, label: s.name })) },
          ]}
        />
      </div>
    );
  }

  if (block.kind === 'codes') {
    const codeSet = codeSets.find((s) => s.id === block.codeSetId);
    const all = codeSet?.codes ?? [];
    return (
      <>
        <div className="coding-field">
          <label htmlFor={`${id}-set`}>Code set</label>
          <Select
            id={`${id}-set`}
            showSearch={{ optionFilterProp: 'label' }}
            value={block.codeSetId}
            onChange={(codeSetId) => set({ codeSetId, codeIds: null })}
            options={codeSets.map((s) => ({ value: s.id, label: s.name }))}
          />
        </div>
        <div className="coding-field">
          <span id={`${id}-shown`}>Codes shown</span>
          <Segmented
            block
            aria-labelledby={`${id}-shown`}
            value={block.codeIds ? 'some' : 'all'}
            onChange={(v) => set({ codeIds: v === 'all' ? null : all.map((c) => c.id) })}
            options={[
              { value: 'all', label: 'All in the set' },
              { value: 'some', label: 'Pick some' },
            ]}
          />
          {block.codeIds && (
            <Checkbox.Group
              className="coding-pick"
              value={block.codeIds}
              // Kept in the set's order, whatever order they're ticked in.
              onChange={(ids) => set({ codeIds: all.filter((c) => ids.includes(c.id)).map((c) => c.id) })}
              options={all.map((c) => ({ value: c.id, label: c.name }))}
            />
          )}
        </div>
        <KeyList keys={template.keys} items={codesOf(block).map((c) => ({ target: `code:${c.id}`, name: c.name }))} />
        {/* The outcomes under the codes, keyed by place (the first of any code's, the second…), so a success
            is always the same key. Coding the next event fills one in for a pass or a kick. */}
        {codesOf(block).some((c) => asksOf(c).outcome) && (
          <KeyList
            label="Outcome keys"
            keys={template.keys}
            items={Array.from({ length: OUTCOME_KEYS }, (_, i) => ({ target: `outcome:${i}`, name: `${places[i] ?? i + 1} outcome` }))}
          />
        )}
      </>
    );
  }

  // Tags: one tag type, and not one another Tags block on the page already shows (that one says which).
  const others = template.pages.find((p) => p.id === pageId)?.blocks.filter((b) => b.kind === 'tags' && b.id !== block.id && b.tagTypeId) ?? [];
  const takenBy = (typeId) => others.find((b) => b.tagTypeId === typeId);
  const shown = tags
    .filter((t) => t.typeId === block.tagTypeId)
    .sort((a, b) => tagName(a).localeCompare(tagName(b)))
    .map((t) => ({ target: `tag:${t.id}`, name: tagName(t) }));
  const pluralOf = (typeId) => types.find((t) => t.id === typeId)?.plural;
  return (
    <>
      <div className="coding-field">
        <label htmlFor={`${id}-type`}>Tag type</label>
        <Select
          id={`${id}-type`}
          showSearch={{ optionFilterProp: 'label' }}
          placeholder="Choose the tag type to show"
          value={block.tagTypeId ?? undefined}
          // Named after its tag type, until it's named something else.
          onChange={(tagTypeId) => set({ tagTypeId, ...(['Tags', pluralOf(block.tagTypeId)].includes(block.name) && { name: pluralOf(tagTypeId) }) })}
          options={types.map((t) => ({ value: t.id, label: t.plural, disabled: Boolean(takenBy(t.id)), takenBy: takenBy(t.id)?.name }))}
          optionRender={(o) => (
            <span className="coding-option">
              <span>{o.label}</span>
              {o.data.takenBy && <span className="coding-quiet">In {o.data.takenBy}</span>}
            </span>
          )}
        />
        <p className="coding-quiet coding-note">One tag type for each Tags block. For players and teams, add a block for each.</p>
      </div>
      {shown.length > 0 && <KeyList keys={template.keys} items={shown} />}
    </>
  );
}

/** Each button's key: focus one and press the key, Backspace to clear it. A key moves from whatever had it. */
function KeyList({ keys, items, label = 'Keys' }) {
  const id = useId();
  return (
    <div className="coding-field">
      <span id={id}>{label}</span>
      <ul className="coding-keys" aria-labelledby={id}>
        {items.map((item) => (
          <li key={item.target}>
            <span className="coding-ellipsis">{item.name}</span>
            <KeyField target={item.target} value={keys[item.target]} label={item.name} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One button's key, as a key cap. Focused, it waits for the key to use. */
export function KeyField({ target, value, label }) {
  const [listening, setListening] = useState(false);
  const [problem, setProblem] = useState(null);
  return (
    <input
      readOnly
      className="coding-keyfield"
      data-listening={listening || undefined}
      data-problem={problem ? true : undefined}
      aria-label={`Key for ${label}`}
      title={problem ?? undefined}
      value={listening ? (problem ?? 'Press a key') : (value?.toUpperCase() ?? '')}
      placeholder="—"
      onFocus={() => setListening(true)}
      onBlur={() => {
        setListening(false);
        setProblem(null);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Tab' || e.metaKey || e.ctrlKey || e.altKey) return;
        e.preventDefault();
        e.stopPropagation();
        const key = e.key.toLowerCase();
        if (key === 'escape' || key === 'enter') return e.currentTarget.blur();
        if (key === 'backspace' || key === 'delete') return templateStore.setKey(target, null);
        if (!canBeKey(key)) return setProblem(playerKeys.includes(key) ? 'The player uses it' : 'A letter or digit');
        setProblem(null);
        templateStore.setKey(target, key);
        e.currentTarget.blur();
      }}
    />
  );
}
