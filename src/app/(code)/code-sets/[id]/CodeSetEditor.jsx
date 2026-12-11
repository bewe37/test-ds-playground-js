'use client';

import { memo, useId, useState } from 'react';
import { DeleteOutlined, DownOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Checkbox, Input, InputNumber, message, Result, Segmented, Select, theme as antdTheme } from 'antd';
import { Tag } from '../../../../components/Tag';
import { useRouter } from 'next/navigation';
import { useConfirm } from '../../../../components/ConfirmDialog';
import { PageHeader } from '../../../../components/AppShell';
import { EmptyState } from '../../../../components/EmptyState';
import { SectionCard } from '../../../../components/SectionCard';
import { InputField } from '../../../../components/InputField';
import { sidebarTopLine } from '../../../../components/Sidebar';
import { useComponentTokens } from '../../../../components/useComponentTokens';
import { useMode } from '../../../providers';
import { codeSetStore, defaultTiming, detailTypeLabel, detailTypes, goesToOf, goesToOptions, timingOf, useCodeSet } from '../../../../data/codeSets';
import { useNotice } from '../../../../data/datasetsStore';
import { AppFrame, SETTINGS_WIDTH } from '../../AppFrame';
import { MoreActions } from '../../datasets/new/MoreActions';
import { Reveal } from '../../datasets/new/Reveal';
import { wizardVars } from '../../datasets/new/wizardVars';
import '../../datasets/new/wizard.css';
import './codeSetEditor.css';

// A code set (Code-V1 "Code set · New code · v2", 682:47346): its codes in a panel beside the sidebar,
// with Add code at the end, and the one picked edited beside them: its name and what it's for, then its
// details (what coders record with it, like the player or where it happened). A new code set opens here
// with no codes yet, ready for its first. A code's clip length says how long its events last: a fixed few
// seconds either side of the press, or from one press to the next (start and stop). A new code is a draft until Create code (Cancel drops it); it
// waits in the panel, picked, while other codes are looked at. A code once created is changed the same
// way: its changes wait for Save (Cancel puts it back as it was), each code keeping its own while others
// are looked at, marked with a dot in the panel. A code is deleted from its own page (Delete code, at the top), which asks first.

const DRAFT = 'draft';
// Clip length (how long each event of a code lasts) is put away for now: codes keep the timing they
// have (the default, 3s before the press and 5s after, unless set), and the coding page still uses it.
// Set to true to edit it again.
const SHOW_CLIP_LENGTH = false;

const emptyCode = () => ({ id: DRAFT, name: '', description: '', details: [], timing: defaultTiming });
/** What a code's form edits. */
const fieldsOf = (code) => ({ name: code.name, description: code.description, details: code.details, timing: timingOf(code) });
const sameFields = (a, b) => JSON.stringify(fieldsOf(a)) === JSON.stringify(fieldsOf(b));

