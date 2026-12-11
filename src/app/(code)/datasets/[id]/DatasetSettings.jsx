'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { DeleteOutlined } from '@ant-design/icons';
import { Button, message, Result, theme as antdTheme } from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useConfirm } from '../../../../components/ConfirmDialog';
import { SectionCard, useDraft, useUnsavedChanges } from '../../../../components/SectionCard';
import { datasetStore, notifyNextPage, useDataset, useNotice } from '../../../../data/datasetsStore';
import { useTags } from '../../../../data/tags';
import { AppFrame, SETTINGS_WIDTH } from '../../AppFrame';
import { AdvancedStep } from '../new/AdvancedStep';
import { BasicsStep } from '../new/BasicsStep';
import { MatchPropertiesStep } from '../new/MatchPropertiesStep';
import { fieldLayouts, SessionContext, sessionWords, useSession } from '../new/wizardData';
import { wizardVars } from '../new/wizardVars';
import '../new/wizard.css';

// A dataset's Settings (Code-V1 166:19490), as every settings page is: titled, Delete at the end of the
// title's line, then one card per part of it, on a column 1199px wide, each edited with the new-dataset
// flow's own editor, one under another in the order the flow sets them up: Basic information (name,
// sessions, description, field), its sessions' tags, stream tags and fields, then Advanced. Each card keeps its changes until
// its Save is pressed (Cancel puts it back as it was saved); Ctrl/⌘+S saves them all, and leaving with any
// unsaved asks first. Tag types are shared by every dataset and managed in Tags: the tags and stream tags
// cards pick from all of them, and link there.
// Deleting the dataset asks, then goes back to the list.

/** A link to Tags, where tag types are managed: the theme’s links are the text’s colour, so a light underline says it’s one. */
function TagsLink() {
  const { token } = antdTheme.useToken();
  return (
    <Link href="/tags" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3, textDecorationColor: token.colorBorder }}>
      Tags
    </Link>
  );
}

/** The session properties' cards' Save, by part (tags, streams, fields): for PropertiesCard to find its own. */
const PartSave = createContext({});

/** One part of a session's properties (Tags, Stream tags, Fields) as a card, named for the session, with its own Save. */
function PropertiesCard({ part, title, hint, action, children }) {
  const session = useSession();
  const save = useContext(PartSave)[part];
  const titles = { tags: `${session.title} tags`, streams: 'Stream tags', fields: `${session.title} fields` };
  // The tag cards say where their tag types come from, and link there.
  const descriptions = {
    tags: (
      <>
        Picked from the tag types in <TagsLink />. Put one under another to link them, like players under a team.
      </>
    ),
    streams: (
      <>
        Picked for each video stream, like the camera angle, from the tag types in <TagsLink />.
      </>
    ),
  };
  return (
    <SectionCard title={titles[part] ?? title} description={descriptions[part] ?? hint} extra={action} save={save}>
      {children}
    </SectionCard>
  );
}

/** A card's Save from its draft: kept by `commit`, dropped by Cancel. */
const saveOf = (draft, commit, invalid = false) => ({
  dirty: draft.dirty,
  invalid,
  onSave: () => {
    if (!draft.dirty || invalid) return false;
    commit(draft.value);
    draft.reset();
  },
  onCancel: draft.reset,
});

