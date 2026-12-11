'use client';

import { useState } from 'react';
import { DeleteOutlined } from '@ant-design/icons';
import { Button, message, Result } from 'antd';
import { useRouter } from 'next/navigation';
import { useConfirm } from '../../../../../components/ConfirmDialog';
import { SectionCard, useUnsavedChanges } from '../../../../../components/SectionCard';
import { notifyNextPage, useNotice } from '../../../../../data/datasetsStore';
import { deleteTag, TagFields } from '../../../../../data/TagFields';
import { tagName, tagStore, tagTypeHref, useTags } from '../../../../../data/tags';
import { AppFrame, SETTINGS_WIDTH } from '../../../AppFrame';

// A tag's page (Figma: Tags · Player · v1): titled with its name, Delete at the end of that line. Its
// properties in a card, kept when its Save is pressed (Cancel puts them back as they were saved), as every
// settings page's cards are; leaving with changes unsaved asks first. Delete says how often it's been coded
// and asks first when it has, then goes back to its type.

/** @param {{ typeId: string, tagId: string }} props */
export function TagPage({ typeId, tagId }) {
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  useNotice(toast);
  const { types, tags } = useTags();
  const type = types.find((t) => t.id === typeId);
  const tag = tags.find((t) => t.id === tagId && t.typeId === typeId);
  // Changes not saved yet.
  const [edits, setEdits] = useState(null);
  // Deleted from here, on the way back to its type: an empty page until it's there, not "doesn't exist".
  const [leaving, setLeaving] = useState(false);
  const back = () => router.push(tagTypeHref(typeId));

  const values = { ...tag?.values, ...edits };
  const dirty = Boolean(tag && edits) && Object.entries(edits).some(([k, v]) => (v ?? null) !== (tag.values[k] ?? null));
  const named = Boolean(String(values.name ?? '').trim());
  const save = () => {
    if (!dirty || !named) return false;
    tagStore.update(tag.id, { ...edits, name: values.name.trim() });
    setEdits(null);
  };
  const leave = useUnsavedChanges([{ name: 'Properties', dirty, save }], { confirm, router });

  if (leaving) return <AppFrame onBack={back} />;
  if (!type || !tag) {
    return (
      <AppFrame onBack={back}>
        <Result
          status="404"
          title="This tag doesn’t exist"
          subTitle="It may have been deleted, or the link is wrong."
          extra={<Button onClick={back}>Back</Button>}
        />
      </AppFrame>
    );
  }

  const remove = () =>
    deleteTag(confirm, tag, () => {
      setLeaving(true);
      tagStore.remove(tag.id);
      notifyNextPage(`${tagName(tag)} deleted`);
      back();
    });
  const one = type.name.toLowerCase();

  return (
    <AppFrame
      title={tagName(tag)}
      onBack={() => leave(back)}
      maxWidth={SETTINGS_WIDTH}
      // Delete at the end of the title's line; how often it's been coded is in its confirmation.
      actions={
        <Button type="primary" danger icon={<DeleteOutlined />} onClick={remove}>
          Delete {one}
        </Button>
      }
    >
      <SectionCard title="Properties" save={{ dirty, invalid: !named, onSave: save, onCancel: () => setEdits(null) }}>
        <TagFields type={type} values={values} tags={tags} showErrors onEnter={save} onChange={(part) => setEdits((e) => ({ ...e, ...part }))} />
      </SectionCard>
      {modalHolder}
      {toastHolder}
    </AppFrame>
  );
}
