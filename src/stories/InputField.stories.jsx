import { useId, useState } from 'react';
import { Input, InputNumber, Segmented, Select } from 'antd';
import { InputField } from '../components/InputField';
import { SectionCard } from '../components/SectionCard';

// Prism "Input field": antd's Form.Item, laid out and wired for Prism. Its name, "(Optional)" when it is,
// what it's for behind an ⓘ (tooltip), the control, and an error (help with validateStatus) or a note
// (extra) under it only when there's something to say.

const meta = {
  title: 'Prism/Data Entry/Input Field',
  component: InputField,
  parameters: { layout: 'padded' },
  args: { label: 'Dataset name', htmlFor: 'story-name', optional: false },
  argTypes: {
    tooltip: { control: 'text' },
    help: { control: 'text' },
    validateStatus: { control: 'select', options: [undefined, 'error', 'warning'] },
    extra: { control: 'text' },
  },
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <InputField {...args}>
        <Input id={args.htmlFor} placeholder="Super Rugby 2026" />
      </InputField>
    </div>
  ),
};

export default meta;

export const Default = {};

export const Optional = { args: { label: 'Description', htmlFor: 'story-description', optional: true } };

export const WithTooltip = {
  name: 'With a tooltip',
  args: {
    label: 'Field position layout',
    htmlFor: 'story-field',
    optional: true,
    tooltip: 'The field a Location section draws on. Leave empty if sessions don’t code positions.',
  },
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <InputField {...args}>
        <Select
          id={args.htmlFor}
          allowClear
          placeholder="None"
          style={{ width: '100%' }}
          options={['Soccer', 'Rugby', 'Basketball'].map((v) => ({ value: v, label: v }))}
        />
      </InputField>
    </div>
  ),
};

export const WithError = {
  name: 'With an error',
  args: { label: 'Dataset name', htmlFor: 'story-name-error', validateStatus: 'error', help: 'Give the dataset a name to continue.' },
};

/** A note (extra) answers what's entered, and changes with it. */
export const WithNote = {
  name: 'With a note',
  render: function Render() {
    const [before, setBefore] = useState(3);
    return (
      <div style={{ maxWidth: 360 }}>
        <InputField label="Before the press" htmlFor="story-before" extra={`A press at 0:30 starts the clip at 0:${String(30 - before).padStart(2, '0')}.`}>
          <InputNumber id="story-before" min={0} max={30} suffix="s" style={{ width: '100%' }} value={before} onChange={(v) => setBefore(v ?? 0)} />
        </InputField>
      </div>
    );
  },
};

/** A control a `<label>` can't point at: the name is a span, and the control is labelled by it. */
export const LabelledBy = {
  name: 'Labelled by (Segmented)',
  render: function Render() {
    const id = useId();
    return (
      <div style={{ maxWidth: 360 }}>
        <InputField label="Coders pick" labelId={id} tooltip="One swaps the pick; any number adds each one.">
          <Segmented
            block
            options={[
              { value: 'one', label: 'One' },
              { value: 'many', label: 'Any number' },
            ]}
          />
        </InputField>
      </div>
    );
  },
};

/** In a Section Card: two to a row when the card has the room, as on a dataset's settings. */
export const InASectionCard = {
  name: 'In a section card',
  parameters: { layout: 'padded' },
  render: () => (
    <SectionCard title="Advanced settings" description="How the dataset behaves once it’s in use.">
      <div className="section-form">
        <div className="section-form-fields">
          {[
            ['Stream targeting', 'Which video streams tagging applies to.'],
            ['Active coding type', 'How coders work through a session.'],
            ['Location', 'How coders record where things happen on the field.'],
            ['Integration support', 'Outside tools the dataset’s tags are sent to.'],
          ].map(([label, tooltip], i) => (
            <InputField key={label} label={label} htmlFor={`story-advanced-${i}`} optional tooltip={tooltip}>
              <Select id={`story-advanced-${i}`} allowClear placeholder="None" options={[]} />
            </InputField>
          ))}
        </div>
      </div>
    </SectionCard>
  ),
};
