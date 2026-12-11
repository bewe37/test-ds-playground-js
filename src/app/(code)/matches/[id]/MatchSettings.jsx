'use client';

import { useId, useMemo, useState } from 'react';
import { DeleteOutlined } from '@ant-design/icons';
import { Button, DatePicker, Input, message, Result, Select, theme as antdTheme } from 'antd';
import dayjs from 'dayjs';
import { useRouter } from 'next/navigation';
import { useConfirm } from '../../../../components/ConfirmDialog';
import { SectionCard, useDraft, useUnsavedChanges } from '../../../../components/SectionCard';
import { InputField } from '../../../../components/InputField';
import { notifyNextPage, useDatasets, useNotice } from '../../../../data/datasetsStore';
import { matchStore, useMatch } from '../../../../data/matches';
import { tagName, useTags } from '../../../../data/tags';
import { AppFrame, SETTINGS_WIDTH } from '../../AppFrame';
import { MatchPagePreview } from '../../datasets/new/MatchPagePreview';
import { SessionContext, sessionWords } from '../../datasets/new/wizardData';
import { wizardVars } from '../../datasets/new/wizardVars';
import '../../datasets/new/wizard.css';

// A match's Settings (from its More menu, Edit), as every settings page is: titled, Delete at the end of
// the title's line, then its cards, each kept when its Save is pressed (Cancel puts it back as it was
// saved); leaving with changes unsaved asks first. Here one card holds the match's whole setup, edited
// with Create match's own fields: its name, the dataset it's coded in, when it's played, its video, then
// the rest from its dataset (MatchPagePreview, with real pickers).
// A sample match was never created here, so it has no dataset of its own: it's taken to be in the first
// dataset of its sport (rugby), its teams found on its page by their names.

