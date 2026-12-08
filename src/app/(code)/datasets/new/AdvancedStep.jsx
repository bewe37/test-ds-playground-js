'use client';

import { Select } from 'antd';
import { SettingsField } from '../../../../components/SettingsField';
import { advancedFields } from '../../../../data/advancedSettings';

// Step 4, Advanced settings: how the dataset behaves once it's in use. Laid out as Basics is: each
// setting a SettingsField, optional as all are, what it's for behind its ⓘ; one that isn't wanted is
// cleared from its select (empty is "none"), rather than removed with a button.

/**
 * @param {{ advanced: Record<string, string | undefined>, onChange: (advanced: Record<string, string | undefined>) => void, bare?: boolean }} props
 *   bare: just the settings, for a Settings card; the step's own panel otherwise.
 */
export function AdvancedStep({ advanced, onChange, bare = false }) {
  return (
    <div className={bare ? 'settings-form-fields' : 'wizard-panel'}>
      {advancedFields.map((field) => (
        <SettingsField key={field.key} label={field.label} htmlFor={`wizard-advanced-${field.key}`} optional help={field.help}>
          <Select
            id={`wizard-advanced-${field.key}`}
            allowClear
            placeholder="None"
            value={advanced[field.key]}
            options={field.options.map((o) => ({ value: o, label: o }))}
            onChange={(value) => onChange({ ...advanced, [field.key]: value })}
          />
        </SettingsField>
      ))}
    </div>
  );
}
