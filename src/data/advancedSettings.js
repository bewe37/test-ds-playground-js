// A dataset's advanced settings: how it behaves once it's in use. Shared by the new-dataset wizard (its
// last step) and the dataset's Settings, so both offer the same choices and save the same keys. Each
// is optional: left empty, the behavior isn't set.
//
// The choices shown in the product so far are All streams, Reactive and Localised; the rest of each
// list stands in until the full lists are known.

/** @typedef {{ key: 'streamTargeting' | 'codingType' | 'location' | 'integration', label: string, help: string, options: string[] }} AdvancedField */

/** @type {AdvancedField[]} */
export const advancedFields = [
  {
    key: 'streamTargeting',
    label: 'Stream targeting',
    help: 'Which video streams tagging applies to.',
    options: ['All streams', 'Main broadcast only', 'Chosen per session'],
  },
  { key: 'codingType', label: 'Active coding type', help: 'How coders work through a session.', options: ['Reactive', 'Proactive'] },
  { key: 'location', label: 'Location', help: 'How coders record where things happen on the field.', options: ['Localised', 'Zones', 'Exact position'] },
  { key: 'integration', label: 'Integration support', help: 'Outside tools the dataset’s tags are sent to.', options: ['Data feed', 'API'] },
];

/** The choice made for each, in the fields' order, for a summary. @param {Record<string, string | undefined>} advanced */
export const advancedSummary = (advanced) => advancedFields.map((f) => advanced[f.key]).filter(Boolean);
