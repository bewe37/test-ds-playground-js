'use client';

import { QuestionCircleOutlined } from '@ant-design/icons';
import { theme as antdTheme } from 'antd';
import { Tip } from '../../../../components/Tip';

// Figma's "Form Label Vertical": the label, then a question mark whose tooltip explains it.

/** @param {{ children: import('react').ReactNode, help?: string, htmlFor?: string }} props */
export function FieldLabel({ children, help, htmlFor }) {
  const { token } = antdTheme.useToken();
  return (
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: token.marginXXS,
        paddingBottom: token.paddingXS,
        lineHeight: `${token.fontSize * token.lineHeight}px`,
      }}
    >
      <label htmlFor={htmlFor}>{children}</label>
      {help && (
        <Tip title={help}>
          <QuestionCircleOutlined tabIndex={0} aria-label={help} style={{ color: token.colorTextSecondary, fontSize: token.fontSize, outlineOffset: 2 }} />
        </Tip>
      )}
    </span>
  );
}
