'use client';

import { useEffect, useId, useState } from 'react';
import { CheckOutlined, DownOutlined } from '@ant-design/icons';
import { Button, Card } from 'antd';
import { sectionCardVars, useSectionCardTokens } from './sectionCardTokens';
import './SectionCard.css';

// Code-V1 "Card / Basic" as a page section (settings, an overview; 166:19490): a title and a line on
// what it's for in the head, the controls in the body. An action can sit at the head's end (Delete
// Dataset); a section can fold away behind its head (Advanced Settings); one with nothing in its body
// is just the head. A card with `save` keeps its changes until they're saved: Save (and, with changes,
// Cancel) at its foot, a dot by its title while it has unsaved changes, and Saved on the button for a
// moment once they're kept, rather than a toast.

/**
 * @param {object} props
 * @param {import('react').ReactNode} props.title
 * @param {import('react').ReactNode} [props.description]
 * @param {import('react').ReactNode} [props.extra] At the head's end.
 * @param {boolean} [props.collapsible] The head opens and closes the body.
 * @param {boolean} [props.defaultOpen] For a collapsible card; closed by default.
 * @param {import('react').ReactNode} [props.children] The body.
 * @param {{ dirty: boolean, onSave: () => boolean | void, onCancel: () => void, invalid?: boolean }} [props.save] Its changes wait for
 *   Save. onSave returns false when they can't be kept yet (something required is empty). invalid: Save can't be pressed.
 */
export function SectionCard({ title, description, extra, collapsible = false, defaultOpen = false, children, save }) {
  const { token, tokens } = useSectionCardTokens();
  const [open, setOpen] = useState(defaultOpen);
  // Just saved: the button says so for a moment.
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!saved) return undefined;
    const timer = setTimeout(() => setSaved(false), 1200);
    return () => clearTimeout(timer);
  }, [saved]);
  const dirty = Boolean(save?.dirty);
  const bodyId = useId();
  const showBody = Boolean(children) && !collapsible;

  // The title at 16/24 (Prism's Text LG) in colorText at the normal weight: a step above the 14/22 field
  // labels in its body, so the card reads as a section rather than one more field. What it's for under it
  // at 14/22, the regular weight, in colorTextSecondary.
  const head = (
    <span className="section-card-heading">
      <span
        className="section-card-title"
        style={{
          color: token.colorText,
          fontSize: token.fontSizeLG,
          lineHeight: `${Math.round(token.fontSizeLG * token.lineHeightLG)}px`,
          fontWeight: token.fontWeightNormal,
        }}
      >
        {title}
        {dirty && <span className="section-card-unsaved" role="img" aria-label="Unsaved changes" />}
      </span>
      {description && (
        <span
          className="section-card-description"
          style={{
            color: token.colorTextSecondary,
            fontSize: token.fontSize,
            lineHeight: `${Math.round(token.fontSize * token.lineHeight)}px`,
            fontWeight: token.fontWeightLight,
            letterSpacing: 'normal',
          }}
        >
          {description}
        </span>
      )}
    </span>
  );

  return (
    <Card
      className="section-card"
      style={{
        // 16px in (12px on a phone): at a form's width, the theme's 24px made each card feel padded out.
        '--section-card-pad-wide': `${token.padding}px`,
        '--section-card-pad-narrow': `${token.paddingSM}px`,
        // The head's tint and its rows' (Section Card's headerBg, itemHeaderBg), from this theme.
        ...sectionCardVars(tokens),
      }}
      title={
        collapsible ? (
          <button type="button" className="section-card-toggle" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((o) => !o)}>
            {head}
            <DownOutlined className="section-card-chevron" style={{ fontSize: token.fontSize }} />
          </button>
        ) : (
          head
        )
      }
      extra={extra && <span className="icon-actions-narrow">{extra}</span>}
      styles={{
        header: { padding: 'var(--section-card-pad)', minHeight: 0, borderBottom: showBody ? undefined : 'none' },
        body: showBody
          ? { padding: 'var(--section-card-pad)', display: 'flex', flexDirection: 'column', gap: token.padding }
          : collapsible
            ? { padding: 0 }
            : { display: 'none' },
      }}
    >
      {collapsible ? (
        // Folded away, the body grows to its height and fades in as it opens (and shrinks back), its
        // line under the head going with it; closed, it's inert.
        <div id={bodyId} className="section-card-reveal" data-open={open || undefined} inert={!open || undefined}>
          <div className="section-card-reveal-inner">
            <div
              style={{
                padding: 'var(--section-card-pad)',
                display: 'flex',
                flexDirection: 'column',
                gap: token.padding,
                borderTop: `${token.lineWidth}px solid ${token.colorBorderSecondary}`,
              }}
            >
              {children}
            </div>
          </div>
        </div>
      ) : (
        children
      )}
      {save && (!collapsible || open) && (
        // Under the body, its full width: Cancel (once there's something to cancel), then Save.
        <div
          className="section-card-foot"
          style={{
            margin: collapsible ? 0 : '0 calc(-1 * var(--section-card-pad)) calc(-1 * var(--section-card-pad))',
            padding: `${token.paddingSM}px var(--section-card-pad)`,
          }}
        >
          {dirty && <Button onClick={save.onCancel}>Cancel</Button>}
          <Button
            type="primary"
            icon={saved ? <CheckOutlined /> : undefined}
            disabled={!dirty || save.invalid}
            onClick={() => {
              if (save.onSave() === false) return;
              setSaved(true);
            }}
          >
            {saved ? 'Saved' : 'Save'}
          </Button>
        </div>
      )}
    </Card>
  );
}
