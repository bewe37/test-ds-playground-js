'use client';

import { useState } from 'react';
import { DeleteOutlined, HolderOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Flex, Select, Typography, theme as antdTheme } from 'antd';
import { SettingsCard } from '../../../../components/SettingsCard';
import { Tip } from '../../../../components/Tip';

// Stream Tagging (Dataset Settings, 166:19490): the tag types that can go straight onto a video stream,
// in the order they're offered while tagging. Each row: a handle to drag it up or down (or, focused,
// the arrow keys), the tag type, and Remove. Add Stream Links adds the next tag type not yet listed.

/**
 * @param {object} props
 * @param {import('../../../../data/datasetsSeed').TagType[]} props.tagTypes
 * @param {string[]} props.value Tag type ids, in order.
 * @param {(value: string[]) => void} props.onChange
 */
export function StreamTaggingCard({ tagTypes, value, onChange }) {
  const { token } = antdTheme.useToken();
  const [dragging, setDragging] = useState(/** @type {number | null} */ (null));
  const [over, setOver] = useState(/** @type {number | null} */ (null));

  const nameOf = (id) => tagTypes.find((t) => t.id === id)?.name ?? 'Tag type';
  const unused = tagTypes.filter((t) => !value.includes(t.id));
  const move = (from, to) => {
    if (to < 0 || to >= value.length || from === to) return;
    const next = [...value];
    next.splice(to, 0, next.splice(from, 1)[0]);
    onChange(next);
  };

  return (
    <SettingsCard
      title="Stream Tagging"
      description="Choose which Tag Types can be applied directly to video streams and set the order they appear while tagging."
    >
      <Button icon={<PlusOutlined />} style={{ alignSelf: 'flex-start' }} disabled={!unused.length} onClick={() => onChange([...value, unused[0].id])}>
        Add Stream Links
      </Button>
      {value.length ? (
        <ol style={{ display: 'flex', flexDirection: 'column', gap: token.marginXS, margin: 0, padding: 0, listStyle: 'none' }}>
          {value.map((id, i) => (
            <li
              key={id}
              onDragOver={(e) => {
                if (dragging === null) return;
                e.preventDefault();
                setOver(i);
              }}
              onDrop={(e) => {
                e.preventDefault();
                move(dragging, i);
                setDragging(null);
                setOver(null);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: token.marginXS,
                opacity: dragging === i ? 0.5 : 1,
                // Where it'll land: a line along the edge it'll go in at.
                boxShadow: over === i && dragging !== null && dragging !== i ? `0 ${dragging < i ? 2 : -2}px 0 ${token.colorPrimary}` : undefined,
                borderRadius: token.borderRadius,
              }}
            >
              <Tip title="Drag to reorder">
                <Button
                  type="text"
                  icon={<HolderOutlined />}
                  aria-label={`Move ${nameOf(id)}: drag, or use the up and down arrow keys`}
                  draggable
                  style={{ cursor: 'grab' }}
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    setDragging(i);
                  }}
                  onDragEnd={() => {
                    setDragging(null);
                    setOver(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
                    e.preventDefault();
                    move(i, e.key === 'ArrowUp' ? i - 1 : i + 1);
                  }}
                />
              </Tip>
              <Select
                aria-label={`Stream tag ${i + 1}`}
                style={{ flex: 1, minWidth: 0 }}
                value={id}
                onChange={(next) => onChange(value.map((v) => (v === id ? next : v)))}
                options={tagTypes.map((t) => ({ value: t.id, label: t.name, disabled: t.id !== id && value.includes(t.id) }))}
              />
              <Tip title="Remove">
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  aria-label={`Remove ${nameOf(id)}`}
                  onClick={() => onChange(value.filter((v) => v !== id))}
                />
              </Tip>
            </li>
          ))}
        </ol>
      ) : (
        <Typography.Text type="secondary">No tag types go straight onto streams yet.</Typography.Text>
      )}
    </SettingsCard>
  );
}
