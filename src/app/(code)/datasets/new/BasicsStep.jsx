'use client';

import { useId } from 'react';
import { Input, Select } from 'antd';
import { InputField } from '../../../../components/InputField';
import { FieldPreview } from './FieldPreview';
import { fieldLayouts } from './wizardData';

// Step 1, Basics (Paper: New dataset · 1 Basics): the dataset's name, what its sessions are called,
// what it's for, and the field a Location coding section draws on, with a drawing of that field.

/**
 * @param {{ basics: { name: string, sessionName: string, description: string, field: string | null },
 *   onChange: (change: Partial<{ name: string, sessionName: string, description: string, field: string | null }>) => void,
 *   showErrors: boolean, bare?: boolean }} props showErrors: Continue was pressed with something required left empty
 *   (or, in Settings, it's been emptied). bare: just the fields, for a Settings card; the step's own panel otherwise.
 */
export function BasicsStep({ basics, onChange, showErrors, bare = false }) {
  const id = useId();
  const nameMissing = showErrors && !basics.name.trim();
  const sessionMissing = showErrors && !basics.sessionName.trim();

  return (
    <div className={bare ? 'section-form-fields' : 'wizard-panel'}>
      <InputField label="Dataset name" htmlFor={`${id}-name`} validateStatus={nameMissing ? 'error' : undefined} help={nameMissing && 'Give the dataset a name to continue.'}>
        <Input
          id={`${id}-name`}
          autoFocus={!bare}
          placeholder="Super Rugby 2026"
          value={basics.name}
          status={nameMissing ? 'error' : undefined}
          aria-invalid={nameMissing || undefined}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </InputField>
      <InputField label="Session name" htmlFor={`${id}-session`} validateStatus={sessionMissing ? 'error' : undefined} help={sessionMissing && 'Say what each session is called, like Match or Game.'}>
        <Input
          id={`${id}-session`}
          placeholder="Match"
          value={basics.sessionName}
          status={sessionMissing ? 'error' : undefined}
          aria-invalid={sessionMissing || undefined}
          onChange={(e) => onChange({ sessionName: e.target.value })}
        />
      </InputField>
      <InputField label="Description" htmlFor={`${id}-description`} optional>
        <Input.TextArea
          id={`${id}-description`}
          placeholder="What it’s for, and who codes it"
          autoSize={{ minRows: 3, maxRows: 6 }}
          value={basics.description}
          onChange={(e) => onChange({ description: e.target.value })}
        />
      </InputField>
      <InputField
        label="Field position layout"
        htmlFor={`${id}-field`}
        optional
        tooltip="The field a Location section draws on. Leave empty if sessions don’t code positions."
      >
        <Select
          id={`${id}-field`}
          allowClear
          placeholder="None"
          options={fieldLayouts}
          value={basics.field ?? undefined}
          onChange={(field) => onChange({ field: field ?? null })}
        />
        {basics.field && (
          <div className="wizard-field-preview">
            <FieldPreview layout={basics.field} />
          </div>
        )}
      </InputField>
    </div>
  );
}
