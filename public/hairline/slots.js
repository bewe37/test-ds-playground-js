/**
 * Slots: a playlist's card tray with its grooves bare, the empty state of a
 * playlist with no clips yet. Where a clip would stand, a dashed outline
 * stands instead: at rest, half up in the back groove, where the first clip
 * goes, and that groove is bright. The groove under the pointer takes the
 * outline, which slides along the tray to it and rises, and the bright. The
 * slider is how far the outline lifts out of its groove when picked.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, proj, rad, ringAt, rrect, run, unproj,
  tdone, tset, tval, tween, disposer, mk, pointer, reflect, register,
} = HL;

const N = 6, W = 76, H = 44, G = 14, R = 3.4, REST_H = 0.8, LEAN = -10;
const X0 = -6, X1 = W + 6, Y0 = -10, Y1 = (N - 1) * G + 12, WH = 16, WR = 6, WT = 2.4;

/** A run of points ordered left to right on screen. */
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** The tray, which never moves: `far` is painted before the outline, `near` after it; each entry is [d, class]. */
function tray(P, front, outer, inner) {
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
    [poly(ringAt(P, inner, WH)), "nf"],
    [open(ringAt(P, run(inner, (q) => !front(q)), 2.5)), "nf lo"],
  ];
  const iF = LR(ringAt(P, run(inner, front), WH)), oT = LR(ringAt(P, run(outer, front), WH)), oB = LR(ringAt(P, run(outer, front), 0));
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
  ];
  return { far, near };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value;

  const C = Cam(45, 0.5, 1.78);
  fit(C, [[X0, Y0, 0], [X1, Y1, -8], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, H + 16], [X1, Y0, H + 16]], 200, 170);
  const P = proj(C), front = facing(C);
  const outer = rrect(X0, Y0, X1, Y1, WR, 6), inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
  const paths = tray(P, front, outer, inner);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 12);
  for (const [d, cls] of paths.far) mk("path", { d, class: cls }, g);

  // The grooves on the floor, one a slot, back to front: a slim rounded slot cut across the tray.
  const grooves = [];
  for (let i = 0; i < N; i++) {
    const ring = rrect(4, i * G - 1.2, W - 4, i * G + 1.2, 1.2, 4);
    grooves.push(mk("path", { d: poly(ringAt(P, ring, 0.4)), class: "nf lo" }, g));
  }

  // Where a clip would stand: a dashed card outline, leaning back a little, rising out of its groove.
  const ghost = mk("path", { class: "dash nf sil" }, g);
  const at = tween(0), rise = tween(REST_H * H), up = tween(0);

  for (const [d, cls] of paths.near) mk("path", { d, class: cls }, g);

  let drawn = "";
  function draw(slot, h, z) {
    const yb = slot * G, s = Math.sin(rad(LEAN)), c = Math.cos(rad(LEAN));
    // The outline in its own plane (u across the tray, v up from the groove), as tall as it has risen.
    const ring = rrect(0, 0, W, Math.max(h, 2 * R + 0.5), R, 5);
    const d = poly(ring.map((q) => P(q.u, yb + q.v * s, q.v * c + z)));
    if (d !== drawn) { ghost.setAttribute("d", d); drawn = d; }
  }

  const B = register(stage, (_dt, now) => {
    draw(tval(at, now), clamp(tval(rise, now), 2, H), tval(up, now));
    return !tdone(at, now) || !tdone(rise, now) || !tdone(up, now);
  });
  bag.add(B.unregister);

  let act = -2;
  /** Moves the outline to slot a and stands it up (-1 puts it back, half up in the first). */
  function setActive(a) {
    if (a === act) return;
    act = a;
    const now = performance.now(), slot = a < 0 ? 0 : a;
    tset(at, slot, now, 0);
    tset(rise, a < 0 ? REST_H * H : H, now, 0);
    tset(up, a < 0 ? 0 : lift, now, 0);
    grooves.forEach((el, i) => el.setAttribute("class", i === slot ? "nf hi" : "nf lo"));
    read.textContent = a < 0 ? "rest" : `slot ${a + 1} · 0`;
    B.wake();
  }
  setActive(-1);

  // The pointer is put on the floor, which never moves; the nearest groove within the tray is the pick.
  bag.add(pointer(stage, {
    move: (p) => {
      const [x, y] = unproj(C, p[0], p[1], 0);
      const inTray = x > X0 && x < X1 && y > Y0 && y < Y1;
      setActive(inTray ? clamp(Math.round(y / G), 0, N - 1) : -1);
    },
    leave: () => setActive(-1),
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { lift = v; if (act >= 0) { const a = act; act = -2; setActive(a); } },
    destroy: bag.dispose,
  };
}

hairline({
  name: "slots",
  means: "A playlist's card tray with its grooves bare: a dashed card stands where a clip would go, in the groove under the pointer.",
  rules: [1, 4, 5, 6],
  range: [0, 6, 12],
  tour: [[214, 150], [186, 196], null],
  mount,
});
