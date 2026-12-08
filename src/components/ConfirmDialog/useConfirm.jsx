'use client';

import { useCallback } from 'react';
import { Modal, theme as antdTheme } from 'antd';
import './ConfirmDialog.css';

// Prism "Modal / Confirmation" (Figma 422:13515): asking before something that can't be undone, like a
// delete. Centred on the screen over the page, blurred behind it, with no icon: the question as its
// title (16px, the normal weight, as the page headings), what follows from it in secondary text 4px
// under it, then Cancel and the action 16px below. 16px in from every edge, 8px corners, 400px wide.

/**
 * antd's modal.confirm with Prism's look. Render the holder once, as with Modal.useModal.
 * @returns {[(config: import('antd').ModalFuncProps) => ReturnType<ReturnType<typeof Modal.useModal>[0]['confirm']>, import('react').ReactElement]}
 */
export function useConfirm() {
  const { token } = antdTheme.useToken();
  const [modal, holder] = Modal.useModal();
  const confirm = useCallback(
    ({ content, styles, className, ...config }) =>
      modal.confirm({
        centered: true,
        icon: null,
        width: 400,
        mask: { blur: true },
        ...config,
        className: ['prism-confirm', className].filter(Boolean).join(' '),
        content: content && <span style={{ color: token.colorTextSecondary }}>{content}</span>,
        styles: { ...styles, container: { padding: token.padding, borderRadius: token.borderRadiusLG, ...styles?.container } },
      }),
    [modal, token.borderRadiusLG, token.colorTextSecondary, token.padding],
  );
  return [confirm, holder];
}
