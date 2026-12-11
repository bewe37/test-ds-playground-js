// The one tooltip on the page: which element it's for, what it says, and where. Tips ask for it on
// hover and focus; TooltipLayer draws it. One tooltip, moved and relabelled, rather than one per
// trigger: going along a toolbar it slides to the next button and its width eases to the new label.

// How long the pointer rests before it shows, and how soon after it hides it still comes straight back.
export const TOOLTIP_DELAY = 500;
export const TOOLTIP_WARM = 300;

let state = { open: false, anchor: null, content: null, placement: 'top', warm: false, seq: 0 };
const listeners = new Set();
let pending = null;
let timer = null;
let hiddenAt = -Infinity;
// An element pressed while its tip was up: it stays down until the pointer leaves it.
let pressed = null;

const set = (next) => {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
};

const show = (anchor, content, placement) => {
  // Moving from one to another (or back within a moment) slides; from nothing, it just appears.
  const warm = state.open || performance.now() - hiddenAt < TOOLTIP_WARM;
  set({ open: true, anchor, content, placement, warm, seq: state.seq + 1 });
};

export const tooltipStore = {
  get: () => state,
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  // Hover asks after the rest (straight away while one's up); keyboard focus asks for it now.
  request(anchor, content, placement, { now = false } = {}) {
    if (anchor === pressed) return;
    clearTimeout(timer);
    pending = anchor;
    if (now || state.open || performance.now() - hiddenAt < TOOLTIP_WARM) show(anchor, content, placement);
    else
      timer = setTimeout(() => {
        if (pending === anchor && anchor.isConnected) show(anchor, content, placement);
      }, TOOLTIP_DELAY);
  },
  // A showing tip's label or placement changed (Play became Pause).
  update(anchor, content, placement) {
    if (state.open && state.anchor === anchor && (state.content !== content || state.placement !== placement)) set({ content, placement });
  },
  release(anchor) {
    if (pending === anchor) {
      clearTimeout(timer);
      pending = null;
    }
    if (pressed === anchor) pressed = null;
    if (state.open && state.anchor === anchor) {
      hiddenAt = performance.now();
      set({ open: false });
    }
  },
  // Pressed: it goes, and stays gone while the pointer's still on what was pressed.
  press(anchor) {
    pressed = anchor;
    if (pending === anchor) clearTimeout(timer);
    if (state.open && state.anchor === anchor) {
      // Not warm: the next one waits, as the press was the point of hovering.
      hiddenAt = -Infinity;
      set({ open: false });
    }
  },
  hide() {
    clearTimeout(timer);
    pending = null;
    if (state.open) {
      hiddenAt = performance.now();
      set({ open: false });
    }
  },
};
