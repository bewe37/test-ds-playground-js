// Where Storybook runs: its stories are the workbench behind these pages. Set NEXT_PUBLIC_STORYBOOK_URL
// where it's hosted; locally it's `npm run storybook`'s port.
export const STORYBOOK_URL =
  process.env.NEXT_PUBLIC_STORYBOOK_URL ?? "http://localhost:6006";

/** @param {string} id A story's id, as Storybook's index lists it. */
export const storyUrl = (id) => `${STORYBOOK_URL}/?path=/story/${id}`;
