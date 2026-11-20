'use client';

import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { typography } from '../../theme';
import { AnnotationCard, drawTools } from './AnnotationCard';
import { AnnotationFrame, DrawingSurface } from './AnnotationDrawing';
import { CentredAnchor } from './CentredAnchor';
import { annotationVars, usePlayerTokens } from '../playerTokens';
import './Player.css';

// Annotation mode: drawing on the paused frame, with the annotation card (the note, tools, colours,
// hold, Discard and Post). PlayerControls runs it from its Annotation button (C), with the card
// floating above the bar and the drawing over the video. Annotator is the same on its own, over
// whatever it's put in (positioned), with the card 24px above that element's bottom.
// Keys, off the note: P A L O R T pick a tool, ⌘/Ctrl+Z undoes and ⇧ redoes, Esc discards. In the
// note, Enter posts.

// A new drawing starts in yellow, which reads on grass, shirts and crowd alike.
const defaultColor = '#FADB14';

// Undo history: every drawn shape, and every change to one, is a step.
function history(state, action) {
  const { past, present, future } = state;
  switch (action.type) {
    case 'add':
      return {
        past: [...past, present],
        present: [...present, action.shape],
        future: [],
      };
    // A shape moved, resized, recoloured or resized: it, as it is now.
    case 'replace':
      return {
        past: [...past, present],
        present: present.map((shape) => (shape.id === action.shape.id ? action.shape : shape)),
        future: [],
      };
    case 'remove':
      return {
        past: [...past, present],
        present: present.filter((shape) => shape.id !== action.id),
        future: [],
      };
    case 'undo':
      return past.length
        ? {
            past: past.slice(0, -1),
            present: past.at(-1),
            future: [present, ...future],
          }
        : state;
    case 'redo':
      return future.length
        ? {
            past: [...past, present],
            present: future[0],
            future: future.slice(1),
          }
        : state;
    default:
      return state;
  }
}

// Keys typed into a field, or meant for a popup or its open trigger, aren't shortcuts. (A radio or
// checkbox isn't typed into: a Segmented's option keeps focus after it's clicked.)
const isTyping = (target) =>
  Boolean(
    target.closest?.('input:not([type="radio"]):not([type="checkbox"]), textarea, select, [contenteditable="true"], .ant-popover, .ant-dropdown, [data-open]'),
  );

/**
 * @typedef {import('./AnnotationCard').AnnotationNote & { shapes: import('./AnnotationDrawing').AnnotationShape[] }} AnnotationPost
 */

/**
 * One annotation being made: the drawing, put into `stage` (the element the video fills,
 * positioned), and the card, rendered where this is. Mounted while annotating, so each starts afresh.
 * @param {object} props
 * @param {HTMLElement | null} props.stage
 * @param {number} props.aspect The video's width over its height.
 * @param {{ name: string, avatar?: string }} props.user
 * @param {string} props.time Where it's pinned, e.g. "0:05".
 * @param {(annotation: AnnotationPost) => void} props.onPost
 * @param {() => void} props.onDiscard
 * @param {import('./AnnotationDrawing').AnnotationShape[]} [props.defaultShapes]
 * @param {string} [props.defaultText]
 * @param {import('../PlaylistPanel/VoiceNote').VoiceClip} [props.defaultVoice]
 * @param {import('./HoldControl').Hold} [props.defaultHold]
 * @param {string | null} [props.defaultSelectedId] A shape to start with selected (one clicked on the video).
 * @param {boolean} [props.editing] A posted one, opened to change: Save and Cancel, in place of Post and Discard.
 * @param {boolean} [props.shortcuts]
 * @param {boolean} [props.autoFocus]
 */
