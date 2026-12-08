/**
 * Drawer: an open card-index drawer, its tabbed dividers standing in it and no
 * cards between them, the empty state of a list of datasets. At rest the
 * dividers have flopped back, the front one furthest, as they do with nothing
 * to hold them up. The divider under the pointer stands up and lifts; those in
 * front lean forward and those behind lean back, staggered outwards from it,
 * so the empty space either side of it opens. Each divider's number is dots on
 * its tab. The slider is the stagger, in ms.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, proj, rad, ringAt, rrect, run,
  tdone, tset, tval, tween, disposer, mk, place, pointer, reflect, register,
} = HL;

const N = 4, W = 84, H = 36, G = 20, TW = 20, TH = 8, TABS = [6, 24, 42, 60], TK = 1.4;
const RESTS = [-12, -17, -23, -30], BACK = -26, FWD = 14, LIFT = 10;
const X0 = -5, X1 = W + 5, Y0 = -10, Y1 = (N - 1) * G + 34, WH = 26, WR = 6, WT = 2.4;

/** A run of points ordered left to right on screen. */
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** The drawer, which never moves: `far` is painted before the dividers, `near` after them; each entry is [d, class]. */
function drawer(P, front, outer, inner) {
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
    [poly(ringAt(P, inner, WH)), "nf"],
    [open(ringAt(P, run(inner, (q) => !front(q)), 2.5)), "nf lo"],
  ];
  const iF = LR(ringAt(P, run(inner, front), WH)), oT = LR(ringAt(P, run(outer, front), WH)), oB = LR(ringAt(P, run(outer, front), 0));
  // the front: a finger pull, and the frame a drawer's label slides into
  const hx = (X0 + X1) / 2, onFront = (ring) => ring.map((q) => P(q.u, Y1, q.v));
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
    [poly(onFront(rrect(hx - 13, 15.5, hx + 13, 21, 1.5, 4))), "nf lo"],
    [poly(onFront(rrect(hx - 8, 6, hx + 8, 10.5, 2.2, 5))), "nf"],
  ];
  return { far, near };
}

/** Divider i, back to front: its number (1 at the front), its tab's place, and its filleted outline, upright in its own plane. */
function divider(i) {
  const n = N - i, t0 = TABS[(N - 1 - i) % TABS.length];
  const shape = fillet(
    [[0, 0], [W, 0], [W, H], [t0 + TW, H], [t0 + TW, H + TH], [t0, H + TH], [t0, H], [0, H]],
    [1, 1, 3.2, 1.8, 2.6, 2.6, 1.8, 3.2],
  );
  return { n, t0, shape };
}

/** Divider i leaning th degrees (negative leans back) and lifted by `lift`: its paths, and where its dots sit. */
function pose(P, i, t0, shape, n, th, lift) {
  const yb = i * G, s = Math.sin(rad(th)), c = Math.cos(rad(th));
  const w = (u, v) => P(u, yb + v * s, v * c + lift);
  const wb = (u, v) => P(u, yb + v * s - TK * c, v * c + TK * s + lift);
  const dots = [];
  for (let k = 0; k < n; k++) dots.push(w(t0 + TW / 2 + (k - (n - 1) / 2) * 3.8, H + TH / 2));
  return { back: poly(shape.map((p) => wb(p[0], p[1]))), face: poly(shape.map((p) => w(p[0], p[1]))), dots };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  // Fitted to the drawer with a divider lifted and the front one leaning forward, so no pose leaves the frame.
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[X0, Y0, 0], [X1, Y1, -8], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, H + TH], [X1, Y0, H + TH + LIFT], [X1, Y1, H]], 200, 166);
  const P = proj(C), front = facing(C);
  const outer = rrect(X0, Y0, X1, Y1, WR, 6), inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
  const paths = drawer(P, front, outer, inner);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 14);
  for (const [d, cls] of paths.far) mk("path", { d, class: cls }, g);

  const divs = [];
  for (let i = 0; i < N; i++) {
    const { n, t0, shape } = divider(i);
    const grp = mk("g", {}, g);
    const back = mk("path", { class: "lo" }, grp), face = mk("path", { class: "sil" }, grp);
    const dots = [];
    for (let k = 0; k < n; k++) dots.push(mk("circle", { r: 1.05, class: "dot off" }, grp));
    divs.push({ n, t0, shape, back, face, dots, a: tween(RESTS[i]), z: tween(0) });
  }
  // At rest the eye starts at the front divider, the first one a card would go behind.
  divs[N - 1].face.classList.add("hi");

  for (const [d, cls] of paths.near) mk("path", { d, class: cls }, g);

  // The hit test reads the dividers' RESTING tops, which never move: the nearest one to the pointer, within reach.
  const tops = divs.map((_, i) => P(W / 2, i * G + H * Math.sin(rad(RESTS[i])), H * Math.cos(rad(RESTS[i]))));
  function hit([x, y]) {
    let best = -1, bd = Infinity;
    tops.forEach(([tx, ty], i) => { const d = Math.hypot((x - tx) / 2.2, y - ty); if (d < bd) { bd = d; best = i; } });
    return bd < 30 ? best : -1;
  }

  const last = divs.map(() => ({ th: NaN, z: NaN }));
  function draw(i, th, lift) {
    if (last[i].th === th && last[i].z === lift) return;
    last[i] = { th, z: lift };
    const dv = divs[i], q = pose(P, i, dv.t0, dv.shape, dv.n, th, lift);
    dv.back.setAttribute("d", q.back);
    dv.face.setAttribute("d", q.face);
    dv.dots.forEach((el, k) => place(el, q.dots[k]));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    divs.forEach((dv, i) => { draw(i, tval(dv.a, now), tval(dv.z, now)); if (!tdone(dv.a, now) || !tdone(dv.z, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  /** Stands divider a up (-1 lets them all flop back). The stagger spreads out from the one touched, or let go. */
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    divs.forEach((dv, i) => {
      const delay = Math.abs(i - from) * stag;
      const th = a < 0 ? RESTS[i] : i < a ? BACK : i > a ? FWD : 0;
      tset(dv.a, th, now, delay); tset(dv.z, a === i ? LIFT : 0, now, delay);
      dv.face.classList.toggle("hi", a < 0 ? i === N - 1 : i === a);
      dv.dots.forEach((el) => el.setAttribute("class", i === a ? "dot m" : "dot off"));
    });
    read.textContent = a < 0 ? "rest" : `tab ${divs[a].n} · 0`;
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "drawer",
  means: "An index drawer with its dividers standing and no cards between them: the one under the pointer stands up.",
  rules: [1, 2, 5, 10],
  range: [0, 45, 90],
  tour: [[230, 150], [170, 110], null],
  mount,
});