/** @param {{ id: string }} props */
export function MatchSettings({ id }) {
  const { token } = antdTheme.useToken();
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  useNotice(toast);
  const match = useMatch(id);
  const datasets = useDatasets();
  const { tags } = useTags();
  // Deleted from here, on the way back to the list: an empty page until it's there, not "doesn't exist".
  const [leaving, setLeaving] = useState(false);
  const back = () => router.push('/matches');
  const fieldId = useId();

  const dataset = datasets.find((d) => d.id === match?.datasetId) ?? datasets.find((d) => d.type === 'Rugby') ?? datasets[0];
  const words = useMemo(() => sessionWords(dataset?.sessionName ?? 'Match'), [dataset?.sessionName]);
  // The tag with tags under it (teams), whose cards' picks are the match's teams.
  const teamTag = dataset?.matchTags.find((t) => t.parentId === null && dataset.matchTags.some((c) => c.parentId === t.id));

  // The match as saved, in the card's terms: a sample match's teams found among the tags by their names.
  const saved = useMemo(() => {
    if (!match) return null;
    const properties =
      match.properties ??
      Object.fromEntries(
        (teamTag?.slots ?? [])
          .map((slot, i) => [slot.id, tags.find((t) => t.typeId === teamTag.tagTypeId && tagName(t) === match.teams[i])?.id])
          .filter(([, v]) => v),
      );
    return { name: match.name, date: match.date, video: match.video ?? '', properties };
  }, [match, teamTag, tags]);
  const draft = useDraft(saved);
  const value = draft.value;
  const named = Boolean(value?.name.trim());

  const save = () => {
    if (!draft.dirty || !named) return false;
    // The teams, as the Matches table shows them, from the cards' picks.
    const teams = (teamTag?.slots ?? []).map((s) => tags.find((t) => t.id === value.properties[s.id])).filter(Boolean);
    matchStore.update(id, {
      datasetId: dataset.id,
      name: value.name.trim(),
      date: value.date,
      video: value.video.trim() || undefined,
      properties: value.properties,
      ...(teams.length && { teams: teams.map(tagName) }),
    });
    draft.reset();
  };
  const leave = useUnsavedChanges([{ name: words.title, dirty: draft.dirty, save }], { confirm, router });

  if (leaving) return <AppFrame title="Settings" onBack={back} maxWidth={SETTINGS_WIDTH} />;
  if (!match) {
    return (
      <AppFrame onBack={back}>
        <Result
          status="404"
          title={`This ${words.one} doesn’t exist`}
          subTitle="It may have been deleted, or the link is wrong."
          extra={<Button onClick={back}>Back to matches</Button>}
        />
      </AppFrame>
    );
  }

  const change = (part) => draft.set((v) => ({ ...v, ...part }));
  // A pick on the page, with what was picked under a card that changed (another team) taken off.
  const changeValue = (key, picked) =>
    draft.set((v) => {
      const properties = { ...v.properties, [key]: picked };
      for (const k of Object.keys(properties)) if (k.startsWith(`${key}:`)) delete properties[k];
      return { ...v, properties };
    });

  const deleteMatch = () =>
    confirm({
      title: `Delete ${match.name}?`,
      content: 'Its streams, tags and clips are deleted with it. This can’t be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => {
        setLeaving(true);
        notifyNextPage(`${match.name} deleted`);
        router.push('/matches');
        matchStore.remove(id);
      },
    });

  return (
    <AppFrame
      title="Settings"
      onBack={() => leave(back)}
      maxWidth={SETTINGS_WIDTH}
      // Delete at the end of the title's line, as on every settings page.
      actions={
        <Button type="primary" danger icon={<DeleteOutlined />} onClick={deleteMatch}>
          Delete {words.one}
        </Button>
      }
    >
      <SessionContext.Provider value={words}>
        {/* Create match's fields take the theme's type and colours from here, as they do in the flow. */}
        <div className="wizard-embed" style={{ ...wizardVars(token), display: 'flex', flexDirection: 'column', gap: token.margin }}>
          <SectionCard
            title={words.title}
            description="Its name and dataset, when it’s played and its video, then who’s playing, where and in what."
            save={{ dirty: draft.dirty, invalid: !named, onSave: save, onCancel: draft.reset }}
          >
            <div className="wizard-fields">
              <InputField label={`${words.title} name`} htmlFor={`${fieldId}-name`} validateStatus={!named ? 'error' : undefined} help={!named && `Give the ${words.one} a name to save it.`}>
                <Input
                  id={`${fieldId}-name`}
                  value={value.name}
                  status={named ? undefined : 'error'}
                  aria-invalid={!named || undefined}
                  onChange={(e) => change({ name: e.target.value })}
                />
              </InputField>
              <InputField
                label="Dataset"
                htmlFor={`${fieldId}-dataset`}
                tooltip="Its page comes from this dataset, so it stays with the one it was created in."
              >
                <Select id={`${fieldId}-dataset`} disabled value={dataset?.id} options={datasets.map((d) => ({ value: d.id, label: d.name }))} />
              </InputField>
              <InputField label="Date and time" htmlFor={`${fieldId}-date`}>
                <DatePicker
                  id={`${fieldId}-date`}
                  showTime={{ format: 'HH:mm', minuteStep: 5 }}
                  format="MMM D, YYYY HH:mm"
                  allowClear={false}
                  style={{ width: '100%' }}
                  value={dayjs(value.date)}
                  onChange={(date) => date && change({ date: date.format('YYYY-MM-DDTHH:mm') })}
                />
              </InputField>
              <InputField label="Video" htmlFor={`${fieldId}-video`} optional>
                <Input
                  id={`${fieldId}-video`}
                  placeholder="Paste a link to the video"
                  value={value.video}
                  onChange={(e) => change({ video: e.target.value })}
                />
              </InputField>
              {/* Then the rest of its setup, from its dataset: the competition, venue, teams, streams and fields. */}
              {dataset && <MatchPagePreview setup={dataset} form={{ values: value.properties, onChange: changeValue, tags }} />}
            </div>
          </SectionCard>
        </div>
      </SessionContext.Provider>
      {modalHolder}
      {toastHolder}
    </AppFrame>
  );
}
