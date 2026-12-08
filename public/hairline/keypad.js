/**
 * Keypad: a coding pad with its display slot and twelve key wells, and no keys
 * in any of them, the empty state of a code set with no codes yet. Each well
 * is its opening on the pad's top and its floor, a smaller ring inside, as its walls taper; the
 * floor shows as far as the opening lets it. The pointer is put on the pad's top, which never moves, and each well
 * deepens with its nearness to it, on its own spring, as if pressed. At rest
 * the wells are shallow, deepest at the first, where the first code would go,
 * and that one is bright. The slider is the reach, in cells.
 */
const {
  Cam, clamp, facing, fit, open, poly, prism, proj, ringAt, rings, rrect, run, unproj,
  spring, stepS, disposer, mk, pointer, put, reflect, register, solid,
} = HL;

const COLS = 4, ROWS = 3, CELL = 22, KEY = 17, M = 9, T = 12, DMAX = 9, TAPER = 3.5;
const KX = M, KY = M + 22, X1 = KX + COLS * CELL + M, Y1 = KY + ROWS * CELL + M;

/** The share of full depth at u reaches from the pointer: 1, falling to a floor of .12. */
const falloff = (u) => (u <= 0 ? 1 : u >= 1 ? 0.12 : 1 - u * u * (3 - 2 * u) * 0.88);

/** Whether a screen point lies inside a closed screen polygon. */
function inside([x, y], pts) {
  let hit = false;
  for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
    const [xa, ya] = pts[a], [xb, yb] = pts[b];
    if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) hit = !hit;
  }
  return hit;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let R = value * CELL, over = null;

  const C = Cam(45, 0.5, 1.86);
  fit(C, [[0, 0, -2], [X1, Y1, -2], [X1, 0, -2], [0, Y1, -2], [0, 0, T]], 200, 170);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [pr, pi] = rings(0, 0, X1, Y1, 9, 2);
  reflect(svg, g, P, front, pr, 0, 14);
  put(solid(g), prism(P, front, pr, pi, 0, T));

  /** A socket on the pad's top: its opening, and its floor, a smaller ring (the walls taper in), drawn
      as far as the opening lets it show. */
  function well(x0, y0, x1, y1, r) {
    const ring = rrect(x0, y0, x1, y1, r, 6), mouth = ringAt(P, ring, T);
    const floor = rrect(x0 + TAPER, y0 + TAPER, x1 - TAPER, y1 - TAPER, r - TAPER / 2, 6);
    const lip = mk("path", { d: poly(mouth), class: "nf" }, g), seam = mk("path", { class: "nf lo" }, g);
    return {
      lip,
      depth(d) {
        const z = T - d, seen = run(floor, (q) => inside(P(q.u, q.v, z), mouth));
        const pts = ringAt(P, seen, z);
        seam.setAttribute("d", seen.length === floor.length ? poly(pts) : pts.length > 1 ? open(pts) : "");
      },
    };
  }

  // The display slot along the back: the pad's screen, shallow and still.
  well(KX + 2.5, M, KX + COLS * CELL - 2.5, M + 13, 3).depth(3);

  // The key wells, row by row from the back. At rest they're shallow, deepest at the first.
  const keys = [];
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < COLS; i++) {
      const x0 = KX + i * CELL + (CELL - KEY) / 2, y0 = KY + j * CELL + (CELL - KEY) / 2;
      const d0 = 1.4 + 4 * Math.exp(-(i * i + j * j) / 2.2);
      keys.push({ i, j, d0, w: well(x0, y0, x0 + KEY, y0 + KEY, 3.6), sp: spring(d0, { eps: 0.02 }), drawn: NaN });
    }
  const first = keys[0];
  let lit = first;
  first.w.lip.classList.add("hi");

  const B = register(stage, (dt) => {
    let moving = false;
    for (const k of keys) {
      if (stepS(k.sp, dt)) moving = true;
      const d = clamp(k.sp.x, 0.8, DMAX);
      if (d !== k.drawn) { k.drawn = d; k.w.depth(d); }
    }
    return moving;
  });
  bag.add(B.unregister);

  /** The key cell under a point on the pad's top, or null off the keys. */
  const cellAt = ([x, y]) => {
    const i = Math.floor((x - KX) / CELL), j = Math.floor((y - KY) / CELL);
    return i >= 0 && i < COLS && j >= 0 && j < ROWS ? keys[j * COLS + i] : null;
  };

  function retarget() {
    const on = over && over[0] > -4 && over[0] < X1 + 4 && over[1] > -4 && over[1] < Y1 + 4 ? over : null;
    for (const k of keys) {
      if (!on) { k.sp.t = k.d0; continue; }
      const dx = KX + (k.i + 0.5) * CELL - on[0], dy = KY + (k.j + 0.5) * CELL - on[1];
      k.sp.t = DMAX * falloff(Math.hypot(dx, dy) / R);
    }
    const under = on ? cellAt(on) : null, want = under ?? (on ? null : first);
    if (want !== lit) {
      lit?.w.lip.classList.remove("hi");
      want?.w.lip.classList.add("hi");
      lit = want;
    }
    read.textContent = under ? `well ${under.i + 1}·${under.j + 1} · 0` : "rest";
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], T); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v * CELL; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "keypad",
  means: "A coding pad with its key wells empty: the wells near the pointer sink, as if pressed, with no key in any of them.",
  rules: [1, 3, 5, 9],
  range: [1, 1.6, 2.4],
  tour: [[168, 178], [236, 196], null],
  mount,
});
