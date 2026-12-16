'use client';

import { useCallback } from 'react';
import { Modal, theme as antdTheme } from 'antd';
import { DialogBody } from './DialogBody';
import './Dialog.css';

// Prism "Modal" (Figma 422:13515): a short task in front of the page, ending in a choice. Asking before
// a delete is one use; exporting, sharing or agreeing to something are others. Centred on the screen,
// blurred behind it: the title (16px, the normal weight, as the page headings), what it's about in
// secondary text 4px under it, then Cancel and the action 16px below. 16px in from every edge, 8px
// corners, 400px wide unless `width` says otherwise. A close button at the top corner does what Cancel
// does (`closable: false` takes it away); `icon` shows before the title's words, in their line.
//
// Content longer than the dialog's 640px (or the screen less 48px, if that's shorter) scrolls inside it,
// between the title and the buttons, which stay where they are (DialogBody). The dialog grows in from its centre, as nothing on the page is its
// origin: from 96% and transparent, over 200ms, easing out; it leaves faster, in 150ms (Dialog.css).

/**
 * antd's modal.confirm with Prism's look. Render the holder once, as with Modal.useModal.
 * The action is primary; pass `okButtonProps: { danger: true }` when it destroys something. `icon` goes
 * before the title's words; the close button shows unless `closable: false`.
 * @returns {[(config: import('antd').ModalFuncProps) => ReturnType<ReturnType<typeof Modal.useModal>[0]['confirm']>, import('react').ReactElement]}
 */
export function useDialog() {
  const { token } = antdTheme.useToken();
  const [modal, holder] = Modal.useModal();
  const open = useCallback(
    ({ title, icon, content, styles, className, ...config }) =>
      modal.confirm({
        centered: true,
        icon: null,
        width: 400,
        mask: { blur: true },
        transitionName: 'prism-dialog-motion',
        closable: true,
        // Focus opens on the action, so Enter does it, unless it destroys something: then on Cancel, so
        // an Enter meant for the page behind doesn't delete.
        ...config,
        focusable: { autoFocusButton: config.okButtonProps?.danger ? 'cancel' : 'ok', ...config.focusable },
        className: ['prism-dialog', className].filter(Boolean).join(' '),
        // An icon sits in the title's line, before its words, rather than in antd's column beside the
        // whole dialog: the text keeps the dialog's full width.
        title: icon ? (
          <span className="prism-dialog-title">
            <span className="prism-dialog-icon" aria-hidden>
              {icon}
            </span>
            <span>{title}</span>
          </span>
        ) : (
          title
        ),
        content: content && <DialogBody color={token.colorTextSecondary}>{content}</DialogBody>,
        styles: { ...styles, container: { padding: token.padding, borderRadius: token.borderRadiusLG, ...styles?.container } },
      }),
    [modal, token.borderRadiusLG, token.colorTextSecondary, token.padding],
  );
  return [open, holder];
}
