// Confirm Dialog is now Dialog (src/components/Dialog): the same hook, for any action. Kept under its old
// name so the call sites that ask before a delete or a discard needn't change.
export { useDialog as useConfirm } from '../Dialog';
