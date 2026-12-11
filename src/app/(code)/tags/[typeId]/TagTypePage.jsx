'use client';

import { useState } from 'react';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Flex, message, Result, Tabs, theme as antdTheme } from 'antd';
import { useRouter } from 'next/navigation';
import { useConfirm } from '../../../../components/ConfirmDialog';
import { SectionCard, useDraft, useUnsavedChanges } from '../../../../components/SectionCard';
import { notifyNextPage, useNotice } from '../../../../data/datasetsStore';
import { TagItemsTable } from '../../../../data/TagItemsTable';
import { tagStore, useTags } from '../../../../data/tags';
import { addDetail, TagTypeDetails, TagTypeNames } from '../../datasets/new/TagTypesStep';
import { wizardVars } from '../../datasets/new/wizardVars';
import { AppFrame, SETTINGS_WIDTH } from '../../AppFrame';
import '../../datasets/new/wizard.css';

// A tag type's page (Figma: Tags · Players · v1), with Back to the Tags page, titled with the type's
// plural, in two tabs:
// - Tags: its tags, searchable and filtered by kind.
// - Settings: where tag types are managed (the one place: a dataset's Settings links here). Its names,
//   and the details kept about each of its tags, each card kept when its Save is pressed, as every
//   settings page's are; Delete at the end of the title's line, asking first when it has tags.

/** @param {{ typeId: string, tab?: 'tags' | 'settings' }} props */
export function TagTypePage({ typeId, tab: initialTab = 'tags' }) {
  const { token } = antdTheme.useToken();
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  useNotice(toast);
  const { types, tags } = useTags();
  const type = types.find((t) => t.id === typeId);
  const [tab, setTab] = useState(initialTab);
  // Deleted from here, on the way back to Tags: an empty page until it's there, not "doesn't exist".
  const [leaving, setLeaving] = useState(false);
  const back = () => router.push('/tags');

  // Settings: each card's draft, against what's saved.
  const names = useDraft(type && { name: type.name, plural: type.plural, filteredBy: type.filteredBy ?? null });
  const details = useDraft(type?.details);
  const named = Boolean(names.value?.name.trim() && names.value?.plural.trim());
  const saveNames = () => {
    if (!names.dirty || !named) return false;
    tagStore.updateType(typeId, { ...names.value, name: names.value.name.trim(), plural: names.value.plural.trim() });
    names.reset();
  };
  // A detail with no name isn't kept: it's dropped as the card's saved.
  const saveDetails = () => {
    if (!details.dirty) return false;
    tagStore.updateType(typeId, { details: details.value.filter((d) => d.name.trim()).map((d) => ({ ...d, name: d.name.trim() })) });
    details.reset();
  };
  const leave = useUnsavedChanges(
    [
      { name: 'Tag type', dirty: names.dirty, save: saveNames },
      { name: 'Details', dirty: details.dirty, save: saveDetails },
    ],
    { confirm, router },
  );

  if (leaving) return <AppFrame onBack={back} />;
  if (!type) {
    return (
      <AppFrame onBack={back}>
        <Result
          status="404"
          title="This tag type doesn’t exist"
          subTitle="It may have been deleted, or the link is wrong."
          extra={<Button onClick={back}>Back to tags</Button>}
        />
      </AppFrame>
    );
  }

  const count = tags.filter((t) => t.typeId === typeId).length;
  const remove = () => {
    const go = () => {
      setLeaving(true);
      tagStore.removeType(typeId);
      notifyNextPage(`${type.plural} deleted`);
      back();
    };
    if (!count) return go();
    confirm({
      title: `Delete ${type.plural}?`,
      content: `Its ${count} ${count === 1 ? type.name.toLowerCase() : type.plural.toLowerCase()} ${count === 1 ? 'is' : 'are'} deleted with it, and come off every match they’re on. This can’t be undone.`,
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: go,
    });
  };

  return (
    <AppFrame
      title={type.plural}
      onBack={() => leave(back)}
      // A settings page's width, as a dataset's, a match's or a tag's: on both tabs, so the title, tabs and
      // Delete don't jump sideways between them. The tags table fits it (a name, a few details, Matches).
      maxWidth={SETTINGS_WIDTH}
      // Delete at the end of the title's line, as on every settings page: on its Settings.
      actions={
        tab === 'settings' && (
          <Button type="primary" danger icon={<DeleteOutlined />} onClick={remove}>
            Delete tag type
          </Button>
        )
      }
    >
      <Tabs
        activeKey={tab}
        onChange={setTab}
        items={[
          {
            key: 'tags',
            label: 'Tags',
            // The search row 16px above the table, as the shell sets it off on every other list page.
            children: (
              <Flex vertical gap={token.margin}>
                <TagItemsTable typeId={typeId} />
              </Flex>
            ),
          },
          {
            key: 'settings',
            label: 'Settings',
            children: (
              // The new-dataset flow's editors take the theme's type and colours from here, as they do there.
              <div className="wizard-embed section-stack" style={wizardVars(token)}>
                <SectionCard
                  title="Tag type"
                  description="What one of its tags is called, and many, and the tag type that narrows it."
                  save={{ dirty: names.dirty, invalid: !named, onSave: saveNames, onCancel: names.reset }}
                >
                  <TagTypeNames tagType={{ ...type, ...names.value }} tagTypes={types} onChange={(part) => names.set((n) => ({ ...n, ...part }))} />
                </SectionCard>
                <SectionCard
                  title="Details"
                  description={`What’s kept about each ${type.name.toLowerCase()}, like a name. Those in the table are columns on its Tags.`}
                  extra={
                    <Button icon={<PlusOutlined />} onClick={() => details.set((list) => addDetail({ details: list }).details)}>
                      Add detail
                    </Button>
                  }
                  save={{ dirty: details.dirty, onSave: saveDetails, onCancel: details.reset }}
                >
                  <TagTypeDetails bare tagType={{ ...type, details: details.value }} onChange={(part) => details.set(part.details)} />
                </SectionCard>
              </div>
            ),
          },
        ]}
      />
      {modalHolder}
      {toastHolder}
    </AppFrame>
  );
}
