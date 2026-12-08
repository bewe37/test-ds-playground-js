import { useId, useState } from 'react';
import { Input, InputNumber, Segmented, Select } from 'antd';
import { SettingsCard } from '../components/SettingsCard';
import { SettingsField } from '../components/SettingsField';

// Prism "Settings / Field": one setting in a form. Its name, "(Optional)" when it is, what it's for
// behind an ⓘ, the control, and an error or a note under it only when there's something to say.

const meta = {
  title: 'Data Entry/Settings Field',
  component: SettingsField,
  parameters: { layout: 'padded' },
  args: { label: 'Dataset name', htmlFor: 'story-name', optional: false },
  argTypes: {
    help: { control: 'text' },
    error: { control: 'text' },
    note: { control: 'text' },
  },
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <SettingsField {...args}>
        <Input id={args.htmlFor} placeholder="Super Rugby 2026" />
      </SettingsField>
    </div>
  ),
};

export default meta;

export const Default = {};

export const Optional = { args: { label: 'Description', htmlFor: 'story-description', optional: true } };

export const WithHelp = {
  name: 'With help',
  args: {
    label: 'Field position layout',
    htmlFor: 'story-field',
    optional: true,
    help: 'The field a Location section draws on. Leave empty if sessions don’t code positions.',
  },
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <SettingsField {...args}>
        <Select
          id={args.htmlFor}
          allowClear
          placeholder="None"
          style={{ width: '100%' }}
          options={['Soccer', 'Rugby', 'Basketball'].map((v) => ({ value: v, label: v }))}
        />
      </SettingsField>
    </div>
  ),
};

export const WithError = {
  name: 'With an error',
  args: { label: 'Dataset name', htmlFor: 'story-name-error', error: 'Give the dataset a name to continue.' },
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <SettingsField {...args}>
        <Input id={args.htmlFor} status="error" aria-invalid />
      </SettingsField>
    </div>
  ),
};

/** A note answers what's entered, and changes with it. */
export const WithNote = {
  name: 'With a note',
  render: function Render() {
    const [before, setBefore] = useState(3);
    return (
      <div style={{ maxWidth: 360 }}>
        <SettingsField label="Before the press" htmlFor="story-before" note={`A press at 0:30 starts the clip at 0:${String(30 - before).padStart(2, '0')}.`}>
          <InputNumber id="story-before" min={0} max={30} suffix="s" style={{ width: '100%' }} value={before} onChange={(v) => setBefore(v ?? 0)} />
        </SettingsField>
      </div>
    );
  },
};

/** A control a `<label>` can't point at: the name is a span, and the control points at it. */
export const LabelledBy = {
  name: 'Labelled by (Segmented)',
  render: function Render() {
    const id = useId();
    return (
      <div style={{ maxWidth: 360 }}>
        <SettingsField label="Coders pick" labelId={id} help="One swaps the pick; any number adds each one.">
          <Segmented
            block
            aria-labelledby={id}
            options={[
              { value: 'one', label: 'One' },
              { value: 'many', label: 'Any number' },
            ]}
          />
        </SettingsField>
      </div>
    );
  },
};

/** In a Settings card: two to a row when the card has the room, as on a dataset's settings. */
export const InASettingsCard = {
  name: 'In a settings card',
  parameters: { layout: 'padded' },
  render: () => (
    <SettingsCard title="Advanced settings" description="How the dataset behaves once it’s in use.">
      <div className="settings-form">
        <div className="settings-form-fields">
          {[
            ['Stream targeting', 'Which video streams tagging applies to.'],
            ['Active coding type', 'How coders work through a session.'],
            ['Location', 'How coders record where things happen on the field.'],
            ['Integration support', 'Outside tools the dataset’s tags are sent to.'],
          ].map(([label, help], i) => (
            <SettingsField key={label} label={label} htmlFor={`story-advanced-${i}`} optional help={help}>
              <Select id={`story-advanced-${i}`} allowClear placeholder="None" options={[]} />
            </SettingsField>
          ))}
        </div>
      </div>
    </SettingsCard>
  ),
};