/** @param {{ id: string }} props */
export function CodeSetEditor({ id }) {
  const { token } = antdTheme.useToken();
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  useNotice(toast);
  const codeSet = useCodeSet(id);
  const menu = useComponentTokens('Menu');
  const { mode } = useMode();
  const [selectedId, setSelectedId] = useState(() => codeSet?.codes[0]?.id ?? null);
  // A new code, not kept yet: what's been filled in so far.
  const [draft, setDraft] = useState(null);
  // Changes to codes already created, not saved yet, by code id.
  const [edits, setEdits] = useState(/** @type {Record<string, object>} */ ({}));
  // On a phone, the codes or the code picked from them, one at a time (AppShell's narrowShows): the
  // codes first, as a phone's own apps open on the list; a set with none yet, straight to adding one.
  const [phoneShows, setPhoneShows] = useState(() => (codeSet?.codes.length ? 'aside' : 'page'));
  const toCodeSets = () => router.push('/code-sets');
  // Back from a code, on a phone, is back to the codes; everywhere else (and from the codes), to the code sets.
  const back = () => {
    const phone = window.matchMedia(`(max-width: ${token.screenSMMax}px)`).matches;
    if (phone && phoneShows === 'page' && (codeSet?.codes.length || draft)) setPhoneShows('aside');
    else toCodeSets();
  };
  const openCode = (codeId) => {
    setSelectedId(codeId);
    setPhoneShows('page');
  };

  if (!codeSet) {
    return (
      <AppFrame onBack={toCodeSets}>
        <Result
          status="404"
          title="This code set doesn’t exist"
          subTitle="It may have been deleted, or the link is wrong."
          extra={<Button onClick={toCodeSets}>Back to code sets</Button>}
        />
      </AppFrame>
    );
  }

  const editingDraft = Boolean(draft) && selectedId === DRAFT;
  const selected = editingDraft ? draft : (codeSet.codes.find((c) => c.id === selectedId) ?? codeSet.codes[0] ?? null);
  // A created code as its form shows it: with its unsaved changes, if it has any.
  const working = (code) => (edits[code.id] ? { ...code, ...edits[code.id] } : code);
  const unsaved = (code) => Boolean(edits[code.id]) && !sameFields(working(code), code);
  const editCode = (code, part) => setEdits((e) => ({ ...e, [code.id]: { ...fieldsOf(working(code)), ...part } }));
  const forget = (codeId) =>
    setEdits((e) => {
      const { [codeId]: _gone, ...rest } = e;
      return rest;
    });
  const saveCode = (code) => {
    const next = working(code);
    if (!next.name.trim()) return;
    codeSetStore.updateCode(id, code.id, { ...fieldsOf(next), name: next.name.trim(), description: next.description.trim() });
    forget(code.id);
    toast.success(`${next.name.trim()} saved`);
  };
  // Add code opens the draft (the one already started, if there is one).
  const addCode = () => {
    setDraft((d) => d ?? emptyCode());
    openCode(DRAFT);
  };
  const cancelDraft = () => {
    setDraft(null);
    setSelectedId(codeSet.codes[codeSet.codes.length - 1]?.id ?? null);
    if (codeSet.codes.length) setPhoneShows('aside');
  };
  const createCode = () => {
    if (!draft.name.trim()) return;
    const code = codeSetStore.addCode(id, { details: draft.details, timing: draft.timing, name: draft.name.trim(), description: draft.description.trim() });
    setDraft(null);
    setSelectedId(code.id);
    toast.success(`${code.name} created`);
  };
  const deleteCode = (code) => {
    const remove = () => {
      const rest = codeSet.codes.filter((c) => c.id !== code.id);
      if (selected?.id === code.id) setSelectedId(rest[Math.max(0, codeSet.codes.findIndex((c) => c.id === code.id) - 1)]?.id ?? null);
      forget(code.id);
      codeSetStore.removeCode(id, code.id);
      // On a phone, the code's page has gone with it: back to the codes (or, with none left, to adding one).
      setPhoneShows(rest.length ? 'aside' : 'page');
      toast.success(`${code.name} deleted`);
    };
    // Asked first: it's one tap away at the top of the code's page.
    confirm({
      title: `Delete ${code.name}?`,
      content: code.details.length
        ? `Its ${code.details.length === 1 ? 'detail is' : `${code.details.length} details are`} deleted with it.`
        : 'Coders won’t be able to tag it any more.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: remove,
    });
  };

  // The codes as the sidebar's menu items look, in this colour mode: the same height, radius, inset
  // and colours (the sidebar's menu is the dark one in dark mode, so these are too).
  const dark = mode === 'dark';
  const listVars = {
    '--code-item-height': `${menu.itemHeight ?? 40}px`,
    '--code-item-radius': `${menu.itemBorderRadius ?? token.borderRadiusLG}px`,
    '--code-item-padding': `${menu.itemPaddingInline ?? token.paddingSM}px`,
    '--code-item-color': (dark ? menu.darkItemColor : menu.itemColor) ?? token.colorTextSecondary,
    '--code-item-hover-color': (dark ? menu.darkItemHoverColor : menu.itemHoverColor) ?? token.colorText,
    '--code-item-hover-bg': (dark ? menu.darkItemHoverBg : menu.itemHoverBg) ?? token.colorFillTertiary,
    '--code-item-selected-color': (dark ? menu.darkItemSelectedColor : menu.itemSelectedColor) ?? token.colorText,
    '--code-item-selected-bg': (dark ? menu.darkItemSelectedBg : menu.itemSelectedBg) ?? token.controlItemBgActive,
    '--code-item-weight': token.fontWeightNormal,
    // "Codes" heads the panel: a size up from its items, at the strong weight and the heading colour.
    '--code-title-color': token.colorTextHeading,
    '--code-title-size': `${token.fontSizeLG}px`,
    '--code-title-line': `${Math.round(token.fontSizeLG * token.lineHeightLG)}px`,
    '--code-title-weight': token.fontWeightStrong,
    // "Codes" sits on the sidebar's logo line, level with Back.
    '--code-title-top': `${sidebarTopLine(token) - Math.round((token.fontSizeLG * token.lineHeightLG) / 2)}px`,
  };

  const aside = (
    <nav className="code-set-codes" aria-labelledby={`${id}-codes`} style={listVars}>
      {/* On a phone, where the codes are the page: Back to the code sets, and the set's name. */}
      <div className="code-set-codes-head">
        <PageHeader onBack={toCodeSets} title={codeSet.name} />
      </div>
      <h2 id={`${id}-codes`} className="code-set-codes-title">
        Codes
      </h2>
      <ul className="code-set-list">
        {codeSet.codes.map((code) => (
          <li key={code.id} className="code-set-item" data-selected={code.id === selected?.id || undefined}>
            <button type="button" className="code-set-item-button" aria-current={code.id === selected?.id || undefined} onClick={() => openCode(code.id)}>
              {working(code).name.trim() || code.name || 'Untitled code'}
              {unsaved(code) && <span className="code-set-item-unsaved" role="img" aria-label="Unsaved changes" />}
            </button>
          </li>
        ))}
        {draft && (
          // The new code, not kept yet, at the end where it will land; picked while it's being filled in.
          <li className="code-set-item" data-selected={editingDraft || undefined} data-draft>
            <button type="button" className="code-set-item-button" aria-current={editingDraft || undefined} onClick={() => openCode(DRAFT)}>
              {draft.name.trim() || 'New code'}
            </button>
          </li>
        )}
        <li className="code-set-add">
          {/* The list's one action, after the codes: the primary button, the list's width. */}
          <Button type="primary" block icon={<PlusOutlined />} disabled={Boolean(draft)} onClick={addCode}>
            Add code
          </Button>
        </li>
      </ul>
    </nav>
  );

  return (
    // Titled with the code being edited; with none yet, just Back above the empty state.
    <AppFrame
      title={editingDraft ? draft.name.trim() || 'New code' : selected ? working(selected).name.trim() || selected.name || 'Untitled code' : undefined}
      onBack={back}
      // Delete at the end of the title's line, as on every settings page; a new code has Cancel instead.
      actions={
        selected &&
        !editingDraft && (
          <Button type="primary" danger icon={<DeleteOutlined />} onClick={() => deleteCode(selected)}>
            Delete code
          </Button>
        )
      }
      maxWidth={SETTINGS_WIDTH}
      aside={aside}
      narrowShows={phoneShows}
    >
      {selected ? (
        // The flow's rows and editors take the theme's type and colours from here, as on a dataset's Settings.
        <div className="wizard-embed" style={{ ...wizardVars(token), display: 'flex', flexDirection: 'column', gap: token.margin }}>
          {/* Keyed by code, so each one opens with its own fields. */}
          {editingDraft ? (
            <>
              <CodeForm key={DRAFT} code={draft} isDraft onChange={(part) => setDraft((d) => ({ ...d, ...part }))} onSubmit={createCode} />
              <div className="code-set-form-foot">
                <Button onClick={cancelDraft}>Cancel</Button>
                <Button type="primary" disabled={!draft.name.trim()} onClick={createCode}>
                  Create code
                </Button>
              </div>
            </>
          ) : (
            <>
              <CodeForm key={selected.id} code={working(selected)} onChange={(part) => editCode(selected, part)} onSubmit={() => saveCode(selected)} />
              {/* Waits for a change; Cancel puts the code back as it was saved. */}
              <div className="code-set-form-foot">
                <Button disabled={!unsaved(selected)} onClick={() => forget(selected.id)}>
                  Cancel
                </Button>
                <Button type="primary" disabled={!unsaved(selected) || !working(selected).name.trim()} onClick={() => saveCode(selected)}>
                  Save
                </Button>
              </div>
            </>
          )}
        </div>
      ) : (
        // A new code set: nothing to edit yet, so just what's missing and the way to add it, in the middle of the page.
        // A keypad with its key wells empty: the coding screen this set makes, with no buttons on it yet.
        <div className="code-set-empty">
          <EmptyState
            figure="keypad"
            plate={token.colorBgLayout}
            title="No codes yet"
            description="Codes are the events coders tag with this set, like a shot or a foul."
            action={
              <Button type="primary" icon={<PlusOutlined />} onClick={addCode}>
                Add code
              </Button>
            }
          />
        </div>
      )}
      {modalHolder}
      {toastHolder}
    </AppFrame>
  );
}