export function AnnotationSession({
  stage,
  aspect,
  user,
  time,
  onPost,
  onDiscard,
  defaultShapes = [],
  defaultText,
  defaultVoice,
  defaultHold,
  defaultSelectedId = null,
  editing = false,
  shortcuts = true,
  autoFocus = true,
}) {
  const [tool, setTool] = useState('pen');
  // The colour and size the next shape is drawn in.
  const [color, setColor] = useState(defaultColor);
  const [size, setSize] = useState('m');
  const [drawing, dispatch] = useReducer(history, {
    past: [],
    present: defaultShapes,
    future: [],
  });
  const shapes = drawing.present;
  // A shape picked on the frame: the card's colour and size are its, and change it; Delete removes it.
  // (Gone with an undo, it's simply no longer selected.)
  const [selectedId, setSelectedId] = useState(defaultSelectedId);
  const selected = shapes.find((s) => s.id === selectedId) ?? null;
  const restyle = (patch) => {
    if (selected) dispatch({ type: 'replace', shape: { ...selected, ...patch } });
  };

  // The latest, for the key listener.
  const latest = useRef(null);
  useLayoutEffect(() => {
    latest.current = { selected, onDiscard };
  });
  useEffect(() => {
    if (!shortcuts) return undefined;
    const onKeyDown = (e) => {
      if (e.defaultPrevented || isTyping(e.target)) return;
      const run = (fn) => {
        e.preventDefault();
        fn();
      };
      const { selected: picked, onDiscard: discard } = latest.current;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') return run(() => dispatch({ type: e.shiftKey ? 'redo' : 'undo' }));
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') return run(() => dispatch({ type: 'redo' }));
      if (e.metaKey || e.ctrlKey || e.altKey) return undefined;
      // Esc lets go of a selected shape first, then discards.
      if (e.key === 'Escape') return run(picked ? () => setSelectedId(null) : discard);
      if (picked && (e.key === 'Delete' || e.key === 'Backspace'))
        return run(() => {
          dispatch({ type: 'remove', id: picked.id });
          setSelectedId(null);
        });
      const tool = drawTools.find((t) => t.keys.toLowerCase() === e.key.toLowerCase());
      if (tool) return run(() => setTool(tool.key));
      return undefined;
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcuts]);

  return (
    <>
      {stage &&
        createPortal(
          <AnnotationFrame aspect={aspect} className="player-annotation-drawing">
            <DrawingSurface
              aspect={aspect}
              tool={tool}
              color={color}
              size={size}
              shapes={shapes}
              onAdd={(shape) => dispatch({ type: 'add', shape })}
              onChange={(shape) => dispatch({ type: 'replace', shape })}
              selectedId={selected?.id ?? null}
              onSelect={setSelectedId}
            />
          </AnnotationFrame>,
          stage,
        )}
      <CentredAnchor className="player-annotation-card-anchor">
        <AnnotationCard
          user={user}
          time={time}
          tool={tool}
          onToolChange={setTool}
          // Picking a colour or size restyles the selected shape, and the next one drawn.
          color={selected?.color ?? color}
          onColorChange={(next) => {
            setColor(next);
            restyle({ color: next });
          }}
          size={selected?.size ?? size}
          onSizeChange={(next) => {
            setSize(next);
            restyle({ size: next });
          }}
          sizeIsText={selected ? selected.tool === 'text' : tool === 'text'}
          onEscape={selected ? () => setSelectedId(null) : undefined}
          hasDrawing={shapes.length > 0}
          onPost={(note) => onPost({ ...note, shapes })}
          onDiscard={onDiscard}
          defaultText={defaultText}
          defaultVoice={defaultVoice}
          defaultHold={defaultHold}
          editing={editing}
          autoFocus={autoFocus}
        />
      </CentredAnchor>
    </>
  );
}

/**
 * Annotation mode on its own, over a still or a video that isn't in PlayerControls.
 * @param {object} props
 * @param {{ name: string, avatar?: string }} props.user
 * @param {string} props.time Where it's pinned, e.g. "0:05".
 * @param {number} [props.aspect] The picture's width over its height, 16/9 by default.
 * @param {(annotation: AnnotationPost) => void} props.onPost
 * @param {() => void} props.onDiscard
 * @param {import('./AnnotationDrawing').AnnotationShape[]} [props.defaultShapes]
 * @param {string} [props.defaultText]
 * @param {import('../PlaylistPanel/VoiceNote').VoiceClip} [props.defaultVoice]
 * @param {boolean} [props.shortcuts] On by default.
 * @param {boolean} [props.autoFocus] The note takes focus when it opens. On by default.
 */
export function Annotator({ aspect = 16 / 9, ...props }) {
  const { token, tokens } = usePlayerTokens();
  const [stage, setStage] = useState(null);
  return (
    <div
      ref={setStage}
      className="player-annotator"
      style={{
        ...annotationVars(token, tokens),
        fontFamily: token.fontFamily,
        letterSpacing: typography.style.letterSpacing,
      }}
    >
      <AnnotationSession stage={stage} aspect={aspect} {...props} />
    </div>
  );
}
