'use client';

import { useId, useState } from 'react';
import { DeleteOutlined } from '@ant-design/icons';
import { Button, Input, message, Modal, Result, Select, theme as antdTheme } from 'antd';
import { useRouter } from 'next/navigation';
import { SettingsCard } from '../../../../components/SettingsCard';
import { datasetStore, notifyNextPage, useDataset, useNotice } from '../../../../data/datasetsStore';
import { AppFrame } from '../../AppFrame';
import { FieldLabel } from './FieldLabel';
import { SessionStructureCard } from './SessionStructureCard';
import { StreamTaggingCard } from './StreamTaggingCard';
import { TagTypesCard } from './TagTypesCard';

// A dataset's Settings (Code-V1 166:19490): one card per part of it, top to bottom as Figma has them,
// on a column 1199px wide. Every change is kept as it's made, so there's no Save: a field when it's
// left (or Enter), the rest at once. Deleting the dataset asks first, then goes back to the list.

// Figma names Advanced Settings' three fields but not their choices; these stand in until it does.
const advancedFields = [
  {
    key: 'streamTargeting',
    label: 'Stream targeting',
    help: 'Which video streams tagging applies to.',
    options: ['All streams', 'Main broadcast only', 'Chosen per session'],
  },
  {
    key: 'codingType',
    label: 'Active coding type',
    help: 'When the dataset is coded: live during the match, or afterwards from video.',
    options: ['Live', 'Post-match', 'Live and post-match'],
  },
  { key: 'location', label: 'Location', help: 'Where coders record location on the field of play.', options: ['Not recorded', 'Zones', 'Exact position'] },
];

/** A text field that keeps its value when it's left, or on Enter; Esc puts it back. */
function CommitField({ id, value, onCommit, required = false, multiline = false, style }) {
  const [draft, setDraft] = useState(value);
  const [shown, setShown] = useState(value);
  // Changed elsewhere (another tab, Undo): show the new value.
  if (shown !== value) {
    setShown(value);
    setDraft(value);
  }
  const commit = () => {
    const next = draft.trim();
    if (required && !next) return setDraft(value);
    if (next !== value) onCommit(next);
  };
  const props = {
    id,
    value: draft,
    status: required && !draft.trim() ? 'error' : undefined,
    onChange: (e) => setDraft(e.target.value),
    onBlur: commit,
    onKeyDown: (e) => {
      if (e.key === 'Escape') setDraft(value);
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        commit();
      }
    },
    style,
  };
  return multiline ? <Input.TextArea autoSize={{ minRows: 1, maxRows: 6 }} {...props} /> : <Input {...props} />;
}

