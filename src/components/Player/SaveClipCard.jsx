'use client';

import { Button, Input } from 'antd';

// Prism "Player / Save clip card" (Figma 26245:83481): once a new clip's In and Out are set, it
// floats 16px above the controls, in the middle, to name and save it. It doesn't take focus, so frame
// steps go on adjusting the clip; Enter saves and Esc discards from the bar or the name field. It
// floats, so the controls never move.

/**
 * @param {object} props
 * @param {string} props.title
 * @param {(title: string) => void} props.onTitleChange
 * @param {() => void} props.onSave
 * @param {() => void} props.onDiscard
 * @param {string} props.placeholder What it's called if left unnamed.
 */
export function SaveClipCard({ title, onTitleChange, onSave, onDiscard, placeholder }) {
  return (
    <div
      className="player-save-card"
      role="group"
      aria-label="Save clip"
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.stopPropagation();
        onDiscard();
      }}
    >
      <Input
        aria-label="Clip name"
        placeholder={placeholder}
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        onPressEnter={onSave}
        className="player-save-card-title"
      />
      <span className="player-divider" aria-hidden />
      <Button type="text" onClick={onDiscard}>
        Discard
      </Button>
      <Button type="primary" onClick={onSave}>
        Save clip
      </Button>
    </div>
  );
}
