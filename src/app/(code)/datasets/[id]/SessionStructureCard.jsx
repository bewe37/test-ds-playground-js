'use client';

import { useId, useState } from 'react';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Flex, InputNumber, Segmented, Select, Typography, theme as antdTheme } from 'antd';
import { SettingsCard } from '../../../../components/SettingsCard';
import { StructureTree } from '../../../../components/StructureTree';
import { FieldLabel } from './FieldLabel';

// Session Structure (Dataset Settings, 166:19490): which tag types a session has, how many of each, and
// what each belongs to, as a tree beside a 320px editor. Add Tag Type shows a New Tag Type row where it
// will go and the editor to fill in; a row opens the editor for itself. Cancel or Add (or Save) close it.

const ROOT = 'session';
const newId = () => `s-${Math.random().toString(36).slice(2, 8)}`;

/** "Exactly 2", or "0–15/team" when it's per parent. */
export function countLabel(count, parentName) {
  if (count.mode === 'exact') return `Exactly ${count.min}`;
  return `${count.min}–${count.max}${parentName ? `/${parentName.toLowerCase()}` : ''}`;
}

/**
 * @param {object} props
 * @param {import('../../../../data/datasetsSeed').TagType[]} props.tagTypes
 * @param {import('../../../../data/datasetsSeed').StructureNode[]} props.structure
 * @param {(structure: import('../../../../data/datasetsSeed').StructureNode[]) => void} props.onChange
 * @param {(node: import('../../../../data/datasetsSeed').StructureNode, nested: number) => void} props.onDelete
 */
