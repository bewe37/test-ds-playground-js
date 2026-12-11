import { PlusOutlined } from '@ant-design/icons';
import { Button, Flex, Input, Tag, theme as antdTheme } from 'antd';
import { SectionCard, useSectionCardTokens } from '../components/SectionCard';
import { InputField } from '../components/InputField';
import { wizardVars } from '../app/(code)/datasets/new/wizardVars';
import '../app/(code)/datasets/new/wizard.css';

// Prism's Section Card: a section of a settings page (a dataset's, a code's, a match's). Its head, the
// section's name and what it's for, is tinted (headerBg), and the rows in it (a stream tag, a field) a
// step quieter (itemHeaderBg), so each reads as a thing on the card rather than an outline on it.

const meta = {
  title: 'Prism/Layout/Section Card',
  component: SectionCard,
  parameters: { layout: 'padded' },
  args: {
    title: 'Match fields',
    description: 'Typed in, like the weather or the crowd.',
    collapsible: false,
    defaultOpen: false,
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    collapsible: { control: 'boolean' },
    defaultOpen: { control: 'boolean', if: { arg: 'collapsible' } },
  },
};
export default meta;

/** The app's settings rows read their colours and type from these, as they do on a settings page. */
function Rows({ children }) {
  const { token } = antdTheme.useToken();
  return (
    <div className="wizard-embed" style={wizardVars(token)}>
      <Flex vertical gap={8}>
        {children}
      </Flex>
    </div>
  );
}

/** A row's head: its name, what it is, and the chevron that opens it. */
function RowHead({ name, chips }) {
  return (
    <div className="wizard-card-bar">
      <div className="wizard-card-head">
        <span className="wizard-card-name">{name}</span>
        <span className="wizard-chips">
          {chips.map((chip) => (
            <Tag key={chip}>{chip}</Tag>
          ))}
        </span>
      </div>
    </div>
  );
}

const fields = (
  <Rows>
    <section className="wizard-card" data-open>
      <RowHead name="Weather" chips={['Pick from a list', 'Dry, Wet']} />
      <div className="wizard-card-body">
        <InputField label="Field name" htmlFor="story-field-name">
          <Input id="story-field-name" defaultValue="Weather" />
        </InputField>
      </div>
    </section>
    <section className="wizard-card">
      <RowHead name="Attendance" chips={['Whole number']} />
    </section>
  </Rows>
);

const addField = (
  <Button icon={<PlusOutlined />} onClick={() => {}}>
    Add field
  </Button>
);

export const Playground = {
  render: (args) => (
    <SectionCard {...args} extra={addField}>
      {fields}
    </SectionCard>
  ),
};

export const AllVariants = {
  render: () => (
    <Flex vertical gap={16}>
      <SectionCard title="Basic information" description="Its name, what its sessions are called, and the field they’re coded on.">
        <InputField label="Dataset name" htmlFor="story-name">
          <Input id="story-name" defaultValue="ATP Tour 2026" />
        </InputField>
      </SectionCard>
      <SectionCard title="Match fields" description="Typed in, like the weather or the crowd." extra={addField}>
        {fields}
      </SectionCard>
      <SectionCard title="Advanced settings" description="How the dataset behaves once it’s in use." collapsible>
        <InputField label="Stream targeting" htmlFor="story-streams">
          <Input id="story-streams" placeholder="None" />
        </InputField>
      </SectionCard>
    </Flex>
  ),
};

/** The card's colour tokens in the current mode: switch the toolbar's mode to see the other. */
export const Tokens = {
  render: function TokensStory() {
    const { token, tokens } = useSectionCardTokens();
    const rows = [
      ['headerBg', 'The card’s head', 'colorFillQuaternary at 60%'],
      ['itemHeaderBg', 'A row’s head, in the card', 'colorFillQuaternary at 40%'],
    ];
    return (
      <table style={{ borderCollapse: 'collapse', color: token.colorText, fontFamily: token.fontFamily, fontSize: token.fontSize }}>
        <tbody>
          {rows.map(([name, what, from]) => (
            <tr key={name} style={{ borderBottom: `1px solid ${token.colorSplit}` }}>
              <td style={{ padding: '8px 16px 8px 0' }}>
                <span
                  style={{
                    display: 'block',
                    width: 48,
                    height: 32,
                    borderRadius: token.borderRadiusSM,
                    border: `1px solid ${token.colorBorderSecondary}`,
                    background: `linear-gradient(${tokens[name]}, ${tokens[name]}), ${token.colorBgContainer}`,
                  }}
                />
              </td>
              <td style={{ padding: '8px 16px 8px 0', fontFamily: token.fontFamilyCode }}>{name}</td>
              <td style={{ padding: '8px 16px 8px 0' }}>{what}</td>
              <td style={{ padding: '8px 16px 8px 0', color: token.colorTextSecondary }}>{from}</td>
              <td style={{ padding: '8px 0', fontFamily: token.fontFamilyCode, color: token.colorTextSecondary }}>{tokens[name]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  },
};
