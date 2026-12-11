'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import { Button, DatePicker, Input, Select, theme as antdTheme } from 'antd';
import { InputField } from '../../../../components/InputField';
import dayjs from 'dayjs';
import { useRouter } from 'next/navigation';
import { useConfirm } from '../../../../components/ConfirmDialog';
import { Tooltip } from '../../../../components/Tooltip';
import { notifyNextPage, useDatasets } from '../../../../data/datasetsStore';
import { matchStore } from '../../../../data/matches';
import { tagName, useTags } from '../../../../data/tags';
import { MatchPagePreview } from '../../datasets/new/MatchPagePreview';
import { SessionContext, sessionWords } from '../../datasets/new/wizardData';
import { wizardVars } from '../../datasets/new/wizardVars';
import '../../datasets/new/wizard.css';

// Creating a match (Paper: New match · 1 Basics, 2 Match page): the new-dataset flow's focused page, no
// sidebar, one step at a time, Back and Continue under the content.
// 1. Which dataset it's coded in (that decides everything on its page), when it's played, and its video
//    (or none yet).
// 2. Its page, filled in: the very page the dataset's setup previews (MatchPagePreview), now with real
//    pickers: competition and venue, each team with its players and coach, the streams' angles, the
//    typed-in fields. Its name comes from the teams picked ("Home vs Away") until it's typed over.
// Create match puts it at the top of Matches, with a toast saying so. Closing asks first once something's
// been entered.

const matchDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export function NewMatchWizard() {
  const router = useRouter();
  const { token } = antdTheme.useToken();
  const [confirm, confirmHolder] = useConfirm();
  const datasets = useDatasets();
  const { tags } = useTags();
  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [basics, setBasics] = useState({ datasetId: null, date: null, video: '' });
  const [values, setValues] = useState({});
  // The name as typed; until it is, the teams picked name it.
  const [typedName, setTypedName] = useState(null);
  const dirty = useRef(false);
  const footerRef = useRef(null);
  const [stuck, setStuck] = useState(false);

  const dataset = datasets.find((d) => d.id === basics.datasetId);
  const words = useMemo(() => sessionWords(dataset?.sessionName ?? 'Match'), [dataset?.sessionName]);
  const steps = [
    { title: `Start a new ${words.one}`, subtitle: `The dataset it’s coded in sets up its page. Then when it’s played, and its video.` },
    { title: `Fill in the ${words.one} page`, subtitle: `Who’s playing, where and in what. Anything left out can be added later, on the ${words.one}’s page.` },
  ];

  // The teams picked on the page, in order (home, then away): the cards' own picks of the first tag with tags under it.
  const teamTag = dataset?.matchTags.find((t) => t.parentId === null && dataset.matchTags.some((c) => c.parentId === t.id));
  const teams = (teamTag?.slots ?? []).map((s) => tags.find((t) => t.id === values[s.id])).filter(Boolean);
  const suggestedName = teams.length >= 2 ? `${tagName(teams[0])} vs ${tagName(teams[1])}` : '';
  const name = typedName ?? suggestedName;

  const changeBasics = (part) => {
    dirty.current = true;
    setBasics((b) => ({ ...b, ...part }));
  };
  const changeValue = (key, value) => {
    dirty.current = true;
    setValues((v) => {
      const next = { ...v, [key]: value };
      // A card's pick changed (another team): what was picked under it, from the last team, goes.
      for (const k of Object.keys(next)) if (k.startsWith(`${key}:`)) delete next[k];
      return next;
    });
  };

  // Pinned, the footer sits a pixel below the window's edge (bottom: -1px), so it's no longer wholly in
  // view: that's the cue to give it its surface and hairline (as the new-dataset flow's).
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return undefined;
    const observer = new IntersectionObserver(([entry]) => setStuck(entry.intersectionRatio < 1), { threshold: [1] });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  const close = () => {
    if (!dirty.current) return router.push('/matches');
    confirm({
      title: `Discard this ${words.one}?`,
      content: 'What you’ve entered so far isn’t saved.',
      okText: 'Discard',
      okButtonProps: { danger: true },
      onOk: () => router.push('/matches'),
    });
  };

  const create = () => {
    const created = matchStore.add({
      name: name.trim(),
      date: (basics.date ?? dayjs()).format('YYYY-MM-DDTHH:mm'),
      teams: teams.map(tagName),
      round: null,
      datasetId: dataset.id,
      video: basics.video.trim() || undefined,
      properties: values,
    });
    notifyNextPage(`${created.name} created`);
    router.push('/matches');
  };

  const next = () => {
    if (step === 0 && !dataset) return setShowErrors(true);
    if (step === 1 && !name.trim()) return setShowErrors(true);
    setShowErrors(false);
    if (step === 1) create();
    else setStep(1);
  };

  return (
    <SessionContext.Provider value={words}>
      <div className="wizard" style={wizardVars(token)}>
        <Tooltip title="Close">
          <Button className="wizard-close" shape="circle" size="large" icon={<CloseOutlined />} aria-label="Close" onClick={close} />
        </Tooltip>

        <main className="wizard-main">
          <header className="wizard-head">
            <h1 className="wizard-title">{steps[step].title}</h1>
            <p className="wizard-subtitle">{steps[step].subtitle}</p>
          </header>

          <div key={step} className="wizard-step">
            {step === 0 ? (
              <BasicsStep basics={basics} datasets={datasets} words={words} showErrors={showErrors} onChange={changeBasics} />
            ) : (
              <div className="wizard-panel">
                <NameField
                  name={name}
                  suggested={typedName === null && Boolean(suggestedName)}
                  words={words}
                  showErrors={showErrors}
                  onChange={(text) => {
                    dirty.current = true;
                    setTypedName(text);
                  }}
                />
                <MatchPagePreview setup={dataset} form={{ values, onChange: changeValue, tags }} />
              </div>
            )}
          </div>
        </main>

        <footer ref={footerRef} className="wizard-footer" data-stuck={stuck || undefined}>
          <div className="wizard-footer-inner">
            {step === 1 && dataset && (
              <span className="wizard-help">
                In {dataset.name}
                {basics.date && ` · ${matchDay.format(basics.date.toDate())}`}
              </span>
            )}
            <div className="wizard-footer-end">
              <Button disabled={step === 0} onClick={() => setStep(0)}>
                Back
              </Button>
              <Button type="primary" onClick={next}>
                {step === 1 ? `Create ${words.one}` : 'Continue'}
              </Button>
            </div>
          </div>
        </footer>
        {confirmHolder}
      </div>
    </SessionContext.Provider>
  );
}