/** @param {{ id: string }} props */
export function DatasetSettings({ id }) {
  const { token } = antdTheme.useToken();
  const router = useRouter();
  const fieldId = useId();
  const [modal, modalHolder] = Modal.useModal();
  const [toast, toastHolder] = message.useMessage();
  useNotice(toast);
  const dataset = useDataset(id);
  // Deleted from here, on the way back to the list: an empty page until it's there, not "doesn't exist".
  const [leaving, setLeaving] = useState(false);
  const back = () => router.push('/datasets');

  if (leaving) return <AppFrame title="Settings" onBack={back} maxWidth={1199} />;
  if (!dataset) {
    return (
      <AppFrame onBack={back}>
        <Result
          status="404"
          title="This dataset doesn’t exist"
          subTitle="It may have been deleted, or the link is wrong."
          extra={<Button onClick={back}>Back to Datasets</Button>}
        />
      </AppFrame>
    );
  }

  const update = (change) => datasetStore.update(id, change);

  // A tag type in use goes from the structure and stream tagging too, so ask first.
  const deleteTagType = (tagType) => {
    const inStructure = dataset.structure.some((n) => n.tagTypeId === tagType.id);
    const onStreams = dataset.streamTagTypes.includes(tagType.id);
    const remove = () =>
      update((d) => {
        const gone = new Set(d.structure.filter((n) => n.tagTypeId === tagType.id).map((n) => n.id));
        return {
          tagTypes: d.tagTypes.filter((t) => t.id !== tagType.id),
          // Whatever sat under it moves up to where it was.
          structure: d.structure
            .filter((n) => !gone.has(n.id))
            .map((n) => (gone.has(n.parentId) ? { ...n, parentId: d.structure.find((p) => p.id === n.parentId)?.parentId ?? null } : n)),
          streamTagTypes: d.streamTagTypes.filter((t) => t !== tagType.id),
        };
      });
    if (!inStructure && !onStreams) return remove();
    const where = [inStructure && 'the session structure', onStreams && 'stream tagging'].filter(Boolean).join(' and ');
    modal.confirm({
      title: `Delete ${tagType.name}?`,
      content: `It’s used in ${where}, and comes out of there too.`,
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: remove,
    });
  };

  // Removing a tag type from the structure takes what's nested in it too, so ask when there is some.
  const removeNode = (node, nested) => {
    const remove = () => {
      const gone = new Set([node.id]);
      for (let grew = true; grew;) {
        grew = false;
        for (const n of dataset.structure) {
          if (n.parentId && gone.has(n.parentId) && !gone.has(n.id)) {
            gone.add(n.id);
            grew = true;
          }
        }
      }
      update((d) => ({ structure: d.structure.filter((n) => !gone.has(n.id)) }));
    };
    if (!nested) return remove();
    const name = dataset.tagTypes.find((t) => t.id === node.tagTypeId)?.name ?? 'this tag type';
    modal.confirm({
      title: `Remove ${name} from the session?`,
      content: `The ${nested === 1 ? 'tag type' : `${nested} tag types`} inside it come out too.`,
      okText: 'Remove',
      okButtonProps: { danger: true },
      onOk: remove,
    });
  };

  const deleteDataset = () =>
    modal.confirm({
      title: `Delete ${dataset.name}?`,
      content: 'Its tag types, session structure and settings are deleted with it. This can’t be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => {
        setLeaving(true);
        notifyNextPage(`${dataset.name} deleted`);
        router.push('/datasets');
        datasetStore.remove(id);
      },
    });

  return (
    <AppFrame title="Settings" onBack={back} maxWidth={1199}>
      <SettingsCard title="Dataset Name" description="Update the name used to identify this dataset.">
        <CommitField id={`${fieldId}-name`} value={dataset.name} required onCommit={(name) => update({ name })} style={{ width: 360, maxWidth: '100%' }} />
      </SettingsCard>

      <SettingsCard title="Dataset Description" description="Add a short description to explain what this dataset is used for.">
        <CommitField id={`${fieldId}-description`} value={dataset.description} multiline onCommit={(description) => update({ description })} />
      </SettingsCard>

      <TagTypesCard tagTypes={dataset.tagTypes} onChange={(tagTypes) => update({ tagTypes })} onDelete={deleteTagType} />

      <SessionStructureCard tagTypes={dataset.tagTypes} structure={dataset.structure} onChange={(structure) => update({ structure })} onDelete={removeNode} />

      <StreamTaggingCard tagTypes={dataset.tagTypes} value={dataset.streamTagTypes} onChange={(streamTagTypes) => update({ streamTagTypes })} />

      <SettingsCard collapsible title="Advanced Settings" description="Configure additional dataset for stream targeting, coding behavior, and location.">
        {advancedFields.map((field) => (
          <div key={field.key}>
            <FieldLabel htmlFor={`${fieldId}-${field.key}`} help={field.help}>
              {field.label}
            </FieldLabel>
            <Select
              id={`${fieldId}-${field.key}`}
              placeholder="Select"
              style={{ width: '100%' }}
              value={dataset.advanced[field.key]}
              onChange={(value) => update((d) => ({ advanced: { ...d.advanced, [field.key]: value } }))}
              options={field.options.map((o) => ({ value: o, label: o }))}
            />
          </div>
        ))}
      </SettingsCard>

      <SettingsCard
        title="Delete Dataset"
        description="Permanently delete this dataset and its configuration. This action cannot be undone."
        extra={
          <Button type="primary" danger icon={<DeleteOutlined />} onClick={deleteDataset} style={{ marginInlineStart: token.margin }}>
            Delete Dataset
          </Button>
        }
      />
      {modalHolder}
      {toastHolder}
    </AppFrame>
  );
}