/**
 * A code's basic information and its details, as they're being changed (kept by the page until Create
 * code or Save). A new code's name starts empty and focused; a created code's name, emptied, says it
 * needs one. Enter in the name creates or saves.
 * @param {{
 *   code: import('../../../../data/codeSets').Code,
 *   onChange: (part: Partial<import('../../../../data/codeSets').Code>) => void,
 *   isDraft?: boolean,
 *   onSubmit?: () => void,
 * }} props
 */
function CodeForm({ code, onChange, isDraft = false, onSubmit }) {
  const id = useId();
  const emptied = !isDraft && !code.name.trim();
  const [openDetail, setOpenDetail] = useState(null);
  const [draft, setDraft] = useState(null);
  const update = onChange;

  // A new detail needs a name, and an option or outcome detail at least one option to pick from.
  const picks = (type) => type === 'option' || type === 'outcome';
  const draftReady = Boolean(draft?.name.trim()) && (!picks(draft?.type) || draft.options?.length > 0);
  // Whether it asks who received it (a pass): then its outcome says whose player that is.
  const receives = code.details.some((d) => d.type === 'tag' && d.receiver && !d.multiple);
  const saveDraft = () => {
    if (!draftReady) return;
    update({
      details: [
        ...code.details,
        {
          ...withoutOthers(draft),
          id: codeSetStore.newDetailId(),
          name: draft.name.trim(),
          description: draft.description.trim(),
        },
      ],
    });
    setDraft(null);
  };

  return (
    <>
      <SectionCard title="Basic information">
        <div className="wizard-fields">
          <InputField label="Code name" htmlFor={`${id}-name`} validateStatus={emptied ? 'error' : undefined} help={emptied && 'Give the code a name.'}>
            <Input
              id={`${id}-name`}
              autoFocus={isDraft}
              placeholder={isDraft ? '3-Point Shot' : undefined}
              value={code.name}
              status={emptied ? 'error' : undefined}
              aria-invalid={emptied || undefined}
              onPressEnter={onSubmit}
              onChange={(e) => update({ name: e.target.value })}
            />
          </InputField>
          <InputField label="Description" htmlFor={`${id}-description`} optional>
            <Input.TextArea
              id={`${id}-description`}
              placeholder="What it’s for"
              autoSize={{ minRows: 2, maxRows: 6 }}
              value={code.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </InputField>
        </div>
      </SectionCard>

      {SHOW_CLIP_LENGTH && <ClipLength timing={timingOf(code)} onChange={(timing) => update({ timing })} />}

      <SectionCard
        title="Details"
        description="What coders record with this code, like the player or where it happened."
        extra={
          <Button
            icon={<PlusOutlined />}
            disabled={Boolean(draft)}
            onClick={() => {
              setOpenDetail(null);
              setDraft({ name: '', type: 'text', description: '' });
            }}
          >
            Add detail
          </Button>
        }
      >
        <div className="code-set-details">
          {code.details.map((detail) => (
            <DetailRow
              key={detail.id}
              detail={detail}
              open={openDetail === detail.id}
              receives={receives}
              onToggle={() => setOpenDetail((o) => (o === detail.id ? null : detail.id))}
              onChange={(part) => update({ details: code.details.map((d) => (d.id === detail.id ? { ...d, ...part } : d)) })}
              onDelete={() => update({ details: code.details.filter((d) => d.id !== detail.id) })}
            />
          ))}
          {draft && (
            <section className="wizard-card" data-open aria-label="New detail">
              <div className="wizard-card-bar">
                <div className="wizard-card-head" style={{ cursor: 'default' }}>
                  <span className="wizard-card-name">New detail</span>
                </div>
              </div>
              <div className="wizard-card-body">
                <DetailFields detail={draft} receives={receives} autoFocus onChange={(part) => setDraft((d) => ({ ...d, ...part }))} onEnter={saveDraft} />
                <div className="code-set-draft-foot">
                  <Button onClick={() => setDraft(null)}>Cancel</Button>
                  {/* Adds it to the code's details; the code's own Save (or Create code) keeps it. */}
                  <Button type="primary" disabled={!draftReady} onClick={saveDraft}>
                    Add
                  </Button>
                </div>
              </div>
            </section>
          )}
          {!code.details.length && !draft && <p className="wizard-help">No details yet. Add what coders record with it, like the player.</p>}
        </div>
      </SectionCard>
    </>
  );
}

/** A detail's row: its name and type, opening to change them (kept as they're typed). */
const DetailRow = memo(function DetailRow({ detail, open, receives, onToggle, onChange, onDelete }) {
  const id = useId();
  return (
    <section className="wizard-card" data-open={open || undefined}>
      <div className="wizard-card-bar">
        <button type="button" className="wizard-card-head" aria-expanded={open} aria-controls={id} onClick={onToggle}>
          <span className="wizard-card-name">{detail.name || 'Untitled'}</span>
          <span className="wizard-chips">
            <Tag variant="outlined">
              {detailTypeLabel(detail.type)}
              {(detail.type === 'option' || detail.type === 'outcome') &&
                ` · ${detail.options?.length ?? 0} ${detail.options?.length === 1 ? 'option' : 'options'}`}
              {detail.type === 'location' && detail.path && ' · From and to'}
              {(detail.type === 'tag' || detail.type === 'option') && detail.multiple && ' · Any number'}
              {detail.type === 'tag' && detail.receiver && ' · And who received it'}
            </Tag>
          </span>
          <span className="wizard-card-end">
            <DownOutlined className="wizard-chevron" aria-hidden />
          </span>
        </button>
        <MoreActions className="wizard-card-more" name={detail.name || 'this detail'} onAction={onDelete} />
      </div>
      <Reveal open={open} id={id}>
        <div className="wizard-card-body">
          <DetailFields detail={detail} receives={receives} onChange={onChange} />
        </div>
      </Reveal>
    </section>
  );
});

/** A detail's name and type side by side, then what it's for. */
/**
 * How long a code's events last: a fixed length around the press (seconds before it and after it), or
 * from one press to the next, for phases that run as long as they run.
 */
function ClipLength({ timing, onChange }) {
  const id = useId();
  const seconds = (key) => (
    <InputField label={key === 'before' ? 'Before the press' : 'After the press'} htmlFor={`${id}-${key}`}>
      <InputNumber
        id={`${id}-${key}`}
        min={0}
        max={60}
        step={1}
        suffix="s"
        style={{ width: '100%' }}
        value={timing[key]}
        onChange={(value) => onChange({ ...timing, [key]: value ?? 0 })}
      />
    </InputField>
  );
  return (
    <SectionCard title="Clip length" description="How much of the match each event of this code covers.">
      <div className="wizard-fields">
        <Segmented
          block
          aria-label="Clip length"
          value={timing.mode}
          onChange={(mode) => onChange({ ...timing, mode })}
          options={[
            { value: 'fixed', label: 'Fixed length' },
            { value: 'toggle', label: 'Start and stop' },
          ]}
        />
        {timing.mode === 'fixed' ? (
          <>
            <div className="code-set-timing">
              {seconds('before')}
              {seconds('after')}
            </div>
            <p className="wizard-help">
              A press at 0:30 makes {formatSpan(30 - timing.before)}–{formatSpan(30 + timing.after)}. Good for moments, like a shot or a foul.
            </p>
          </>
        ) : (
          <p className="wizard-help">The first press starts it and the next one stops it. Good for phases, like a spell of possession or a power play.</p>
        )}
      </div>
    </SectionCard>
  );
}

/** A detail with only what its type uses: options for an option or outcome, success and goes to for an outcome, and so on. */
const withoutOthers = ({ options, success, goesTo, path, receiver, multiple, ...rest }) => ({
  ...rest,
  ...((rest.type === 'option' || rest.type === 'outcome') && { options }),
  ...(rest.type === 'outcome' && { success: success ?? [], ...(goesTo && { goesTo }) }),
  ...(rest.type === 'location' && path && { path }),
  ...((rest.type === 'tag' || rest.type === 'option') && multiple && { multiple }),
  ...(rest.type === 'tag' && receiver && !multiple && { receiver }),
});

const formatSpan = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;

function DetailFields({ detail, receives = false, onChange, onEnter, autoFocus = false }) {
  const id = useId();
  return (
    <>
      <div className="code-set-detail-pair">
        <InputField label="Detail name" htmlFor={`${id}-name`}>
          <Input
            id={`${id}-name`}
            autoFocus={autoFocus}
            placeholder="Distance"
            value={detail.name}
            onChange={(e) => onChange({ name: e.target.value })}
            onPressEnter={onEnter}
          />
        </InputField>
        <InputField label="Type" htmlFor={`${id}-type`}>
          <Select id={`${id}-type`} value={detail.type} options={detailTypes} onChange={(type) => onChange({ type })} />
        </InputField>
      </div>
      {(detail.type === 'option' || detail.type === 'outcome') && (
        // What coders pick from: typed in, one by one (Enter or a comma adds each).
        <InputField label="Options" htmlFor={`${id}-options`}>
          <Select
            id={`${id}-options`}
            mode="tags"
            tokenSeparators={[',']}
            open={false}
            suffixIcon={null}
            placeholder="Type an option and press Enter"
            value={detail.options ?? []}
            onChange={(options) => {
              const next = [...new Set(options.map((o) => o.trim()).filter(Boolean))];
              onChange({
                options: next,
                ...(detail.success && { success: detail.success.filter((o) => next.includes(o)) }),
                ...(detail.goesTo && { goesTo: Object.fromEntries(Object.entries(detail.goesTo).filter(([o]) => next.includes(o))) }),
              });
            }}
          />
        </InputField>
      )}
      {detail.type === 'outcome' && detail.options?.length > 0 && (
        // Each outcome, a row: whether it counts as it working (success rates, and the next event's guess,
        // go by it), and, for a code that asks who received it, whose player that is.
        <InputField
          label="Each outcome"
          labelId={`${id}-each`}
          tooltip={
            receives
              ? 'Counts as success: the outcomes where it worked, like Complete for a pass. Review’s success rates count them, and Events marks them green. Goes to: who coders pick as who received it, a teammate or an opponent, or no one (out of play).'
              : 'Counts as success: the outcomes where it worked, like Scored for a shot. Review’s success rates count them, and Events marks them green.'
          }
        >
          <div className="code-set-outcomes" role="table" aria-labelledby={`${id}-each`} data-goes={receives || undefined}>
            <div className="code-set-outcome code-set-outcomes-head" role="row">
              <span role="columnheader">Outcome</span>
              <span role="columnheader">Counts as success</span>
              {receives && <span role="columnheader">Goes to</span>}
            </div>
            {detail.options.map((o) => {
              const success = detail.success ?? [];
              return (
                <div key={o} className="code-set-outcome" role="row">
                  <span role="cell" className="code-set-outcome-name">
                    {o}
                  </span>
                  <span role="cell">
                    <Checkbox
                      aria-label={`${o} counts as success`}
                      checked={success.includes(o)}
                      // Kept in the options' order.
                      onChange={(e) => onChange({ success: detail.options.filter((x) => (x === o ? e.target.checked : success.includes(x))) })}
                    />
                  </span>
                  {receives && (
                    <span role="cell">
                      <Select
                        aria-label={`Who ${o} goes to`}
                        style={{ width: '100%' }}
                        value={goesToOf(detail, o)}
                        options={goesToOptions}
                        onChange={(v) => onChange({ goesTo: { ...detail.goesTo, [o]: v } })}
                      />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </InputField>
      )}
      {detail.type === 'location' && (
        <InputField
          label="Coders mark"
          labelId={`${id}-path`}
          extra={
            detail.path
              ? 'Tap the start, then the end, or drag from one to the other. The next event’s spot fills in the end.'
              : 'Tap one spot on the field, like where a shot was taken.'
          }
        >
          <Segmented
            block
            aria-labelledby={`${id}-path`}
            value={detail.path ? 'path' : 'point'}
            onChange={(v) => onChange({ path: v === 'path' })}
            options={[
              { value: 'point', label: 'Where it happened' },
              { value: 'path', label: 'Where it started and ended' },
            ]}
          />
        </InputField>
      )}
      {(detail.type === 'tag' || detail.type === 'option') && (
        // How many coders can pick: one (picking another swaps it), or any number (each adds to the rest).
        // The note answers the choice, so it stays in view.
        <InputField
          label="Coders pick"
          labelId={`${id}-multiple`}
          extra={
            detail.type === 'tag'
              ? detail.multiple
                ? 'Each one picked is added, like the defenders in a double team, or everyone who pressed.'
                : detail.receiver
                  ? 'The first player picked made it; the next is who received it, like a pass and its receiver.'
                  : 'Picking another swaps it, like the player who took a shot.'
              : detail.multiple
                ? 'Coders can tick several, like the reasons for a foul.'
                : 'Coders pick one, like the type of shot.'
          }
        >
          <Segmented
            block
            aria-labelledby={`${id}-multiple`}
            value={detail.multiple ? 'many' : 'one'}
            // Any number can't have a receiver: who passed it to whom needs one of each.
            onChange={(v) => onChange({ multiple: v === 'many', ...(v === 'many' && { receiver: false }) })}
            options={[
              { value: 'one', label: 'One' },
              { value: 'many', label: 'Any number' },
            ]}
          />
        </InputField>
      )}
      {detail.type === 'tag' && !detail.multiple && (
        <Checkbox checked={Boolean(detail.receiver)} onChange={(e) => onChange({ receiver: e.target.checked })}>
          Also ask who received it, like a pass’s receiver
        </Checkbox>
      )}
      <InputField label="Description" htmlFor={`${id}-description`} optional>
        <Input.TextArea
          id={`${id}-description`}
          placeholder="What it’s for"
          autoSize={{ minRows: 1, maxRows: 4 }}
          value={detail.description}
          onChange={(e) => onChange({ description: e.target.value })}
        />
      </InputField>
    </>
  );
}
