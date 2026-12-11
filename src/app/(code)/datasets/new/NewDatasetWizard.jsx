'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { CloseOutlined, EyeOutlined } from '@ant-design/icons';
import { Button, Modal, theme as antdTheme } from 'antd';
import { useRouter } from 'next/navigation';
import { useConfirm } from '../../../../components/ConfirmDialog';
import { Tooltip } from '../../../../components/Tooltip';
import { useComponentTokens } from '../../../../components/useComponentTokens';
import { slug } from '../../../../data/datasetsSeed';
import { datasetStore, notifyNextPage } from '../../../../data/datasetsStore';
import { AdvancedStep } from './AdvancedStep';
import { BasicsStep } from './BasicsStep';
import { MatchPagePreview } from './MatchPagePreview';
import { MatchPropertiesStep } from './MatchPropertiesStep';
import { TagTypesStep } from './TagTypesStep';
import { fieldLayouts, SessionContext, sessionWords, startingSetup, withTagTypes } from './wizardData';
import { wizardVars } from './wizardVars';
import './wizard.css';

// Creating a dataset (Paper and Figma: New dataset · 1 Basics, 2 Tag types, 3 Match properties; then 4,
// Advanced settings): a focused page, no sidebar, one step at a time. Each step has a title saying what
// it's for and a line saying what's in it; Back and Continue sit under the content, and stay in reach at
// the bottom of the window once a step outgrows it, with Preview match page beside them on the step it
// previews. Closing asks first once something's been entered. The last step creates the dataset and goes
// back to the Datasets table.

// After Basics, the steps call a session what it was named there (Match properties, or Game properties).
const stepsFor = ({ one }) => [
  { title: 'Start with the basics', subtitle: 'Name the dataset and its sessions, and choose the field they’re coded on.' },
  { title: 'Add your tag types', subtitle: 'The things you tag, like teams and players, and the details you keep about each.' },
  { title: `Set up ${one} properties`, subtitle: `Everything recorded for each ${one}. Tags are picked from your tag types, and fields are typed in.` },
  { title: 'Advanced settings', subtitle: 'How the dataset behaves once it’s in use. Each is optional, and can be changed later in its Settings.' },
];

