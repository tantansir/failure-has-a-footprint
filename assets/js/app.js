/* Failure Has a Footprint: project page.
   No build step and no libraries. The numbers come from data.js, which
   pilot/showcase_data.py writes from the same results as the paper. */
(() => {
  "use strict";
  const D = window.FHF_DATA;
  const NS = "http://www.w3.org/2000/svg";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const S = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const H = (tag, props = {}, parent) => {
    const e = Object.assign(document.createElement(tag), props);
    if (parent) parent.appendChild(e);
    return e;
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lin = (d0, d1, r0, r1) => v => r0 + (v - d0) / (d1 - d0) * (r1 - r0);
  const ease = t => 1 - Math.pow(1 - t, 3);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const pick = path => path.split(".").reduce((o, k) => o[k], D);

  /* ------------------------------------------------------------ tooltip */
  const tip = H("div", { className: "tip" }, document.body);
  tip.setAttribute("role", "status");
  function showTip(cx, cy, title, rows) {
    tip.replaceChildren();
    if (title) H("div", { className: "t", textContent: title }, tip);
    for (const r of rows) {
      const row = H("div", { className: "r" }, tip);
      const key = H("i", {}, row);
      if (r.sq) { key.className = "sq"; key.style.background = r.color; }
      else key.style.borderColor = r.color || "transparent";
      H("span", { textContent: r.label }, row);
      H("b", { textContent: r.value }, row);
    }
    tip.classList.add("show");
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = cx + 16, y = cy - h - 14;
    if (x + w > innerWidth - 8) x = cx - w - 16;
    if (y < 8) y = cy + 18;
    tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
  function hideTip() { tip.classList.remove("show"); tip.style.transform = "translate(-999px,-999px)"; }

  function tableView(root, head, rows) {
    const d = H("details", { className: "tableview" }, root);
    H("summary", { textContent: "Data table" }, d);
    const t = H("table", {}, d), hr = H("tr", {}, H("thead", {}, t)), tb = H("tbody", {}, t);
    head.forEach(h => H("th", { textContent: h, scope: "col" }, hr));
    rows.forEach(r => { const tr = H("tr", {}, tb); r.forEach((c, i) => H(i ? "td" : "th", { textContent: c }, tr)); });
  }

  /* ------------------------------------------------- the isometric scene
     The drawing follows pilot/fig_hero.py, the script behind Figure 1:
     the same street, the same robot, the same colours, in metres. */
  const C30 = Math.cos(Math.PI / 6);
  const COL = { walk: "#eae4d7", road: "#bcb5a7", bldg: "#cfc7b7", ramp: "#b49ad0", tact: "#d9b53c",
                hull: "#ffffff", wheel: "#6f6a61", flag: "#c8384e", good: "#2f7a52", bad: "#a11d33" };
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (f >= 1) { const t = f - 1; r += (255 - r) * t; g += (255 - g) * t; b += (255 - b) * t; }
    else { r *= f; g *= f; b *= f; }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }

  class Scene {
    constructor(svg, opt = {}) {
      const o = this.o = Object.assign({ W: 2.45, RUN: 5.2, T: .15, BLD: .5, BH: .58, ROAD: .55, rampW: 1.6,
        RAMP_D: 1.83, TACT_D: .61, L: .72, Wd: .60, s: 100, pad: 24, tau: 1.22, person: true, label: true }, opt);
      o.RAMP_X = [o.RUN - o.rampW, o.RUN];
      const minX = -(o.W + o.BLD) * C30 * o.s, maxX = (o.RUN + o.ROAD) * C30 * o.s;
      const top = ((o.RUN + o.W + o.BLD) / 2 + o.BH) * o.s, bot = (o.ROAD / 2 + o.T + .02) * o.s;
      this.ox = -minX + o.pad; this.oy = top + o.pad;
      this.vw = maxX - minX + 2 * o.pad; this.vh = top + bot + 2 * o.pad;
      this.svg = svg;
      svg.setAttribute("viewBox", `0 0 ${this.vw.toFixed(0)} ${this.vh.toFixed(0)}`);
      this.gStatic = S("g", {}, svg); this.gDyn = S("g", {}, svg);
      this.state = { x: 1.0, y: .30, rot: false };
      this.onchange = null;
      this.drawStatic(); this.draw();
    }
    P(x, y, z = 0) { return [this.ox + this.o.s * (x - y) * C30, this.oy - this.o.s * ((x + y) / 2 + z)]; }
    ground(px, py) {
      const a = (px - this.ox) / this.o.s / C30, b = (this.oy - py) / this.o.s * 2;
      return [(a + b) / 2, (b - a) / 2];
    }
    box(list, x, y, z, dx, dy, dz, base, k = {}) {
      const zo = (k.zb || 0) - (x + y) * .05, P = (X, Y, Z) => this.P(X, Y, Z);
      const faces = [[[P(x, y, z), P(x, y + dy, z), P(x, y + dy, z + dz), P(x, y, z + dz)], .70],
                     [[P(x, y, z), P(x + dx, y, z), P(x + dx, y, z + dz), P(x, y, z + dz)], .84]];
      if (!k.sidesOnly) faces.push([[P(x, y, z + dz), P(x + dx, y, z + dz), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], 1]);
      for (const [pts, f] of faces) list.push({ z: zo, pts, fill: shade(base, f), stroke: k.ec, lw: k.lw });
    }
    quad(x, y, dx, dy, z = 0) { return [this.P(x, y, z), this.P(x + dx, y, z), this.P(x + dx, y + dy, z), this.P(x, y + dy, z)]; }
    flush(list, g) {
      list.sort((a, b) => a.z - b.z);
      for (const f of list) {
        if (f.el) { g.appendChild(f.el); continue; }
        const e = S("polygon", { points: f.pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" "), fill: f.fill }, g);
        if (f.stroke) { e.setAttribute("stroke", f.stroke); e.setAttribute("stroke-width", f.lw); e.setAttribute("stroke-linejoin", "round"); }
        if (f.alpha != null) e.setAttribute("opacity", f.alpha);
      }
    }
    drawStatic() {
      const o = this.o, L = [];
      this.box(L, 0, -o.ROAD, -o.T - .02, o.RUN, o.ROAD, .02, COL.road, { zb: -72 });
      this.box(L, 0, o.W, 0, o.RUN, o.BLD, o.BH, COL.bldg, { zb: -66, ec: "#b5ada0", lw: .5 });
      this.box(L, 0, 0, -o.T, o.RUN, o.W, o.T, COL.walk, { zb: -60, ec: "#c4bcae", lw: .6 });
      L.push({ z: -44, pts: this.quad(o.RAMP_X[0], 0, o.rampW, o.RAMP_D, .006), fill: COL.ramp });
      L.push({ z: -42, pts: this.quad(o.RAMP_X[0], 0, o.rampW, o.TACT_D, .008), fill: COL.tact });
      this.flush(L, this.gStatic);
    }
    dims() { const o = this.o; return this.state.rot ? [o.Wd, o.L] : [o.L, o.Wd]; }
    metrics() {
      const o = this.o, st = this.state, [dx, dy] = this.dims();
      const near = st.y, far = o.W - (st.y + dy), clear = Math.max(near, far);
      const feature = st.x < o.RAMP_X[1] && st.x + dx > o.RAMP_X[0] && st.y < o.RAMP_D;
      return { clear, near, far, side: far >= near ? "far" : "near", feature, tactile: feature && st.y < o.TACT_D,
               width: clear >= o.tau - 1e-9 };
    }
    set(x, y, rot) {
      const st = this.state, o = this.o;
      if (rot != null) st.rot = rot;
      const [dx, dy] = this.dims();
      st.x = clamp(x, 0, o.RUN - dx); st.y = clamp(y, 0, o.W - dy);
      this.draw();
      if (this.onchange) this.onchange(this.metrics());
    }
    robot(list, x0, y0, rot) {
      const o = this.o, Lr = o.L, Wd = o.Wd, Hh = .44;
      const B = (u, v, z, du, dv, dz, col, k) => rot ? this.box(list, x0 + v, y0 + u, z, dv, du, dz, col, k)
                                                   : this.box(list, x0 + u, y0 + v, z, du, dv, dz, col, k);
      for (const f of [.07, .30, .53]) B(f, Wd - .03, 0, .12, .07, .105, COL.wheel, { zb: 1 });
      B(0, 0, .085, Lr, Wd, Hh, COL.hull, { zb: 4, ec: "#6e675c", lw: .9 });
      for (const f of [.07, .30, .53]) B(f, -.04, 0, .12, .07, .105, COL.wheel, { zb: 5 });
      B(.008, -.008, .085, Lr - .016, Wd + .016, .05, "#9a9387", { zb: 5.5, sidesOnly: true });
      B(.045, .045, .085 + Hh, Lr - .09, Wd - .09, .055, "#ffffff", { zb: 6, ec: "#6e675c", lw: .9 });
      B(-.012, .07, .235, .02, Wd - .14, .10, "#3a3630", { zb: 7 });
      const [mx, my] = rot ? [x0 + Wd - .13, y0 + .13] : [x0 + .13, y0 + Wd - .13];
      const a = this.P(mx, my, .52), b = this.P(mx, my, 1.18), c = this.P(mx + .30, my, 1.08), d = this.P(mx, my, .98);
      const g = S("g");
      S("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#57524a", "stroke-width": 1.6, "stroke-linecap": "round" }, g);
      S("polygon", { points: [b, c, d].map(p => p.join(",")).join(" "), fill: COL.flag }, g);
      list.push({ z: 8, el: g });
    }
    person(g, x, y) {
      const s = this.o.s, [px, py] = this.P(x, y), h = 1.72 * s, bw = .40 * s * C30, col = "#7d7669";
      S("ellipse", { cx: px, cy: py, rx: bw * .85, ry: bw * .3, fill: "#4a4438", opacity: .12 }, g);
      for (const dx of [-bw * .24, bw * .24])
        S("rect", { x: px + dx - bw * .15, y: py - .46 * h, width: bw * .30, height: .46 * h, rx: bw * .15, fill: col }, g);
      S("rect", { x: px - bw / 2, y: py - .82 * h, width: bw, height: .42 * h, rx: bw * .4, fill: col }, g);
      S("circle", { cx: px, cy: py - .82 * h - bw * .30, r: bw * .34, fill: col }, g);
    }
    draw() {
      const o = this.o, st = this.state, g = this.gDyn, m = this.metrics(), [dx, dy] = this.dims();
      g.replaceChildren();
      const ok = m.width && !m.feature, tone = ok ? COL.good : COL.bad, wtone = m.width ? COL.good : COL.bad;
      const pts = q => q.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
      // the footprint on the ground, in the colour of the verdict
      for (const [k, a] of [[.16, .05], [.10, .06], [.04, .07]])
        S("polygon", { points: pts(this.quad(st.x - k, st.y - k, dx + 2 * k, dy + 2 * k)), fill: "#4a4438", opacity: a }, g);
      S("polygon", { class: "footprint", points: pts(this.quad(st.x - .06, st.y - .06, dx + .12, dy + .12, .012)), fill: tone, "fill-opacity": .2,
                     stroke: tone, "stroke-width": 1.8, "stroke-linejoin": "round" }, g);
      // the edge of the passage that remains, carried along the block
      const edge = m.side === "far" ? st.y + dy : st.y;
      const e1 = this.P(0, edge, .012), e2 = this.P(o.RUN, edge, .012);
      S("line", { x1: e1[0], y1: e1[1], x2: e2[0], y2: e2[1], stroke: wtone, "stroke-width": 1.3, "stroke-dasharray": "7 5", opacity: .8 }, g);
      // robot and pedestrian, the farther one first
      const gr = S("g", { class: "robot-hit" }), list = [];
      this.robot(list, st.x, st.y, st.rot); this.flush(list, gr);
      const gp = S("g");
      const py = m.side === "far" ? (st.y + dy + o.W) / 2 : st.y / 2, px = .42;
      const showPerson = o.person && m.clear >= .55;
      if (showPerson) this.person(gp, px, py);
      if (showPerson && px + py > st.x + st.y + (dx + dy) / 2) { g.appendChild(gp); g.appendChild(gr); }
      else { g.appendChild(gr); if (showPerson) g.appendChild(gp); }
      // the clear width, measured across the wider gap at the middle of the body
      const xm = st.x + dx / 2, y1 = m.side === "far" ? st.y + dy : 0, y2 = m.side === "far" ? o.W : st.y;
      if (y2 - y1 > .08) {
        const a = this.P(xm, y1, .02), b = this.P(xm, y2, .02), ux = (b[0] - a[0]), uy = (b[1] - a[1]), n = Math.hypot(ux, uy);
        const vx = ux / n, vy = uy / n, hd = Math.min(11, n * .3);
        S("line", { x1: a[0] + vx * hd * .8, y1: a[1] + vy * hd * .8, x2: b[0] - vx * hd * .8, y2: b[1] - vy * hd * .8, stroke: wtone, "stroke-width": 2.2 }, g);
        for (const [p, sgn] of [[a, 1], [b, -1]]) {
          const tipx = p[0], tipy = p[1], bx = p[0] + sgn * vx * hd, by = p[1] + sgn * vy * hd;
          S("polygon", { points: `${tipx},${tipy} ${bx - vy * hd * .45},${by + vx * hd * .45} ${bx + vy * hd * .45},${by - vx * hd * .45}`, fill: wtone }, g);
          S("line", { x1: p[0], y1: p[1] - 9, x2: p[0], y2: p[1] + 9, stroke: wtone, "stroke-width": 1.6, "stroke-linecap": "round" }, g);
        }
        if (o.label) {
          const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - 26, t = m.clear.toFixed(2) + " m";
          S("rect", { x: cx - 36, y: cy - 14, width: 72, height: 28, rx: 14, fill: "#fbf9f4", stroke: "#ddd6c8" }, g);
          const tx = S("text", { x: cx, y: cy + 5, "text-anchor": "middle", "font-size": 15, "font-weight": 600, fill: "#171512",
                                 "font-family": "Inter, Segoe UI, sans-serif" }, g);
          tx.textContent = t;
        }
      }
    }
    interactive() {
      const svg = this.svg; let off = null;
      const at = ev => { const r = svg.getBoundingClientRect(); return this.ground((ev.clientX - r.left) / r.width * this.vw, (ev.clientY - r.top) / r.height * this.vh); };
      svg.setAttribute("tabindex", "0");
      svg.addEventListener("pointerdown", ev => {
        const [gx, gy] = at(ev); off = [this.state.x - gx, this.state.y - gy];
        svg.setPointerCapture(ev.pointerId); svg.classList.add("dragging"); this.touched = true; ev.preventDefault();
      });
      svg.addEventListener("pointermove", ev => { if (!off) return; const [gx, gy] = at(ev); this.set(gx + off[0], gy + off[1]); });
      const end = () => { off = null; svg.classList.remove("dragging"); };
      svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
      svg.addEventListener("keydown", ev => {
        const step = ev.shiftKey ? .2 : .05, st = this.state;
        const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[ev.key];
        if (mv) { this.touched = true; this.set(st.x + mv[0], st.y + mv[1]); ev.preventDefault(); }
        if (ev.key === "r" || ev.key === "R") { this.touched = true; this.set(st.x, st.y, !st.rot); }
      });
    }
    glide(x, y, rot, ms = 1300) {
      cancelAnimationFrame(this.raf);
      const st = this.state, x0 = st.x, y0 = st.y, t0 = performance.now();
      if (calm) { this.set(x, y, rot); return; }
      const tick = now => {
        const t = clamp((now - t0) / ms, 0, 1), k = ease(t);
        this.set(x0 + (x - x0) * k, y0 + (y - y0) * k, t > .5 ? rot : st.rot);
        if (t < 1) this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }
  }

  /* ---------------------------------------------------------------- hero */
  function hero() {
    const svg = $("#scene"); if (!svg) return;
    const sc = new Scene(svg), o = sc.o;
    const big = $("#clear"), fill = $("#gauge-fill"), chips = $("#chips"), fits = $("#fits");
    const icon = ok => ok ? '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3L13 4.5"/></svg>'
                          : '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
    for (const [id, v] of [["#tick-ada", .915], ["#tick-prowag", 1.22]]) $(id).style.left = (v / o.W * 100) + "%";
    const chip = (ok, text) => { const c = H("span", { className: "chip" + (ok ? "" : " bad") }, chips); c.innerHTML = icon(ok); c.append(text); };
    sc.onchange = m => {
      big.firstChild.textContent = m.clear.toFixed(2);
      fill.style.width = (m.clear / o.W * 100) + "%"; fill.style.background = m.width ? css("--good") : css("--bad");
      chips.replaceChildren();
      chip(m.width, m.width ? "At least 1.22 m of clear width" : "Width conflict: under 1.22 m");
      chip(!m.feature, !m.feature ? "Clear of access features" : m.tactile ? "Feature conflict: on the curb ramp and its tactile surface" : "Feature conflict: on the curb ramp");
      fits.textContent = m.clear >= 1.465 ? "Beside the robot, a wheelchair and a walking person fit side by side."
                       : m.clear >= .915 ? "Beside the robot, one wheelchair fits and nobody can pass it."
                       : "Beside the robot, a wheelchair does not fit.";
    };
    sc.interactive();
    const mid = (o.W - o.Wd) / 2;
    const presets = [["Clear of the ramp", 1.0, .30, false], ["On the curb ramp", o.RAMP_X[0] + .42, .30, false],
                     ["Middle of the sidewalk", 1.0, mid, false], ["Turned across", 2.0, .52, true]];
    const bar = $("#presets"), btns = [];
    presets.forEach(([name, x, y, rot], i) => {
      const b = H("button", { className: "seg", type: "button", textContent: name }, bar);
      b.addEventListener("click", () => { sc.touched = true; go(i); });
      btns.push(b);
    });
    const go = i => { btns.forEach((b, j) => b.classList.toggle("on", j === i)); const p = presets[i]; sc.glide(p[1], p[2], p[3]); };
    svg.addEventListener("pointerdown", () => btns.forEach(b => b.classList.remove("on")));
    sc.set(presets[0][1], presets[0][2], false); btns[0].classList.add("on");
    // until someone takes the robot, it walks through the four cases of Figure 1
    if (!calm && !/[?&]still\b/.test(location.search)) {
      let i = 0;
      const loop = setInterval(() => { if (sc.touched) return clearInterval(loop); i = (i + 1) % presets.length; go(i); }, 3600);
    }
    window.FHF_SCENE = sc;
  }

  function criteriaGrid() {
    const poses = [[.20, .30], [1.60, .30], [.20, .80], [1.60, .80]];
    $$("svg.scene[data-pose]").forEach(svg => {
      const sc = new Scene(svg, { RUN: 2.8, pad: 16, label: false });
      const [x, y] = poses[+svg.dataset.pose]; sc.set(x, y, false);
    });
  }

  /* ----------------------------------------------------- shared chart parts */
  // A chart is drawn at the width of its container, up to its design width, so
  // that its type keeps its size on a phone instead of shrinking with the plot.
  const narrow = root => (root.clientWidth || 640) < 520;
  function frame(root, W0, H0, m, label) {
    const W = clamp(Math.round(root.clientWidth || W0), 300, W0), Hh = W < 520 ? Math.round(H0 * .88) : H0;
    const svg = S("svg", { viewBox: `0 0 ${W} ${Hh}`, role: "img", "aria-label": label, tabindex: 0 }, root);
    svg.style.width = "100%"; svg.style.height = "auto"; svg.style.overflow = "visible";
    return { svg, W, x0: m.l, x1: W - m.r, y0: Hh - m.b, y1: m.t };
  }
  const text = (g, x, y, str, a = {}) => { const t = S("text", Object.assign({ x, y, "font-size": 12, fill: "currentColor" }, a), g); t.textContent = str; return t; };
  function crosshair(f, onmove) {
    const ov = S("rect", { x: f.x0, y: f.y1, width: f.x1 - f.x0, height: f.y0 - f.y1, fill: "transparent" }, f.svg);
    const hair = S("line", { y1: f.y1, y2: f.y0, stroke: "currentColor", "stroke-width": 1, opacity: 0 }, f.svg);
    hair.setAttribute("stroke", "var(--muted)"); hair.style.pointerEvents = "none";
    const move = (sx, cx, cy) => { const r = onmove(sx); if (!r) return; hair.setAttribute("x1", r.x); hair.setAttribute("x2", r.x); hair.setAttribute("opacity", .7); showTip(cx, cy, r.title, r.rows); };
    const local = ev => { const b = f.svg.getBoundingClientRect(), vb = f.svg.viewBox.baseVal; return (ev.clientX - b.left) / b.width * vb.width; };
    ov.addEventListener("pointermove", ev => move(local(ev), ev.clientX, ev.clientY));
    ov.addEventListener("pointerleave", () => { hair.setAttribute("opacity", 0); hideTip(); });
    return { hair, move };
  }
  const C_POLICY = { stop_in_place: "#4a4a4a", edge_curb: "#c9475a", edge_building: "#c58a1e", min_ped_delay: "#3b82c4",
                     max_clear_width: "#74ad3f", safe_harbor: "#1f7d54" };

  /* --------------------------------------------------------- study 1 charts */
  function chartBudget() {
    const root = $("#chart-budget"); if (!root) return;
    const P = D.study1.policies, B = D.study1.budgets;
    const leg = H("ul", { className: "legend" }, root);
    const f = frame(root, 640, 372, { l: 46, r: 58, t: 16, b: 46 }, "Share of failures leaving less than 1.22 m of clear width, by repositioning budget and stopping policy");
    f.svg.style.color = "var(--muted)";
    const x = lin(0, 5, f.x0, f.x1), y = lin(0, 70, f.y0, f.y1), g = S("g", {}, f.svg);
    for (let v = 0; v <= 70; v += 10) {
      S("line", { x1: f.x0, x2: f.x1, y1: y(v), y2: y(v), stroke: "var(--hair)", "stroke-width": 1 }, g);
      text(g, f.x0 - 10, y(v) + 4, v + (v === 70 ? "%" : ""), { "text-anchor": "end" });
    }
    for (const b of B) text(g, x(b), f.y0 + 22, b + " m", { "text-anchor": "middle" });
    text(g, (f.x0 + f.x1) / 2, f.y0 + 42, "repositioning budget B", { "text-anchor": "middle" });
    const lines = {};
    P.forEach(p => {
      const col = C_POLICY[p.key], gg = S("g", {}, f.svg);
      const d = p.width_conflict.map((v, i) => (i ? "L" : "M") + x(B[i]).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
      const path = S("path", { d, fill: "none", stroke: col, "stroke-width": p.key === "safe_harbor" ? 2.8 : 2, "stroke-linejoin": "round", "stroke-linecap": "round" }, gg);
      p.width_conflict.forEach((v, i) => { if (i || p.key === "stop_in_place") S("circle", { cx: x(B[i]), cy: y(v), r: 4.2, fill: col, stroke: "var(--surface)", "stroke-width": 2 }, gg); });
      lines[p.key] = { g: gg, path };
      const li = H("li", {}, leg), b = H("button", { type: "button" }, li);
      const k = H("span", { className: "key" }, b); k.style.color = col; b.append(p.name);
      const focus = on => Object.entries(lines).forEach(([key, l]) => l.g.style.opacity = !on || key === p.key ? 1 : .16);
      b.addEventListener("pointerenter", () => focus(true)); b.addEventListener("pointerleave", () => focus(false));
      b.addEventListener("focus", () => focus(true)); b.addEventListener("blur", () => focus(false));
    });
    // the three values the paper's figure names
    const aa = P.find(p => p.key === "safe_harbor"), st = P.find(p => p.key === "stop_in_place"), lab = S("g", {}, f.svg);
    lab.style.color = "var(--ink)";
    text(lab, f.x1 + 10, y(st.width_conflict[4]) + 4, st.width_conflict[4].toFixed(1) + "%", { "font-weight": 600, "font-size": 13 });
    text(lab, x(2) - 6, y(aa.width_conflict[2]) + 22, aa.width_conflict[2].toFixed(1) + "%", { "font-weight": 600, "font-size": 13, "text-anchor": "end" });
    text(lab, f.x1 + 10, y(aa.width_conflict[4]) + 4, aa.width_conflict[4].toFixed(1) + "%", { "font-weight": 600, "font-size": 13 });
    const ch = crosshair(f, sx => {
      const i = B.reduce((best, b, j) => Math.abs(x(b) - sx) < Math.abs(x(B[best]) - sx) ? j : best, 0);
      return { x: x(B[i]), title: B[i] === 0 ? "No movement" : `Budget ${B[i]} m`,
               rows: [...P].sort((a, b) => b.width_conflict[i] - a.width_conflict[i]).map(p => ({ color: C_POLICY[p.key], label: p.name, value: p.width_conflict[i].toFixed(1) + "%" })) };
    });
    let ki = 2;
    f.svg.addEventListener("keydown", ev => {
      if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
      ki = clamp(ki + (ev.key === "ArrowRight" ? 1 : -1), 0, B.length - 1);
      const r = f.svg.getBoundingClientRect(); ch.move(x(B[ki]), r.left + x(B[ki]) / f.W * r.width, r.top + r.height * .3); ev.preventDefault();
    });
    f.svg.addEventListener("blur", () => { ch.hair.setAttribute("opacity", 0); hideTip(); });
    tableView(root, ["Policy", ...B.map(b => b + " m")], P.map(p => [p.name, ...p.width_conflict.map(v => v.toFixed(1) + "%")]));
    root._draw = () => Object.values(lines).forEach(({ path }, i) => {
      if (calm) return; const n = path.getTotalLength();
      path.style.strokeDasharray = n; path.style.strokeDashoffset = n; path.getBoundingClientRect();
      path.style.transition = `stroke-dashoffset 1.5s ${i * 70}ms cubic-bezier(.2,.7,.2,1)`; path.style.strokeDashoffset = 0;
    });
  }

  function chartPolicies() {
    const root = $("#chart-policies"); if (!root) return;
    const P = D.study1.policies;
    for (const [title, key, color] of [["Meets both criteria", "meets_both_b2", "var(--good)"], ["Ends on an access feature", "feature_conflict_b2", "var(--bad)"]]) {
      H("div", { className: "bars-title", textContent: title }, root);
      const box = H("div", { className: "bars" }, root); box.style.setProperty("--bar", color);
      P.forEach(p => {
        const row = H("div", { className: "row" }, box);
        const nm = H("span", { textContent: p.name }, row); if (p.key === "safe_harbor") nm.style.cssText = "font-weight:600;color:var(--ink)";
        const tr = H("span", { className: "track" }, row), bar = H("i", {}, tr); bar.dataset.w = p[key];
        H("span", { className: "val", textContent: p[key].toFixed(1) + "%" }, row);
      });
    }
    tableView(root, ["Policy", "Meets both criteria", "Ends on an access feature", "Median clear width"],
      P.map(p => [p.name, p.meets_both_b2.toFixed(1) + "%", p.feature_conflict_b2.toFixed(1) + "%", p.clear_width_b2[2].toFixed(2) + " m"]));
  }

  const C_LIMIT = [["robot_resolvable", "Robot-resolvable", "#3f9a72", false], ["reach_limited", "Reach-limited", "#d39a2f", true], ["street_limited", "Street-limited", "#8f4a2f", false]];
  function stackRows(root, rows, classes, labw) {
    const box = H("div", { className: "stack" }, root); box.style.setProperty("--lab", labw);
    rows.forEach(r => {
      const row = H("div", { className: "row" }, box);
      H("span", { textContent: r.label }, row);
      const bar = H("div", { className: "bar" }, row);
      classes.forEach(([key, name, color, dark]) => {
        const v = r.values[key], seg = H("span", { className: dark ? "dark" : "" }, bar);
        seg.style.background = color; seg.dataset.w = v; seg.tabIndex = 0;
        seg.setAttribute("aria-label", `${r.label}: ${name} ${v.toFixed(1)}%`);
        seg.dataset.t = v.toFixed(1) + "%";
        const show = ev => { const b = seg.getBoundingClientRect(); showTip(ev.clientX ?? b.left + b.width / 2, ev.clientY ?? b.top, r.label, classes.map(c => ({ sq: 1, color: c[2], label: c[1], value: r.values[c[0]].toFixed(1) + "%" }))); };
        seg.addEventListener("pointermove", show); seg.addEventListener("pointerleave", hideTip);
        seg.addEventListener("focus", show); seg.addEventListener("blur", hideTip);
      });
    });
    // a label is printed only in a segment that has room for it
    const fit = () => $$(".bar", box).forEach(bar => {
      const w = bar.clientWidth - 2 * (classes.length - 1);
      $$("span", bar).forEach(seg => { seg.textContent = w * seg.dataset.w / 100 >= seg.dataset.t.length * 6.7 + 14 ? seg.dataset.t : ""; });
    });
    new ResizeObserver(fit).observe(box); fit();
  }
  function legendStatic(root, items) {
    const leg = H("ul", { className: "legend static" }, root);
    items.forEach(([name, color]) => { const b = H("button", { type: "button", tabIndex: -1 }, H("li", {}, leg)); const s = H("span", { className: "sw" }, b); s.style.background = color; b.append(name); });
  }
  function chartLimit() {
    const root = $("#chart-limit"); if (!root) return;
    legendStatic(root, C_LIMIT.map(c => [c[1], c[2]]));
    const L = D.study1.limiting;
    stackRows(root, L.map(l => ({ label: l.budget === 0 ? "No movement" : `B = ${l.budget} m`, values: l })), C_LIMIT, "96px");
    tableView(root, ["Budget", ...C_LIMIT.map(c => c[1])], L.map(l => [l.budget + " m", ...C_LIMIT.map(c => l[c[0]].toFixed(1) + "%")]));
  }

  /* --------------------------------------------------------- study 2: map */
  const HARBOR = ["#1a5c3a", "#7fb069", "#f0d264", "#e08a3c", "#a11d33"].map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  function harbor(v) {
    const t = clamp(v / 100, 0, 1) * 4, i = Math.min(3, Math.floor(t)), k = t - i, a = HARBOR[i], b = HARBOR[i + 1];
    return `rgb(${a[0] + (b[0] - a[0]) * k | 0},${a[1] + (b[1] - a[1]) * k | 0},${a[2] + (b[2] - a[2]) * k | 0})`;
  }
  function map() {
    const box = $("#map"); if (!box) return;
    const M = D.study2.map, cv = H("canvas", {}, box), ctx = cv.getContext("2d");
    cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", "Map of New York in cells of about 400 m, coloured by the share of sidewalk length on segments with no width-compliant stopping position");
    const kx = Math.cos(M.lat0 * Math.PI / 180), aspect = (M.nx * kx) / M.ny, pad = 6;
    const idx = new Map(M.cells.map(c => [c[0] + "," + c[1], c[2]]));
    let cw, chh, t0 = null, hover = null, started = false;
    const pos = (gx, gy) => [pad + gx * cw, pad + (M.ny - 1 - gy) * chh];
    function draw(now) {
      const dpr = Math.min(devicePixelRatio || 1, 2), W = box.clientWidth, Hh = W / aspect;
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); cv.style.aspectRatio = aspect; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, Hh);
      cw = (W - 2 * pad) / M.nx; chh = (Hh - 2 * pad) / M.ny;
      const prog = !started ? 0 : calm || t0 == null ? 1 : clamp((now - t0) / 1700, 0, 1);
      const cx0 = M.nx * .47, cy0 = M.ny * .62, far = Math.hypot(M.nx, M.ny) * .62, gap = Math.min(1, cw * .16);
      for (const [gx, gy, v] of M.cells) {
        const a = clamp((prog * 1.5 - Math.hypot(gx - cx0, gy - cy0) / far) * 4, 0, 1);
        if (a <= 0) continue;
        const [px, py] = pos(gx, gy);
        ctx.globalAlpha = a; ctx.fillStyle = harbor(v);
        if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(px + gap / 2, py + gap / 2, cw - gap, chh - gap, Math.min(1.6, cw * .28)); ctx.fill(); }
        else ctx.fillRect(px + gap / 2, py + gap / 2, cw - gap, chh - gap);
      }
      ctx.globalAlpha = 1;
      if (hover) { const [px, py] = pos(hover[0], hover[1]); ctx.strokeStyle = "#f3ede1"; ctx.lineWidth = 1.5; ctx.strokeRect(px - 1, py - 1, cw + 2, chh + 2); }
      if (prog < 1 && started) requestAnimationFrame(draw);
    }
    box._draw = () => { if (started) return; started = true; t0 = performance.now(); requestAnimationFrame(draw); };
    new ResizeObserver(() => { draw(performance.now()); place(); }).observe(box);
    cv.addEventListener("pointermove", ev => {
      const r = cv.getBoundingClientRect(), gx = Math.floor((ev.clientX - r.left - pad) / cw), gy = M.ny - 1 - Math.floor((ev.clientY - r.top - pad) / chh);
      const v = idx.get(gx + "," + gy);
      if (v == null) { if (hover) { hover = null; draw(performance.now()); } hideTip(); return; }
      hover = [gx, gy]; draw(performance.now());
      showTip(ev.clientX, ev.clientY, "400 m cell", [{ sq: 1, color: harbor(v), label: "sidewalk length with no compliant position", value: v + "%" }]);
    });
    cv.addEventListener("pointerleave", () => { hover = null; draw(performance.now()); hideTip(); });
    const labs = [];
    M.boroughs.forEach(b => labs.push([H("span", { className: "maplab", textContent: b.name }, box), b]));
    M.areas.forEach((a, i) => labs.push([H("span", { className: "mapbadge", textContent: i + 1 }, box), a]));
    function place() { const W = box.clientWidth, Hh = W / aspect; labs.forEach(([el, p]) => { el.style.left = (pad + p.x * ((W - 2 * pad) / M.nx)) + "px"; el.style.top = (pad + (M.ny - p.y) * ((Hh - 2 * pad) / M.ny)) + "px"; }); }
    draw(0); place();
  }

  function barList(root, title, rows, color, labw, badges) {
    H("div", { className: "bars-title", textContent: title }, root);
    const box = H("div", { className: "bars" }, root); box.style.setProperty("--bar", color); if (labw) box.style.setProperty("--lab", labw);
    rows.forEach((r, i) => {
      const row = H("div", { className: "row" }, box), nm = H("span", {}, row);
      if (badges) H("b", { className: "badge", textContent: i + 1 }, nm);
      nm.append(r.name);
      const bar = H("i", {}, H("span", { className: "track" }, row)); bar.dataset.w = r.value;
      H("span", { className: "val", textContent: r.value.toFixed(1) + "%" }, row);
    });
  }
  function study2Bars() {
    const root = $("#s2-bars"); if (!root) return;
    const s = D.study2, names = { Global: "Global (highest)", Baseline: "Baseline (lowest)" };
    barList(root, "By pedestrian-demand grade of the street", s.grades.map(g => ({ name: names[g.name] || g.name, value: g.value })), "#e9dfc9", "210px");
    barList(root, "By area", s.areas.map(a => ({ name: a.name.replace(" (res.)", ", residential"), value: a.value })), "#e9dfc9", "210px", true);
    barList(root, "Width-only screen in three cities", s.width_only, "#8f887c", "210px");
    tableView(root, ["Group", "Share of sidewalk length with no position"],
      [...s.grades.map(g => ["Demand grade: " + g.name, g.value.toFixed(1) + "%"]), ...s.areas.map(a => [a.name, a.value.toFixed(1) + "%"]),
       ...s.width_only.map(a => ["Width-only screen: " + a.name, a.value.toFixed(1) + "%"])]);
  }

  function chartCoverage() {
    const root = $("#chart-coverage"); if (!root) return;
    const C = D.study2.coverage_curves, X = C.robot_width_cm;
    const col = t => t.tau === 1.22 ? "#e3c35a" : "#8f887c", slim = narrow(root);
    // on a phone the four names move from the line ends into a key above the plot
    if (slim) { const leg = H("ul", { className: "legend static" }, root);
      C.thresholds.forEach(t => { const b = H("button", { type: "button", tabIndex: -1 }, H("li", {}, leg)); const k = H("span", { className: "key" }, b); k.style.color = col(t); b.append(t.name); }); }
    const f = frame(root, 640, 360, { l: 46, r: slim ? 14 : 118, t: 16, b: 46 }, "Position coverage in New York by robot body width and clear-width threshold");
    f.svg.style.color = "var(--muted)";
    const x = lin(20, 120, f.x0, f.x1), y = lin(0, 100, f.y0, f.y1), g = S("g", {}, f.svg);
    S("rect", { x: x(50), y: f.y1, width: x(70) - x(50), height: f.y0 - f.y1, fill: "var(--ink)", opacity: .06 }, g);
    text(g, x(60), f.y1 + 14, "0.50 to 0.70 m", { "text-anchor": "middle", "font-size": 11 });
    for (let v = 0; v <= 100; v += 20) {
      S("line", { x1: f.x0, x2: f.x1, y1: y(v), y2: y(v), stroke: "var(--hair)", "stroke-width": 1 }, g);
      text(g, f.x0 - 10, y(v) + 4, v + (v === 100 ? "%" : ""), { "text-anchor": "end" });
    }
    for (let v = 20; v <= 120; v += 20) text(g, x(v), f.y0 + 22, v + " cm", { "text-anchor": "middle" });
    text(g, (f.x0 + f.x1) / 2, f.y0 + 42, "robot body width", { "text-anchor": "middle" });
    const paths = [];
    C.thresholds.forEach(t => {
      const d = t.values.map((v, i) => (i ? "L" : "M") + x(X[i]).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
      paths.push(S("path", { d, fill: "none", stroke: col(t), "stroke-width": t.tau === 1.22 ? 3 : 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }, f.svg));
      if (slim) return;
      const lab = text(f.svg, f.x1 + 10, y(t.values[t.values.length - 1]) + 4, t.name, { "font-size": 12, "font-weight": t.tau === 1.22 ? 600 : 400 });
      lab.style.fill = t.tau === 1.22 ? "var(--ink)" : "var(--muted)";
    });
    const main = C.thresholds.find(t => t.tau === 1.22);
    S("circle", { cx: x(60), cy: y(main.at_60), r: 5, fill: "#e3c35a", stroke: "var(--bg)", "stroke-width": 2 }, f.svg);
    const lab = text(f.svg, x(60) + 10, y(main.at_60) - 10, main.at_60.toFixed(1) + "%", { "font-size": 14, "font-weight": 600 }); lab.style.fill = "var(--ink)";
    crosshair(f, sx => {
      const i = clamp(Math.round((sx - f.x0) / (f.x1 - f.x0) * (X.length - 1)), 0, X.length - 1);
      return { x: x(X[i]), title: `Robot ${(X[i] / 100).toFixed(2)} m wide`, rows: C.thresholds.map(t => ({ color: col(t), label: t.name, value: t.values[i].toFixed(1) + "%" })) };
    });
    const pickAt = w => X.indexOf(w);
    tableView(root, ["Threshold", ...[40, 50, 60, 70, 80, 100, 120].map(w => w + " cm")], C.thresholds.map(t => [t.name, ...[40, 50, 60, 70, 80, 100, 120].map(w => t.values[pickAt(w)].toFixed(1) + "%")]));
    root._draw = () => paths.forEach((p, i) => { if (calm) return; const n = p.getTotalLength(); p.style.strokeDasharray = n; p.style.strokeDashoffset = n; p.getBoundingClientRect(); p.style.transition = `stroke-dashoffset 1.6s ${i * 90}ms cubic-bezier(.2,.7,.2,1)`; p.style.strokeDashoffset = 0; });
  }

  /* --------------------------------------------------------- study 3 charts */
  const fmtTime = h => h < 1 ? Math.round(h * 60) + " min" : h < 48 ? (h < 10 ? h.toFixed(1) : Math.round(h)) + " h" : (h / 24).toFixed(1) + " days";
  function chartCdf() {
    const root = $("#chart-cdf"); if (!root) return;
    const T = D.study3.types, colors = { "E-Scooter": "#0072B2", "Abandoned Bike": "#D55E00", "Obstruction": "#8a8378" };
    const short = { "E-Scooter": "E-scooters", "Abandoned Bike": "Bicycles", "Obstruction": "Other obstructions" };
    const leg = H("ul", { className: "legend static" }, root);
    T.forEach(t => { const b = H("button", { type: "button", tabIndex: -1 }, H("li", {}, leg)); const k = H("span", { className: "key" }, b); k.style.color = colors[t.key];
      b.append(`${short[t.key]}: n = ${t.removed_timed.toLocaleString("en-US")}, median ${t.median_days.toFixed(1)} days`); });
    const f = frame(root, 640, 392, { l: 46, r: 22, t: 16, b: 82 }, "Cumulative share of New York 311 reports that record a removal, by time from report to administrative closure");
    f.svg.style.color = "var(--muted)";
    const lo = Math.log10(1 / 6), hi = Math.log10(1440), x = h => f.x0 + (Math.log10(clamp(h, 1 / 6, 1440)) - lo) / (hi - lo) * (f.x1 - f.x0), y = lin(0, 100, f.y0, f.y1), g = S("g", {}, f.svg);
    for (let v = 0; v <= 100; v += 25) {
      S("line", { x1: f.x0, x2: f.x1, y1: y(v), y2: y(v), stroke: "var(--hair)", "stroke-width": 1 }, g);
      text(g, f.x0 - 10, y(v) + 4, v + (v === 100 ? "%" : ""), { "text-anchor": "end" });
    }
    const slim = f.W < 520;
    const ticks = [[.5, "30 min"], [2, "2 h"], [6, "6 h"], [24, "1 day"], [168, "1 week"], [720, "30 days"]];
    const brief = { "1 day": "1 d", "1 week": "1 wk", "30 days": "30 d" };
    ticks.forEach(([h, s]) => { S("line", { x1: x(h), x2: x(h), y1: f.y0, y2: f.y0 + 5, stroke: "var(--faint)" }, g); text(g, x(h), f.y0 + 22, slim && brief[s] || s, { "text-anchor": "middle" }); });
    // the row of the paper's figure: the delay that the Study 1 model adds for each dwell time
    const lighter = S("g", {}, f.svg); lighter.style.color = "var(--faint)";
    D.study3.delay_row.forEach(r => text(lighter, x(r.hours), f.y0 + 44, r.person_hours < 1 ? r.person_hours.toFixed(2) : r.person_hours < 10 ? r.person_hours.toFixed(1) : Math.round(r.person_hours), { "text-anchor": "middle" }));
    text(lighter, f.x0, f.y0 + 62, slim ? "modeled delay (person-hours)" : "modeled delay if a robot stopped in place stayed this long (person-hours)", { "font-style": "italic", "font-size": 11.5 });
    text(g, (f.x0 + f.x1) / 2, f.y0 + 80, "time from report to administrative closure", { "text-anchor": "middle" });
    // the 30-minute limits
    S("line", { x1: x(.5), x2: x(.5), y1: f.y1, y2: f.y0, stroke: "var(--muted)", "stroke-width": 1.5, "stroke-dasharray": "6 4" }, f.svg);
    const ref = text(f.svg, x(.5) + 8, f.y1 + 12, "30 min limits in", { "font-size": 12 }); ref.style.fill = "var(--body)";
    const ref2 = text(f.svg, x(.5) + 8, f.y1 + 28, "Glendale and Miami Beach", { "font-size": 12 }); ref2.style.fill = "var(--body)";
    const paths = [], N = T[0].cdf_hours.length - 1;
    T.forEach(t => {
      let d = `M${x(1 / 6).toFixed(1)} ${y(0).toFixed(1)}`;
      t.cdf_hours.forEach((h, i) => { d += ` H${x(h).toFixed(1)} V${y(i / N * 100).toFixed(1)}`; });
      d += ` H${x(1440).toFixed(1)}`;
      paths.push(S("path", { d, fill: "none", stroke: colors[t.key], "stroke-width": t.key === "Obstruction" ? 1.6 : 2.2, "stroke-linejoin": "round" }, f.svg));
      S("circle", { cx: x(t.median_days * 24), cy: y(50), r: 4.5, fill: colors[t.key], stroke: "var(--surface)", "stroke-width": 2 }, f.svg);
    });
    const share = (t, h) => { let a = 0, b = N; if (h < t.cdf_hours[0]) return 0; while (a < b) { const m = (a + b + 1) >> 1; if (t.cdf_hours[m] <= h) a = m; else b = m - 1; } return a / N * 100; };
    crosshair(f, sx => {
      const h = Math.pow(10, lo + clamp((sx - f.x0) / (f.x1 - f.x0), 0, 1) * (hi - lo));
      return { x: x(h), title: fmtTime(h) + " after the report", rows: T.map(t => ({ color: colors[t.key], label: short[t.key] + " closed", value: share(t, h).toFixed(0) + "%" })) };
    });
    tableView(root, ["Reports that record a removal", "n", "Median", ...ticks.map(t => "Closed within " + t[1])],
      T.map(t => [short[t.key], t.removed_timed.toLocaleString("en-US"), t.median_days.toFixed(1) + " days", ...ticks.map(k => share(t, k[0]).toFixed(1) + "%")]));
    root._draw = () => paths.forEach((p, i) => { if (calm) return; const n = p.getTotalLength(); p.style.strokeDasharray = n; p.style.strokeDashoffset = n; p.getBoundingClientRect(); p.style.transition = `stroke-dashoffset 2s ${i * 120}ms cubic-bezier(.3,.6,.2,1)`; p.style.strokeDashoffset = 0; });
  }
  function chartOutcomes() {
    const root = $("#chart-outcomes"); if (!root) return;
    const cls = [["removed", "Recorded as removed", "#2f7a52", false], ["not_found", "Not found or not actionable", "#b9b0a1", true], ["other", "Other outcomes", "#ddd6c8", true]];
    legendStatic(root, cls.map(c => [c[1], c[2]]));
    const short = { "E-Scooter": "E-scooters", "Abandoned Bike": "Bicycles", "Obstruction": "Other obstructions" };
    const rows = D.study3.types.map(t => ({ label: short[t.key], n: t.reports,
      values: { removed: t.outcomes.removed, not_found: t.outcomes.not_found, other: +(100 - t.outcomes.removed - t.outcomes.not_found).toFixed(1) } }));
    stackRows(root, rows, cls, "128px");
    tableView(root, ["Report type", "Reports", ...cls.map(c => c[1])], rows.map(r => [r.label, r.n.toLocaleString("en-US"), ...cls.map(c => r.values[c[0]].toFixed(1) + "%")]));
  }
  function rules() {
    const tb = $("#rules tbody"); if (!tb) return;
    D.study3.rules.forEach(r => {
      const tr = H("tr", {}, tb);
      r.forEach((c, i) => {
        const td = H("td", {}, tr);
        if (!i) { td.textContent = c; return; }
        c.split(/(30 consecutive minutes|30 minutes)/).forEach(part => /^30 /.test(part) ? H("mark", { textContent: part }, td) : td.append(part));
      });
    });
  }

  /* ---------------------------------------------------------- page behaviour */
  function bind() {
    $$("[data-v]").forEach(e => { const v = pick(e.dataset.v), d = e.dataset.d == null ? 1 : +e.dataset.d;
      e.textContent = typeof v === "number" ? (e.dataset.sep ? Math.round(v).toLocaleString("en-US") : v.toFixed(d).replace("-", "\u2212")) : v; });
  }
  function reveal() {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target; el.classList.add("in"); io.unobserve(el);
      $$("[data-w]", el).forEach((b, i) => {
        const set = () => { if (b.parentElement.classList.contains("bar")) b.style.flexGrow = b.dataset.w; else b.style.width = b.dataset.w + "%"; };
        calm ? set() : setTimeout(set, 120 + i * 40);
      });
      if (el._draw) el._draw(); $$("*", el).forEach(c => c._draw && c._draw());
    }), { threshold: .14, rootMargin: "0px 0px -6% 0px" });
    $$(".reveal").forEach(e => io.observe(e));
  }
  function nav() {
    const bar = $(".nav"), prog = $(".progress"), links = $$(".nav nav a");
    const night = $(".night");
    const onScroll = () => {
      bar.classList.toggle("scrolled", scrollY > 24);
      const r = night.getBoundingClientRect(); bar.classList.toggle("dark", r.top <= 32 && r.bottom > 32);
      prog.style.transform = `scaleX(${clamp(scrollY / (document.documentElement.scrollHeight - innerHeight), 0, 1)})`;
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(a => { const s = $(a.getAttribute("href")); if (s) io.observe(s); });
  }
  function copyBib() {
    const b = $("#copy"); if (!b) return;
    b.addEventListener("click", async () => {
      const t = $("#bibtex").textContent;
      try { await navigator.clipboard.writeText(t); } catch (e) { const r = document.createRange(); r.selectNodeContents($("#bibtex")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand("copy"); s.removeAllRanges(); }
      b.textContent = "Copied"; setTimeout(() => b.textContent = "Copy", 1600);
    });
  }

  bind(); hero(); criteriaGrid(); chartBudget(); chartPolicies(); chartLimit(); map(); study2Bars(); chartCoverage();
  chartCdf(); chartOutcomes(); rules(); nav(); copyBib(); reveal();
})();
