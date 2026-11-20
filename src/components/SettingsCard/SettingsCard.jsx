'use client';

import { useId, useState } from 'react';
import { DownOutlined } from '@ant-design/icons';
import { Card, theme as antdTheme } from 'antd';
import './SettingsCard.css';

// Code-V1 "Card / Basic" as a settings section (Dataset Settings, 166:19490): a title and a line on
// what it's for in the head, the controls in the body. An action can sit at the head's end (Delete
// Dataset); a section can fold away behind its head (Advanced Settings); one with nothing in its body
// is just the head.

/**
 * @param {object} props
 * @param {import('react').ReactNode} props.title
 * @param {import('react').ReactNode} [props.description]
 * @param {import('react').ReactNode} [props.extra] At the head's end.
 * @param {boolean} [props.collapsible] The head opens and closes the body.
 * @param {boolean} [props.defaultOpen] For a collapsible card; closed by default.
 * @param {import('react').ReactNode} [props.children] The body.
 */
export function SettingsCard({ title, description, extra, collapsible = false, defaultOpen = false, children }) {
  const { token } = antdTheme.useToken();
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  const showBody = Boolean(children) && (!collapsible || open);

  const head = (
    <span className="settings-card-heading">
      {/* Figma's 16/24 at the normal weight (500), not antd's card title weight (600). */}
      <span
        className="settings-card-title"
        style={{ fontSize: token.fontSizeLG, lineHeight: `${token.fontSizeLG * token.lineHeightLG}px`, fontWeight: token.fontWeightNormal }}
      >
        {title}
      </span>
      {description && (
        <span className="settings-card-description" style={{ fontWeight: 400, lineHeight: `${token.fontSize * token.lineHeight}px` }}>
          {description}
        </span>
      )}
    </span>
  );

  return (
    <Card
      className="settings-card"
      title={
        collapsible ? (
          <button type="button" className="settings-card-toggle" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((o) => !o)}>
            {head}
            <DownOutlined className="settings-card-chevron" style={{ fontSize: token.fontSize }} />
          </button>
        ) : (
          head
        )
      }
      extra={extra}
      styles={{
        header: { padding: token.padding, minHeight: 0, borderBottom: showBody ? undefined : 'none' },
        body: showBody ? { padding: token.padding, display: 'flex', flexDirection: 'column', gap: token.padding } : { display: 'none' },
      }}
    >
      {/* The toggle's target; the body around it is hidden while the card is closed. */}
      <div id={bodyId} style={{ display: 'contents' }}>
        {children}
      </div>
    </Card>
  );
}