export function SessionStructureCard({ tagTypes, structure, onChange, onDelete }) {
  const { token } = antdTheme.useToken();
  const formId = useId();
  // What the editor holds: a node being added (id not in the structure yet) or one being changed.
  const [draft, setDraft] = useState(/** @type {import('../../../../data/datasetsSeed').StructureNode & { isNew?: boolean } | null} */ (null));

  const nameOf = (tagTypeId) => tagTypes.find((t) => t.id === tagTypeId)?.name;
  const byId = new Map(structure.map((n) => [n.id, n]));
  const nodes = draft?.isNew ? [...structure, draft] : structure.map((n) => (n.id === draft?.id ? draft : n));

  const items = nodes.map((node) => {
    const parent = node.parentId && nodes.find((n) => n.id === node.parentId);
    const name = nameOf(node.tagTypeId);
    return {
      id: node.id,
      parentId: node.parentId,
      name,
      label: name ?? 'New Tag Type',
      meta: node.tagTypeId ? countLabel(node.count, parent && nameOf(parent.tagTypeId)) : undefined,
      pending: node.isNew,
    };
  });

  // A node can't belong to itself or anything inside it.
  const inside = (id) => {
    const out = new Set([id]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const n of structure) {
        if (n.parentId && out.has(n.parentId) && !out.has(n.id)) {
          out.add(n.id);
          grew = true;
        }
      }
    }
    return out;
  };
  const blocked = draft ? inside(draft.id) : new Set();
  const used = new Set(structure.filter((n) => n.id !== draft?.id).map((n) => n.tagTypeId));

  const set = (change) => setDraft((d) => ({ ...d, ...change }));
  const setCount = (change) => setDraft((d) => ({ ...d, count: { ...d.count, ...change } }));
  const valid =
    draft && draft.tagTypeId && (draft.count.mode === 'exact' ? draft.count.min >= 1 : draft.count.min >= 0 && draft.count.max >= Math.max(1, draft.count.min));

  const commit = () => {
    if (!valid) return;
    const { isNew, ...node } = draft;
    const saved = node.count.mode === 'exact' ? { ...node, count: { ...node.count, max: node.count.min } } : node;
    onChange(isNew ? [...structure, saved] : structure.map((n) => (n.id === saved.id ? saved : n)));
    setDraft(null);
  };

  const remove = (item) => {
    const node = byId.get(item.id);
    if (draft?.id === node.id) setDraft(null);
    onDelete(node, inside(node.id).size - 1);
  };

  return (
    <SettingsCard title="Session Structure" description="Manage which Tag Types are used in each session and how they relate to one another.">
      <Button
        icon={<PlusOutlined />}
        style={{ alignSelf: 'flex-start' }}
        disabled={draft?.isNew}
        onClick={() => setDraft({ id: newId(), tagTypeId: undefined, parentId: null, count: { mode: 'exact', min: 1, max: 1 }, isNew: true })}
      >
        Add Tag Type
      </Button>
      <Flex gap={token.padding} align="flex-start">
        <div style={{ flex: 1, minWidth: 0 }}>
          <StructureTree
            label="Session structure"
            rootLabel="Session"
            items={items}
            selectedId={draft?.id}
            onSelect={(id) => setDraft({ ...byId.get(id) })}
            menuItems={() => [
              { key: 'edit', icon: <EditOutlined />, label: 'Edit' },
              { type: 'divider' },
              { key: 'delete', icon: <DeleteOutlined />, label: 'Remove', danger: true },
            ]}
            onMenuClick={(key, item) => (key === 'edit' ? setDraft({ ...byId.get(item.id) }) : remove(item))}
          />
        </div>

        {/* Figma's 320px editor beside the tree. Empty until a row or Add Tag Type opens it. */}
        <section
          aria-label={draft ? (draft.isNew ? 'Add a tag type to the session' : `Edit ${nameOf(draft.tagTypeId)}`) : 'Tag type details'}
          style={{
            flex: '0 0 320px',
            display: 'flex',
            flexDirection: 'column',
            gap: token.marginSM,
            padding: `${token.paddingSM}px ${token.padding}px`,
            border: `${token.lineWidth}px solid ${token.colorBorderSecondary}`,
            borderRadius: token.borderRadius,
          }}
        >
          {draft ? (
            <>
              <div>
                <FieldLabel htmlFor={`${formId}-type`} help="The category this part of the session records.">
                  Tag Type
                </FieldLabel>
                <Select
                  id={`${formId}-type`}
                  placeholder="Select"
                  style={{ width: '100%' }}
                  value={draft.tagTypeId}
                  onChange={(tagTypeId) => set({ tagTypeId })}
                  options={tagTypes.map((t) => ({ value: t.id, label: t.name, disabled: used.has(t.id) }))}
                />
              </div>
              <div>
                <FieldLabel help="Exactly a number of them, or any number in a range.">Count</FieldLabel>
                <Segmented
                  block
                  aria-label="Count"
                  options={[
                    { value: 'exact', label: 'Exactly' },
                    { value: 'range', label: 'Range' },
                  ]}
                  value={draft.count.mode}
                  onChange={(mode) => setCount({ mode })}
                />
              </div>
              {draft.count.mode === 'exact' ? (
                <div>
                  <FieldLabel htmlFor={`${formId}-number`} help="How many every session has.">
                    Number
                  </FieldLabel>
                  <InputNumber
                    id={`${formId}-number`}
                    min={1}
                    precision={0}
                    style={{ width: '100%' }}
                    value={draft.count.min}
                    onChange={(min) => setCount({ min: min ?? 0 })}
                  />
                </div>
              ) : (
                <Flex gap={token.marginSM}>
                  <div style={{ flex: 1 }}>
                    <FieldLabel htmlFor={`${formId}-min`} help="The fewest a session can have.">
                      Minimum
                    </FieldLabel>
                    <InputNumber
                      id={`${formId}-min`}
                      min={0}
                      precision={0}
                      style={{ width: '100%' }}
                      value={draft.count.min}
                      onChange={(min) => setCount({ min: min ?? 0 })}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <FieldLabel htmlFor={`${formId}-max`} help="The most a session can have.">
                      Maximum
                    </FieldLabel>
                    <InputNumber
                      id={`${formId}-max`}
                      min={Math.max(1, draft.count.min)}
                      precision={0}
                      style={{ width: '100%' }}
                      value={draft.count.max}
                      status={draft.count.max < draft.count.min ? 'error' : undefined}
                      onChange={(max) => setCount({ max: max ?? 0 })}
                    />
                  </div>
                </Flex>
              )}
              <div>
                <FieldLabel htmlFor={`${formId}-parent`} help="What it sits under: the session itself, or another tag type in it.">
                  Belongs to
                </FieldLabel>
                <Select
                  id={`${formId}-parent`}
                  style={{ width: '100%' }}
                  value={draft.parentId ?? ROOT}
                  onChange={(value) => set({ parentId: value === ROOT ? null : value })}
                  options={[
                    { value: ROOT, label: 'Session' },
                    ...structure.filter((n) => !blocked.has(n.id)).map((n) => ({ value: n.id, label: nameOf(n.tagTypeId) ?? 'Untitled' })),
                  ]}
                />
              </div>
              <Flex gap={token.marginXS} justify="flex-end">
                <Button onClick={() => setDraft(null)}>Cancel</Button>
                <Button type="primary" disabled={!valid} onClick={commit}>
                  {draft.isNew ? 'Add' : 'Save'}
                </Button>
              </Flex>
            </>
          ) : (
            <Typography.Text type="secondary" style={{ paddingBlock: token.paddingXS }}>
              Select a tag type in the structure to change it, or add one.
            </Typography.Text>
          )}
        </section>
      </Flex>
    </SettingsCard>
  );
}