/** @param {{ id: string }} props */
export function DatasetSettings({ id }) {
  const { token } = antdTheme.useToken();
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  useNotice(toast);
  const dataset = useDataset(id);
  // Deleted from here, on the way back to the list: an empty page until it's there, not "doesn't exist".
  const [leaving, setLeaving] = useState(false);
  // Every tag type, shared by every dataset: the ones its sessions can tag.
  const { types: tagTypes } = useTags();
  // What's open: the tag picked in the tree, the stream tags and fields opened.
  const [selectedTag, setSelectedTag] = useState(() => dataset?.matchTags[0]?.id ?? null);
  const [openRows, setOpenRows] = useState({});
  const back = () => router.push('/datasets');
  // One object per session name, so the editors memoized on it only re-render when it changes.
  const words = useMemo(() => sessionWords(dataset?.sessionName ?? ''), [dataset?.sessionName]);
  const toggleRow = useCallback((row) => setOpenRows((rows) => ({ ...rows, [row]: !rows[row] })), []);

  // Each card's draft, against what's saved.
  const basics = useDraft(dataset && { name: dataset.name, sessionName: dataset.sessionName, description: dataset.description, field: dataset.field });
  const matchTags = useDraft(dataset?.matchTags);
  const streamTags = useDraft(dataset?.streamTags);
  const fields = useDraft(dataset?.fields);
  const advanced = useDraft(dataset?.advanced);

  const update = (change) => datasetStore.update(id, change);
  const basicsInvalid = !basics.value?.name.trim() || !basics.value?.sessionName.trim();
  const saves = {
    basics: saveOf(
      basics,
      (b) =>
        update({
          ...b,
          name: b.name.trim(),
          sessionName: b.sessionName.trim(),
          // The field it's coded on is its sport in the Datasets table too.
          ...(b.field && { type: fieldLayouts.find((f) => f.value === b.field)?.label ?? dataset.type }),
        }),
      basicsInvalid,
    ),
    tags: saveOf(matchTags, (next) => update({ matchTags: next })),
    streams: saveOf(streamTags, (next) => update({ streamTags: next })),
    fields: saveOf(fields, (next) => update({ fields: next })),
    advanced: saveOf(advanced, (next) => update({ advanced: next })),
  };
  const leave = useUnsavedChanges(
    [
      { name: 'Basic information', ...saves.basics },
      { name: `${words.title} tags`, ...saves.tags },
      { name: 'Stream tags', ...saves.streams },
      { name: `${words.title} fields`, ...saves.fields },
      { name: 'Advanced settings', ...saves.advanced },
    ].map((c) => ({ name: c.name, dirty: c.dirty, save: c.onSave })),
    { confirm, router },
  );

  if (leaving) return <AppFrame title="Settings" onBack={back} maxWidth={SETTINGS_WIDTH} />;
  if (!dataset) {
    return (
      <AppFrame onBack={back}>
        <Result
          status="404"
          title="This dataset doesn’t exist"
          subTitle="It may have been deleted, or the link is wrong."
          extra={<Button onClick={back}>Back to datasets</Button>}
        />
      </AppFrame>
    );
  }

  const deleteDataset = () =>
    confirm({
      title: `Delete ${dataset.name}?`,
      content: 'Its tag types, sessions’ setup and settings are deleted with it. This can’t be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => {
        setLeaving(true);
        notifyNextPage(`${dataset.name} deleted`);
        router.push('/datasets');
        datasetStore.remove(id);
      },
    });

  // The session properties as their cards have them (each its own draft), for the one editor that draws all three.
  // Its tags pick from every tag type, so one created in Tags is here to use.
  const properties = { ...dataset, tagTypes, matchTags: matchTags.value, streamTags: streamTags.value, fields: fields.value };
  const changeProperties = (change) => {
    if ('matchTags' in change) matchTags.set(change.matchTags);
    if ('streamTags' in change) streamTags.set(change.streamTags);
    if ('fields' in change) fields.set(change.fields);
  };
  // Some of the session properties' cards, for a tab.
  const propertiesStep = (parts) => (
    <MatchPropertiesStep
      parts={parts}
      setup={properties}
      onChange={changeProperties}
      selectedId={selectedTag}
      onSelect={setSelectedTag}
      openRows={openRows}
      onToggleRow={toggleRow}
      Section={PropertiesCard}
      confirmDelete={(options) => confirm({ ...options, okText: 'Delete', okButtonProps: { danger: true } })}
    />
  );

  return (
    <AppFrame
      title="Settings"
      onBack={() => leave(back)}
      maxWidth={SETTINGS_WIDTH}
      // Delete at the end of the title's line, as on every settings page.
      actions={
        <Button type="primary" danger icon={<DeleteOutlined />} onClick={deleteDataset}>
          Delete dataset
        </Button>
      }
    >
      <SessionContext.Provider value={words}>
        <PartSave.Provider value={saves}>
          {/* The flow's editors take the theme's type and colours from here, as they do in the flow. */}
          <div className="wizard-embed" style={wizardVars(token)}>
            {/* Every card on one page, in the order the flow sets them up, 16px apart. */}
            <div className="section-stack">
              <SectionCard title="Basic information" description="Its name, what its sessions are called, and the field they’re coded on." save={saves.basics}>
                <div className="section-form">
                  <BasicsStep bare basics={basics.value} showErrors onChange={(part) => basics.set((b) => ({ ...b, ...part }))} />
                </div>
              </SectionCard>
              {propertiesStep(['tags', 'streams', 'fields'])}
              <SectionCard title="Advanced settings" description="How the dataset behaves once it’s in use." save={saves.advanced}>
                <div className="section-form">
                  <AdvancedStep bare advanced={advanced.value} onChange={advanced.set} />
                </div>
              </SectionCard>
            </div>
          </div>
        </PartSave.Provider>
      </SessionContext.Provider>
      {modalHolder}
      {toastHolder}
    </AppFrame>
  );
}