/** Step 1: the dataset (with what it's for, under each), when it's played, and its video link. */
function BasicsStep({ basics, datasets, words, showErrors, onChange }) {
  const id = useId();
  const datasetMissing = showErrors && !basics.datasetId;
  return (
    <div className="wizard-panel">
      <InputField
        label="Dataset"
        htmlFor={`${id}-dataset`}
        tooltip={`Its tag types and ${words.one} properties make up the ${words.one}’s page.`}
        validateStatus={datasetMissing ? 'error' : undefined}
        help={datasetMissing && 'Choose a dataset to continue.'}
      >
        <Select
          id={`${id}-dataset`}
          autoFocus
          showSearch={{ optionFilterProp: 'label' }}
          placeholder="Choose the dataset it’s coded in"
          status={datasetMissing ? 'error' : undefined}
          aria-invalid={datasetMissing || undefined}
          value={basics.datasetId}
          onChange={(datasetId) => onChange({ datasetId })}
          options={datasets.map((d) => ({ value: d.id, label: d.name, type: d.type, description: d.description }))}
          optionRender={(o) => (
            <span style={{ display: 'flex', flexDirection: 'column' }}>
              <span>{o.label}</span>
              <span className="wizard-help">{[o.data.type, o.data.description].filter(Boolean).join(' · ')}</span>
            </span>
          )}
        />
      </InputField>

      <InputField label="Date and time" htmlFor={`${id}-date`} optional>
        <DatePicker
          id={`${id}-date`}
          showTime={{ format: 'HH:mm', minuteStep: 5 }}
          format="MMM D, YYYY HH:mm"
          placeholder="Today, if left empty"
          style={{ width: '100%' }}
          value={basics.date}
          onChange={(date) => onChange({ date })}
        />
      </InputField>

      <InputField label="Video" htmlFor={`${id}-video`} optional tooltip={`Or add it later, on the ${words.one}’s page.`}>
        <Input id={`${id}-video`} placeholder="Paste a link to the video" value={basics.video} onChange={(e) => onChange({ video: e.target.value })} />
      </InputField>
    </div>
  );
}

/** Step 2's name: the teams', as they're picked, until it's typed over. */
function NameField({ name, suggested, words, showErrors, onChange }) {
  const id = useId();
  const missing = showErrors && !name.trim();
  return (
    // The note says where the name came from, so it stays in view while it's the teams'.
    <InputField
      label={`${words.title} name`}
      htmlFor={`${id}-name`}
      extra={!missing && suggested && 'From the teams picked. Type over it to name it yourself.'}
      validateStatus={missing ? 'error' : undefined}
      help={missing && `Give the ${words.one} a name, or pick its teams, to create it.`}
    >
      <Input
        id={`${id}-name`}
        placeholder="Named after the teams, once they’re picked"
        value={name}
        status={missing ? 'error' : undefined}
        aria-invalid={missing || undefined}
        onChange={(e) => onChange(e.target.value)}
      />
    </InputField>
  );
}