export function NewDatasetWizard() {
  const router = useRouter();
  const { token } = antdTheme.useToken();
  // The page's colour, as every page's (Layout's bodyBg): the wizard's cards sit on it, as theirs do.
  const layoutTokens = useComponentTokens('Layout');
  const [confirm, confirmHolder] = useConfirm();
  const [setup, setSetup] = useState(startingSetup);
  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [openTagType, setOpenTagType] = useState(null);
  const [selectedTag, setSelectedTag] = useState('m-team');
  const [openRows, setOpenRows] = useState({});
  const [previewOpen, setPreviewOpen] = useState(false);
  // One object per session name, so the editors memoized on it only re-render when it changes.
  const words = useMemo(() => sessionWords(setup.basics.sessionName), [setup.basics.sessionName]);
  const steps = stepsFor(words);
  const dirty = useRef(false);
  const footerRef = useRef(null);
  const [stuck, setStuck] = useState(false);

  const change = (part) => {
    dirty.current = true;
    setSetup((s) => ({ ...s, ...part }));
  };

  // A tag type deleted in Tag types comes out of Match properties too: its tags (with the tags under
  // them) and its stream tag.
  const changeTagTypes = (tagTypes) => {
    const next = withTagTypes(setup, tagTypes);
    change(next);
    if (!next.matchTags.some((t) => t.id === selectedTag)) setSelectedTag(next.matchTags[0]?.id ?? null);
  };

  // Pinned, the footer sits a pixel below the window's edge (bottom: -1px), so it's no longer wholly
  // in view: that's the cue to give it its surface and hairline.
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return undefined;
    const observer = new IntersectionObserver(([entry]) => setStuck(entry.intersectionRatio < 1), { threshold: [1] });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  // Each step starts at its top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  const close = () => {
    if (!dirty.current) return router.push('/datasets');
    confirm({
      title: 'Discard this dataset?',
      content: 'What you’ve set up so far isn’t saved.',
      okText: 'Discard',
      okButtonProps: { danger: true },
      onOk: () => router.push('/datasets'),
    });
  };

  const create = () => {
    const { basics } = setup;
    let id = slug(basics.name) || 'dataset';
    for (let n = 2; datasetStore.get(id); n++) id = `${slug(basics.name)}-${n}`;
    datasetStore.add({
      id,
      name: basics.name.trim(),
      description: basics.description.trim(),
      type: fieldLayouts.find((f) => f.value === basics.field)?.label ?? 'Other',
      updated: new Date().toISOString().slice(0, 10),
      // Everything else as it was set up here, so its Settings edit it with the same editors.
      sessionName: basics.sessionName.trim(),
      field: basics.field,
      tagTypes: setup.tagTypes,
      matchTags: setup.matchTags,
      streamTags: setup.streamTags,
      fields: setup.fields,
      advanced: setup.advanced,
    });
    // Back to the Datasets table, where the new one is, with a toast saying so.
    notifyNextPage(`${basics.name.trim()} created`);
    router.push('/datasets');
  };

  const next = () => {
    if (step === 0 && (!setup.basics.name.trim() || !setup.basics.sessionName.trim())) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    if (step === steps.length - 1) create();
    else setStep(step + 1);
  };

  const last = step === steps.length - 1;
  // Match properties: the step the preview shows.
  const previewable = step === 2;

  return (
    <SessionContext.Provider value={words}>
      <div className="wizard" style={wizardVars(token, layoutTokens.bodyBg)}>
        <Tooltip title="Close">
          <Button className="wizard-close" shape="circle" size="large" icon={<CloseOutlined />} aria-label="Close" onClick={close} />
        </Tooltip>

        <main className="wizard-main">
          <header className="wizard-head">
            <h1 className="wizard-title">{steps[step].title}</h1>
            <p className="wizard-subtitle">{steps[step].subtitle}</p>
          </header>

          {/* Keyed by step, so each step's content arrives with its own short entrance. */}
          <div key={step} className="wizard-step">
            {step === 0 && (
              <BasicsStep basics={setup.basics} showErrors={showErrors} onChange={(basics) => change({ basics: { ...setup.basics, ...basics } })} />
            )}
            {step === 1 && <TagTypesStep tagTypes={setup.tagTypes} openId={openTagType} onOpenChange={setOpenTagType} onChange={changeTagTypes} />}
            {step === 2 && (
              <MatchPropertiesStep
                setup={setup}
                onChange={change}
                selectedId={selectedTag}
                onSelect={setSelectedTag}
                openRows={openRows}
                onToggleRow={(id) => setOpenRows((rows) => ({ ...rows, [id]: !rows[id] }))}
              />
            )}
            {step === 3 && <AdvancedStep advanced={setup.advanced} onChange={(advanced) => change({ advanced })} />}
          </div>
        </main>

        <footer ref={footerRef} className="wizard-footer" data-stuck={stuck || undefined}>
          <div className="wizard-footer-inner">
            {previewable && (
              <Button icon={<EyeOutlined />} onClick={() => setPreviewOpen(true)}>
                Preview {words.one} page
              </Button>
            )}
            <div className="wizard-footer-end">
              <Button disabled={step === 0} onClick={() => setStep(step - 1)}>
                Back
              </Button>
              <Button type="primary" onClick={next}>
                {last ? 'Create dataset' : 'Continue'}
              </Button>
            </div>
          </div>
        </footer>

        <Modal
          open={previewOpen}
          onCancel={() => setPreviewOpen(false)}
          footer={null}
          centered
          width={1120}
          mask={{ blur: true }}
          title={`${words.title} page preview`}
          // Its body scrolls with the playlist panel's slim scrollbar, which takes its colours from here.
          classNames={{ body: 'wizard-scroll' }}
          styles={{ body: { ...wizardVars(token), maxHeight: 'calc(100dvh - 200px)', overflowY: 'auto', marginInline: -8, paddingInline: 8 } }}
        >
          {/* The modal renders outside the page, so the preview takes the wizard's variables with it. */}
          <div style={wizardVars(token)}>
            <p className="wizard-subtitle" style={{ marginBottom: token.margin }}>
              What a new {words.one} opens with.
            </p>
            <MatchPagePreview setup={setup} />
          </div>
        </Modal>
        {confirmHolder}
      </div>
    </SessionContext.Provider>
  );
}
