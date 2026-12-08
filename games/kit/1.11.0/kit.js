// Lumos game kit 1.11.0: 1.10.0 without the title poster on the start screen (owner, 2026-12-07: it cut game names
// off); the game name sits over its own scene instead. Pieces inside a `data-own-sound` element (they sing their
// own note) get no press tick. `ctl.show(correct, fb)` shows what an answer did, up to a second, before moving on.
// Lumos game kit 1.7.0: 1.6.0 with the owner's round-2 chrome (docs/GAME_KIT.md section 14). The play bar loses the
// speaker ("Hear it again") and the view switch; the view switch moves to the start screen as a small text button. An
// Instructions button (start screen) and a "How to play" button (play bar) replay the current stage's demonstrator on
// the child's board, then put the board back untouched: nothing is sent to the server. The start screen is no longer a
// white card: the goal line sits on the game's scene, with Start, Instructions and the view switch under it.
// Lumos game kit 1.6.0: 1.5.0 plus two art hooks (docs/art-inventory.md): a pattern tile may carry `art` (a picture
// drawn on its colour disc in place of its emoji), and the jump line may take an `actor` sprite sheet (its frames play
// while the walker crosses; where it goes is still the kit's code). Nothing else changes. Loaded with kit/1.6.0/kit.css.
// Lumos game kit 1.5.0 (1.4.0 was a stylesheet only): 1.3.0's script plus the game's own world, its scene
// (public/games/scenes) behind the board and its painted tile (public/games/icons), both found by the game's folder
// name. As in 1.3.0: shared by every game bundle (docs/GAME_KIT.md): the contract v2 handshake, the narrator, the
// manipulatives (ten-frame, number path, number line, bead rack, jump line, base-ten mat, pattern tiles, stepper), each
// drawn twice (a picture twin you tap and a buttons twin you can use with a keyboard, both writing the same answer), and
// the session flow: Teach (a demonstrator on the same manipulative) → Play (a guided item) → Prove (unaided items), with
// the server's scaffold ladder on a miss. 1.3.0 is 1.1.0 plus the game-feel layer (DESIGN.md, docs/GAME_FEEL_REVIEW.md):
// every press answers at once (the target squashes, a soft tick), a Watch badge while the kit is showing something, a
// Check that shows it is waiting, one sound for right and one kind sound for "look again", "Your turn!" after a
// demonstrator, a goal line on the start screen, drawn icons for the chrome, and the number path as a railway.
// No network (CSP connect-src 'none'), no storage, no engine, no timers shown. The SERVER decides every answer.
// A released kit version is never edited: a change is a new folder, and bundles name the version they use.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith("on")) e[k] = v;
      else if (v === true) e.setAttribute(k, "");
      else if (v !== false && v != null) e.setAttribute(k, String(v));
    }
    e.append(...kids.flat().filter((x) => x != null));
    return e;
  };
  const svg = (tag, attrs = {}) => {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    return e;
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------------------------------------------------------------- 1.3.0: drawn icons for the chrome (DESIGN.md)
  // A 24-unit grid, round 2.5 strokes in the text colour. Emoji stay only where they are the content of a game.
  const ICONS = {
    undo: "M9 6 4 11l5 5 M4 11h10a5.5 5.5 0 0 1 0 11h-3",
    check: "M4.5 12.5 9.5 17.5 19.5 6.5",
    next: "M5 12h14 M13 6l6 6-6 6",
    play: "M8 5v14l11-7z",
    eye: "M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z M12 9.2a2.8 2.8 0 1 0 0.01 0z",
    star: "M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z",
    help: "M12 3a9 9 0 1 0 .01 0z M9.4 9.4a2.7 2.7 0 1 1 3.8 2.5c-.8.4-1.2 1-1.2 1.8v.5 M12 17.2h.01", // 1.7.0: How to play
  };
  const icon = (name) => {
    const s = svg("svg", { viewBox: "0 0 24 24", class: `ico ico-${name}`, "aria-hidden": "true" });
    s.append(svg("path", { d: ICONS[name] }));
    return s;
  };
  /** A chrome label: icon + words (the words stay the accessible name; on a phone some are hidden visually). */
  const withIcon = (name, text) => [icon(name), h("span", { class: "lbl" }, text)];

  // ---------------------------------------------------------------- contract v2 (GAME_CONTRACT.md)
  let port = null, start = null, pending = null, game = null;
  const send = (m) => port && port.postMessage({ lumos: 2, ...m });
  // Handshake: accept exactly one port, only from our parent frame and our own origin. Never window.postMessage.
  addEventListener("message", (e) => {
    const m = e.data;
    if (port || e.source !== parent || e.origin !== location.origin || !m || m.lumos !== 2 || m.type !== "connect" || !e.ports[0]) return;
    port = e.ports[0];
    port.onmessage = (ev) => onShell(ev.data);
    send({ type: "ready" });
  });
  function onShell(m) {
    if (!m || m.lumos !== 2) return;
    if (m.type === "start" && !start && game && typeof m.token === "string" && Array.isArray(m.items) && m.progress && m.skill && m.accessibility) {
      start = m;
      begin();
    } else if (m.type === "feedback" && pending && m.seq === pending.seq) { const p = pending; pending = null; p.resolve(m); }
    else if (m.type === "stop" && start) finish();
  }

  // ---------------------------------------------------------------- narrator
  // Every prompt is spoken and shown with an icon (1.7.0: no replay button). Speech goes to the shell, which uses on-device
  // speech synthesis only and puts every spoken line in the captions bar (captions rule: off by default, one tap, auto-on
  // when audio is unavailable). RECORDED-VOICE SWAP POINT: a later phase changes say() to play a recorded clip for the
  // same line, shipped inside the game folder; prompts and captions stay exactly as they are.
  let lastPrompt = "";
  const say = (text) => send({ type: "speak", text });
  function prompt(text, icon, quiet) {
    lastPrompt = text;
    $("icon").textContent = icon || "";
    $("ptext").textContent = text;
    const chip = $("qchip");
    if (chip && !replaying) {
      const show = !game || game.showTaskChip === undefined || (typeof game.showTaskChip === "function" ? game.showTaskChip(items[idx]) : !!game.showTaskChip);
      chip.textContent = show && text ? String(text).replace(/^Try again\.\s*/i, "") : "";
    }
    if (!quiet) say(text);
  }

  // ---------------------------------------------------------------- the two twins
  // The picture twin (SVG, tap/click) and the buttons twin (semantic HTML, keyboard) render the same model, and both
  // write the same answer, so they score identically through the server's one checker. One is shown at a time.
  function setView(buttons) {
    document.body.classList.toggle("buttons", buttons);
    $("view").setAttribute("aria-pressed", String(buttons));
    $("view").textContent = buttons ? "Picture view" : "Buttons view"; // 1.7.0: a small text button on the start screen
  }
  /** Arrow keys move focus within a group of buttons (row width `cols`). */
  function arrows(group, cols) {
    group.addEventListener("keydown", (e) => {
      const list = [...group.querySelectorAll("button")], i = list.indexOf(document.activeElement);
      const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
      if (i < 0 || !d || !list[i + d]) return;
      e.preventDefault();
      list[i + d].focus();
    });
  }

  /**
   * Ten-frame(s): `frames` × 10 spaces, filled row by row (0–4 top row, 5–9 bottom; frame 2 is 10–19). Tap a space to
   * put a counter there (it snaps to the centre) or take it away. `locked` counters are already there and stay.
   */
  function tenFrame(parent, o) {
    const n = (o.frames || 1) * 10, locked = new Set(o.locked || []);
    let cells = new Set(locked);
    const pic = svg("svg", { viewBox: `0 0 308 ${(n / 5) * 60 + (n > 10 ? 24 : 8)}`, class: "visual frame", "aria-hidden": "true" });
    const group = h("div", { class: "dom framegrid", role: "group", "aria-label": o.label });
    const dots = [], btns = [];
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 5), col = i % 5, x = 4 + col * 60, y = 4 + row * 60 + (row >= 2 ? 16 : 0);
      const g = svg("g", o.readOnly ? { class: "cell" } : { "data-i": i, class: "cell" }); // read-only: a picture, not a target
      g.append(svg("rect", { x, y, width: 60, height: 60 }), svg("circle", { cx: x + 30, cy: y + 30, r: 22 }));
      pic.append(g);
      dots.push(g);
      const label = `Frame ${Math.floor(i / 10) + 1}, row ${(row % 2) + 1}, space ${col + 1}`;
      const b = o.readOnly ? h("span", { class: "cellbtn", role: "img", "data-label": label }) : h("button", { type: "button", class: "cellbtn", "data-i": i, "data-label": label });
      if (!o.readOnly) b.onclick = () => !busy && o.onTap(i);
      group.append(b);
      btns.push(b);
    }
    if (!o.readOnly) {
      pic.addEventListener("click", (e) => { const g = e.target.closest("[data-i]"); if (g) !busy && o.onTap(Number(g.dataset.i)); });
      arrows(group, 5);
    }
    const fig = h("figure", { class: "manip" }, h("figcaption", {}, o.label), pic, group);
    parent.append(fig);
    const update = () => dots.forEach((g, i) => {
      const on = cells.has(i), extra = Object.keys(MARKS).filter((c) => g.classList.contains(c)).map((c) => `, ${MARKS[c]}`).join("");
      const what = (locked.has(i) ? "counter, already there" : on ? "counter" : "empty") + extra;
      g.classList.toggle("on", on); g.classList.toggle("locked", locked.has(i));
      btns[i].classList.toggle("on", on); btns[i].classList.toggle("locked", locked.has(i));
      btns[i].textContent = on ? "●" : "";
      if (o.readOnly) btns[i].setAttribute("aria-label", `${btns[i].dataset.label}: ${what}`);
      else { btns[i].setAttribute("aria-pressed", String(on)); btns[i].setAttribute("aria-label", `${btns[i].dataset.label}: ${what}`); }
    });
    update();
    return {
      get cells() { return [...cells].sort((a, b) => a - b); },
      toggle(i) { if (locked.has(i) || i < 0 || i >= n) return; cells.has(i) ? cells.delete(i) : cells.add(i); update(); },
      set(list) { cells = new Set([...locked, ...list]); update(); },
      /** Highlight spaces (scaffolds): "pulse" a space waiting for a counter, "mark" one counter being counted, "ghost" a model;
       * and (1.1.0) "tint" a counter moved across from the other group, "twice" one counted twice, "gone" one taken away. */
      mark(list, cls) { list.forEach((i) => { dots[i]?.classList.add(cls); btns[i]?.classList.add(cls); }); update(); },
      unmark() { for (const e of [...dots, ...btns]) e.classList.remove("pulse", "mark", "ghost", ...Object.keys(MARKS)); update(); },
      hide(on) { fig.hidden = on; },
      remove() { fig.remove(); },
    };
  }

  /**
   * The number path (1.3.0: a railway). Stations 0–max in rows that fit the board: up to 11 a row, fewer on a phone so a
   * station is never smaller than a comfortable tap, re-flowed when the board is resized. One rail joins them and runs on
   * into the next row. A piece is a train that glides from station to station, facing the way it goes. The whole column
   * (the train's lane, the station and its mark) is the tap target. Tapped stations get a mark; jumps are arcs over the
   * rail; the target wears a star; the start can be shown. The buttons twin is the same ordered list as in 1.1.0.
   */
  function numberPath(parent, o) {
    const W = 76, S = 60, LANE = 52, RH = 150, M = 26; // column, station, train lane, row height, margin (viewBox units)
    let perRow = 11;
    const fit = () => { // stations per row: as many as fit with each column (the tap target) ≥ 52 px (max 11), rows evened out
      // 1.11.0 (owner, 2026-12-07): a short path the game wants on one line goes on one line whenever every column is
      // still at least 44 px (CONSTRAINTS.md); on a narrow phone it keeps its rows.
      const wide = Math.min((parent.clientWidth || 900) - 8, 940); // the picture's width (kit.css: svg.path)
      if (o.oneRow && (wide * W / 44 - 2 * M) / W >= o.max + 1) return o.max + 1;
      const most = Math.max(3, Math.min(11, Math.floor((wide * W / 52 - 2 * M) / W)));
      const rows = Math.ceil((o.max + 1) / most);
      return Math.ceil((o.max + 1) / rows);
    };
    const at = (n) => ({ x: M + (n % perRow) * W, y: 8 + Math.floor(n / perRow) * RH }); // a column's top left
    const mid = (n) => at(n).x + W / 2, railY = (n) => at(n).y + LANE;
    const pic = svg("svg", { class: "visual path", "aria-hidden": "true" });
    const railG = svg("g", { class: "rail" }), arcsG = svg("g", { class: "arcs" }), trainsG = svg("g");
    const list = h("ol", { class: "dom pathlist", "aria-label": o.label });
    const sq = [], btns = [];
    for (let n = 0; n <= o.max; n++) {
      const g = svg("g", { "data-n": n, class: "sq" }), t = svg("text", { x: W / 2, y: LANE + 6 + S / 2 + 11, "text-anchor": "middle" });
      t.textContent = String(n);
      g.append(svg("rect", { class: "hit", x: 0, y: 0, width: W, height: RH - 8 }),
        svg("rect", { class: "station", x: (W - S) / 2, y: LANE + 6, width: S, height: S, rx: 14 }), t,
        svg("circle", { class: "dot", cx: W / 2, cy: LANE + S + 20, r: 7 }),
        svg("path", { class: "starmark", d: "M0-11 3.2-3.4 11.4-3 5-2 7 6.8 0 2.4-7 6.8-5 2-11.4-3-3.2-3.4z", transform: `translate(${W / 2 + S / 2 - 4} ${LANE + 8}) scale(1.5)` }));
      pic.append(g);
      sq.push(g);
      const b = h("button", { type: "button", "data-n": n }, String(n));
      b.onclick = () => !busy && o.onTap(n);
      list.append(h("li", {}, b));
      btns.push(b);
    }
    pic.prepend(railG);
    pic.append(arcsG, trainsG);
    pic.addEventListener("click", (e) => { const g = e.target.closest("[data-n]"); if (g) !busy && o.onTap(Number(g.dataset.n)); });
    arrows(list, 11);
    const said = h("p", { class: "dom jumps" });
    parent.append(h("figure", { class: "manip" }, h("figcaption", {}, o.label), pic, list, said));
    /** A train: original art, facing right; the second train has a roof and a stripe, so they differ by more than colour. */
    const train = (k) => {
      const g = svg("g", { class: `train piece${k}` }), face = svg("g", { class: "face" });
      face.append(svg("rect", { class: "cab", x: -27, y: -40, width: 22, height: 32, rx: 4 }), svg("rect", { class: "win", x: -22, y: -35, width: 12, height: 10, rx: 2 }),
        svg("rect", { class: "body", x: -7, y: -26, width: 33, height: 18, rx: 5 }), svg("rect", { class: "chimney", x: 10, y: -37, width: 8, height: 12, rx: 2 }),
        svg("circle", { class: "lamp", cx: 26, cy: -18, r: 3.5 }),
        ...[-17, 1, 18].map((cx) => svg("circle", { class: "wheel", cx, cy: -6, r: 6 })));
      if (k === 2) face.append(svg("path", { class: "roof", d: "M-31 -40h30" }), svg("path", { class: "stripe", d: "M-5 -17h29" }));
      g.append(face);
      trainsG.append(g);
      return g;
    };
    const pieces = {}, trains = {}, names = { 1: "blue train", 2: "green train" };
    let lastArcs = [[], ""];
    const label = () => btns.forEach((b, n) => {
      const here = Object.entries(pieces).filter(([, p]) => p.n === n).map(([k]) => names[k]);
      b.classList.toggle("here1", pieces[1]?.n === n); b.classList.toggle("here2", pieces[2]?.n === n);
      b.setAttribute("aria-label", `Square ${n}${here.length ? `, ${here.join(" and ")} here` : ""}${sq[n].classList.contains("start") ? ", the start" : ""}${sq[n].classList.contains("star") || sq[n].classList.contains("goal") ? ", the target" : ""}`);
    });
    const place = (k) => {
      const p = pieces[k], t = trains[k] ??= train(k);
      t.setAttribute("visibility", p.n == null ? "hidden" : "visible");
      if (p.n == null) return;
      t.style.transform = `translate(${mid(p.n) + (p.between ? W / 2 : 0) + (k === 2 ? 12 : 0)}px, ${railY(p.n) - (k === 2 ? 4 : 0)}px)`;
      t.firstChild.setAttribute("transform", p.back ? "scale(-1.15 1.15)" : "scale(1.15)");
    };
    const drawArcs = (pairs, cls) => {
      lastArcs = [pairs, cls];
      arcsG.replaceChildren(...pairs.map(([a, b]) => {
        const ya = railY(a) - 44, yb = railY(b) - 44, lift = a === b ? 0 : Math.min(36, 18 + Math.abs(mid(b) - mid(a)) / 6);
        return svg("path", { class: cls, d: `M${mid(a)} ${ya} Q${(mid(a) + mid(b)) / 2} ${Math.min(ya, yb) - lift} ${mid(b)} ${yb}` });
      }));
    };
    function layout() {
      perRow = fit();
      const rows = Math.ceil((o.max + 1) / perRow);
      pic.setAttribute("viewBox", `0 0 ${perRow * W + 2 * M} ${rows * RH}`);
      sq.forEach((g, n) => g.setAttribute("transform", `translate(${at(n).x} ${at(n).y})`));
      // The rail: one track per row. A row that goes on runs out to the right edge with an arrow, and the next row's
      // track comes in from the left edge, the way a line of reading does.
      const d = [], arrowsAt = [];
      for (let r = 0; r < rows; r++) {
        const first = r * perRow, last = Math.min(o.max, first + perRow - 1), y = railY(first);
        d.push(`M${r ? 4 : mid(first) - W / 2 + 6} ${y}H${last < o.max ? perRow * W + 2 * M - 14 : mid(last) + W / 2 - 6}`);
        if (last < o.max) arrowsAt.push(`M${perRow * W + 2 * M - 22} ${y - 9}l9 9-9 9`);
      }
      railG.replaceChildren(svg("path", { class: "ties", d: d.join("") }), svg("path", { class: "track", d: d.join("") }),
        svg("path", { class: "onward", d: arrowsAt.join("") }));
      Object.keys(trains).forEach(place);
      drawArcs(...lastArcs);
    }
    layout();
    const ro = new ResizeObserver(() => { if (!pic.isConnected) return ro.disconnect(); if (fit() !== perRow) layout(); });
    ro.observe(parent);
    label();
    return {
      /** Put a piece (a train) on a station, or (between = true) halfway past it: the "settles between squares" scaffold. */
      piece(k, n, between) {
        const was = pieces[k]?.n;
        pieces[k] = { n, between, back: n != null && was != null && n !== was ? n < was : pieces[k]?.back };
        if (was != null && n != null && n !== was) sfx.step(); // the train chugs to its new station
        place(k);
        label();
      },
      /** Marks: the stations a child tapped. Arcs: jumps between stations (the contrast the counted-start scaffold shows). */
      marks(ns) { [sq, btns].forEach((l) => l.forEach((e, n) => e.classList.toggle("marked", ns.includes(n)))); },
      arcs(pairs, cls = "") {
        drawArcs(pairs, cls);
        said.textContent = pairs.length ? `Jumps: ${pairs.map(([a, b]) => `${a} to ${b}`).join(", ")}.` : "";
      },
      /** Highlights: "hl1"/"hl2" a stretch, "star" the target, "start" where the train starts (kept by unhl). */
      hl(ns, cls) { ns.forEach((n) => { sq[n]?.classList.add(cls); btns[n]?.classList.add(cls); }); label(); },
      unhl() { for (const e of [...sq, ...btns]) e.classList.remove("hl1", "hl2", "star"); label(); },
    };
  }

  /** An unmarked number line 0–max (ends labelled only). Tap the line to place; the place snaps to a whole number. */
  function numberLine(parent, o) {
    const X0 = 40, X1 = 960, x = (v) => X0 + (v / o.max) * (X1 - X0);
    const pic = svg("svg", { viewBox: "0 0 1000 170", class: "visual line", "aria-hidden": "true" });
    const marks = svg("g"), marker = svg("g", { class: "marker", visibility: "hidden" }), truth = svg("g", { class: "truth", visibility: "hidden" });
    const end = (v) => { const t = svg("text", { x: x(v), y: 125, "text-anchor": "middle" }); t.textContent = String(v); return t; };
    marker.append(svg("path", { d: "M0 40 l-16 -30 h32 z" }));
    truth.append(svg("circle", { cx: 0, cy: 70, r: 12 }), svg("text", { x: 0, y: 160, "text-anchor": "middle" }));
    const track = svg("rect", { class: "track", x: X0, y: 30, width: X1 - X0, height: 80 });
    pic.append(svg("line", { x1: X0, y1: 70, x2: X1, y2: 70 }), svg("line", { x1: X0, y1: 50, x2: X0, y2: 90 }), svg("line", { x1: X1, y1: 50, x2: X1, y2: 90 }),
      end(0), end(o.max), marks, truth, marker, track);
    // Coarse words for the buttons twin: a screen reader hears roughly where the place is, never the number itself.
    const where = (v) => ["at the very start", "near the start", "about a quarter of the way", "a bit before the middle", "near the middle",
      "a bit past the middle", "about three quarters of the way", "near the end", "at the very end"][Math.round((v / o.max) * 8)];
    const range = h("input", { type: "range", min: 0, max: o.max, step: 1, value: Math.round(o.max / 2) });
    const box = h("label", { class: "dom linelabel" }, o.label, range);
    const ticks = h("p", { class: "dom ticks" });
    parent.append(h("figure", { class: "manip" }, h("figcaption", { class: "visualonly" }, o.label), pic, box, ticks));
    let placed = null;
    const show = (v) => { placed = v; marker.setAttribute("transform", `translate(${x(v)} 30)`); marker.setAttribute("visibility", "visible");
      range.value = String(v); range.setAttribute("aria-valuetext", where(v)); };
    range.setAttribute("aria-valuetext", "not placed yet");
    range.addEventListener("input", () => !busy && o.onPlace(Number(range.value)));
    track.addEventListener("click", (e) => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(pic.getScreenCTM().inverse());
      !busy && o.onPlace(Math.max(0, Math.min(o.max, Math.round(((p.x - X0) / (X1 - X0)) * o.max))));
    });
    return {
      get at() { return placed; },
      place(v) { if (v == null) { placed = null; marker.setAttribute("visibility", "hidden"); range.setAttribute("aria-valuetext", "not placed yet"); } else show(v); },
      /** Benchmarks revealed after a check: level 1 the halfway mark, level 2 quarters and every ten. */
      reveal(level) {
        const vs = level >= 2 ? [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90] : [50];
        marks.replaceChildren(...vs.flatMap((v) => {
          const big = v % 25 === 0, l = svg("line", { x1: x(v), y1: big ? 45 : 58, x2: x(v), y2: big ? 95 : 82 });
          return big ? [l, end(v)] : [l];
        }));
        ticks.textContent = `Marks shown: ${vs.filter((v) => v % 25 === 0).join(", ")}${level >= 2 ? ", and every ten" : ""}.`;
      },
      truth(v) { truth.setAttribute("transform", `translate(${x(v)} 0)`); truth.lastChild.textContent = String(v); truth.setAttribute("visibility", "visible");
        ticks.textContent += ` ${v} goes here: ${where(v)}.`; },
    };
  }

  // ---------------------------------------------------------------- 1.1.0 additions
  /** Marks on counters and beads, and how the buttons twin says them. */
  const MARKS = { tint: "moved across", twice: "counted twice", gone: "taken away" };

  /**
   * A − value + stepper, the same control in both views (a group of buttons; the value is announced). Plank lengths,
   * place-value columns, digits, towers: a child never needs dozens of single taps.
   */
  function stepper(parent, o) {
    let value = o.value ?? o.min;
    const out = h("output", { class: "stepval", "aria-live": "polite" });
    // 1.3.0: `more` (a node, e.g. a tile picture) can stand in for the "+" face; the buttons and their names are the same.
    const less = h("button", { type: "button", class: "secondary", "aria-label": `${o.label}: one less` }, "−");
    const more = h("button", { type: "button", class: o.more ? "more" : "secondary", "aria-label": `${o.label}: one more` }, o.more || "+");
    const box = h("div", { class: "stepper", role: "group", "aria-label": o.label }, h("span", { class: "steplabel", "aria-hidden": "true" }, o.label), less, out, more);
    const show = () => { out.textContent = o.words ? o.words(value) : String(value); less.disabled = value <= o.min; more.disabled = value >= o.max; };
    const go = (d) => {
      if (busy) return;
      const v = Math.max(o.min, Math.min(o.max, value + d));
      if (v !== value) { value = v; show(); o.onChange && o.onChange(v); }
    };
    less.onclick = () => go(-1);
    more.onclick = () => go(1);
    parent.append(box);
    show();
    return { get value() { return value; }, set(v) { value = v; show(); } };
  }

  /**
   * A bead rack (rekenrek): two rows of 10 beads, 5 red then 5 white, read-only. `set(list)` pushes those beads to the
   * left (0–9 the top row, 10–19 the bottom, each row from the left); marks as on the ten-frame. The same set, mark
   * and unmark as a read-only `tenFrame`, so a game can show either one.
   */
  function beadRack(parent, o) {
    const pic = svg("svg", { viewBox: "0 0 560 150", class: "visual rack", "aria-hidden": "true" });
    for (let r = 0; r < 2; r++) pic.append(svg("line", { class: "wire", x1: 8, y1: 40 + r * 70, x2: 552, y2: 40 + r * 70 }));
    const beads = Array.from({ length: 20 }, (_, i) => {
      const c = svg("circle", { r: 15, cy: 40 + Math.floor(i / 10) * 70, class: `bead ${i % 10 < 5 ? "red" : "white"}` });
      pic.append(c);
      return c;
    });
    const said = h("p", { class: "dom racktext" });
    const fig = h("figure", { class: "manip" }, h("figcaption", {}, o.label), pic, said);
    parent.append(fig);
    let on = new Set();
    const update = () => {
      beads.forEach((b, i) => b.setAttribute("cx", String(on.has(i) ? 26 + (i % 10) * 32 : 248 + (i % 10) * 32)));
      const row = (r) => [...on].filter((i) => Math.floor(i / 10) === r).length;
      const marks = Object.entries(MARKS).map(([c, w]) => [beads.filter((b) => b.classList.contains(c)).length, w]).filter(([n]) => n).map(([n, w]) => `${n} ${w}`);
      said.textContent = `Top row: ${row(0)} of 10 beads pushed over. Bottom row: ${row(1)} of 10.${marks.length ? ` (${marks.join(", ")}.)` : ""}`;
    };
    update();
    return {
      get cells() { return [...on].sort((a, b) => a - b); },
      set(list) { on = new Set(list); update(); },
      mark(list, cls) { list.forEach((i) => beads[i]?.classList.add(cls)); update(); },
      unmark() { beads.forEach((b) => b.classList.remove("pulse", "mark", "ghost", ...Object.keys(MARKS))); update(); },
      remove() { fig.remove(); },
    };
  }

  /**
   * The jump line: an open number line `lo`–`hi` with a gap to cross, from the start bank at `from` to the far bank at
   * `to`. Jumps (Bridge Builder's planks) are arcs from `from` through each landing, labelled with their length; a
   * walker crosses them. On a short line, tapping a number lays a jump to it (`onTap`); the buttons twin writes it all
   * out. `labels`: the numbers written under the line; the far bank's number shows only after `reveal()`.
   */
  function jumpLine(parent, o) {
    const X0 = 40, X1 = 960, x = (v) => X0 + ((v - o.lo) / (o.hi - o.lo)) * (X1 - X0), Y = 160;
    const pic = svg("svg", { viewBox: "0 0 1000 230", class: "visual jline", "aria-hidden": "true" });
    const [l, r] = [Math.min(o.from, o.to), Math.max(o.from, o.to)];
    pic.append(svg("rect", { class: "bank", x: X0 - 20, y: Y, width: x(l) - X0 + 20, height: 30 }),
      svg("rect", { class: "bank", x: x(r), y: Y, width: X1 + 20 - x(r), height: 30 }),
      svg("rect", { class: "river", x: x(l), y: Y + 4, width: x(r) - x(l), height: 40 }),
      svg("line", { class: "axis", x1: X0, y1: Y, x2: X1, y2: Y }));
    const fine = o.hi - o.lo <= 50;
    for (let v = o.lo; v <= o.hi; v++) if (fine || v % 10 === 0) pic.append(svg("line", { class: "tick", x1: x(v), y1: Y - (v % 10 ? 8 : 16), x2: x(v), y2: Y + 8 }));
    const label = (v, cls = "") => { const t = svg("text", { x: x(v), y: Y + 62, "text-anchor": "middle", class: cls }); t.textContent = String(v); return t; };
    o.labels.forEach((v) => pic.append(label(v)));
    const far = label(o.to, "far"); far.textContent = "?";
    const planksG = svg("g", { class: "planks" }), ghostG = svg("g", { class: "planks ghost" }), resultG = svg("g");
    const walker = svg("g", { class: "walker" }), a = o.actor;
    // 1.6.0: an actor is a sheet of 256 px cells ({ src, cols, rows, walk: frames, stop, done }), one cell shown at a time.
    const cell = a && svg("svg", { x: -32, y: -60, width: 64, height: 64, viewBox: "0 0 256 256" });
    const frame = (k) => cell && cell.setAttribute("viewBox", `${(k % a.cols) * 256} ${Math.floor(k / a.cols) * 256} 256 256`);
    if (a) { cell.append(svg("image", { href: a.src, width: a.cols * 256, height: a.rows * 256 })); walker.append(cell); frame(0); }
    else walker.append(svg("circle", { cx: 0, cy: -38, r: 11 }), svg("path", { d: "M-12 -6 L0 -26 L12 -6 Z" }));
    pic.append(far, ghostG, planksG, resultG, walker);
    if (o.onTap && fine) for (let v = o.lo; v <= o.hi; v++) {
      const w = (X1 - X0) / (o.hi - o.lo);
      const t = svg("rect", { class: "hit", x: x(v) - w / 2, y: 10, width: w, height: 210, "data-n": v });
      pic.append(t);
    }
    pic.addEventListener("click", (e) => { const t = e.target.closest("[data-n]"); if (t && o.onTap) !busy && o.onTap(Number(t.dataset.n)); });
    const said = h("p", { class: "dom jtext", "aria-live": "polite" });
    const fig = h("figure", { class: "manip wide" }, h("figcaption", {}, o.label), pic, said);
    parent.append(fig);
    let parts = [], revealed = false;
    const landings = (ps) => ps.map((_, i) => o.from + ps.slice(0, i + 1).reduce((s, p) => s + p, 0));
    const arcs = (g, ps) => g.replaceChildren(...ps.flatMap((p, i) => {
      const a = i ? landings(ps)[i - 1] : o.from, b = landings(ps)[i], mid = (x(a) + x(b)) / 2, lift = 30 + Math.min(70, Math.abs(x(b) - x(a)) / 3);
      const t = svg("text", { x: mid, y: Y - lift / 2 - 22, "text-anchor": "middle" });
      t.textContent = p > 0 ? `+${p}` : `−${-p}`;
      return [svg("path", { d: `M${x(a)} ${Y} Q${mid} ${Y - lift} ${x(b)} ${Y}` }), t];
    }));
    const place = (v) => walker.setAttribute("transform", `translate(${x(Math.max(o.lo, Math.min(o.hi, v)))} ${Y})`);
    const end = () => o.from + parts.reduce((s, p) => s + p, 0);
    const where = () => {
      if (!parts.length) return "No planks yet.";
      const over = (end() - o.to) * Math.sign(o.to - o.from);
      return `Planks: ${parts.map((p) => (p > 0 ? `+${p}` : `−${-p}`)).join(", ")}. ${over === 0 ? "It reaches the far side." : over < 0 ? "It stops before the far side." : "It goes past the far side."}`;
    };
    const write = (extra = "") => { said.textContent = `Start: ${o.from}. Far side: ${revealed ? o.to : "?"}. ${where()} ${extra}`.trim(); };
    place(o.from);
    write();
    return {
      /** Draw the planks (the bridge as built so far). */
      planks(ps) { parts = ps.slice(); arcs(planksG, parts); resultG.replaceChildren(); write(); },
      /** A model drawn as outlines (scaffold 2: the first plank to the next ten). */
      ghost(ps) { arcs(ghostG, ps); write(ps.length ? `A dashed plank shows a start: ${ps.map((p) => (p > 0 ? `+${p}` : `−${-p}`)).join(", ")}.` : ""); },
      /** The walker crosses plank by plank, saying each landing; then the consequence: the gap left, or the extra span. */
      async walk(say) {
        resultG.replaceChildren();
        place(o.from);
        let f = 0;
        const steps = a && !matchMedia("(prefers-reduced-motion: reduce)").matches && setInterval(() => frame(a.walk[f++ % a.walk.length]), 110);
        await wait(300);
        for (const v of landings(parts)) { place(v); say && say(String(v)); await wait(900); }
        clearInterval(steps);
        const e = end(), over = (e - o.to) * Math.sign(o.to - o.from);
        if (a) frame(over ? a.stop : a.done);
        if (over) resultG.append(svg("line", { class: over < 0 ? "short" : "extra", x1: x(e), y1: Y - 4, x2: x(o.to), y2: Y - 4 }));
        write(over < 0 ? `${-over} short: there is still a gap.` : over > 0 ? `${over} too far: past the far side.` : "Across!");
        return over;
      },
      reveal() { revealed = true; far.textContent = String(o.to); write(); },
      reset() { place(o.from); frame(0); resultG.replaceChildren(); ghostG.replaceChildren(); write(); },
    };
  }

  /**
   * Base-ten blocks on a place-value mat: a column per place (hundreds, tens, ones) of flats, sticks and cubes. Every
   * column stays on the mat when it is empty ("0 tens"), never collapsed. Tap a column to add one block (`onTap(place)`);
   * the buttons twin lists the columns.
   */
  const PLACE_NAMES = { hundreds: ["hundred", "hundreds"], tens: ["ten", "tens"], ones: ["one", "ones"] };
  function baseTen(parent, o) {
    const W = 300, pic = svg("svg", { viewBox: `0 0 ${o.places.length * W} 330`, class: "visual mat", "aria-hidden": "true" });
    const cols = o.places.map((p, k) => {
      const g = svg("g", { class: "col", "data-p": p });
      const t = svg("text", { x: k * W + W / 2, y: 30, "text-anchor": "middle" });
      g.append(svg("rect", { x: k * W + 6, y: 4, width: W - 12, height: 322, rx: 14 }), t);
      const blocks = svg("g");
      g.append(blocks);
      pic.append(g);
      return { p, g, t, blocks, k };
    });
    if (o.onTap) pic.addEventListener("click", (e) => { const g = e.target.closest("[data-p]"); if (g) !busy && o.onTap(g.dataset.p); });
    const list = h("ul", { class: "dom matlist", "aria-label": o.label });
    const fig = h("figure", { class: "manip" }, h("figcaption", {}, o.label), pic, list);
    parent.append(fig);
    let counts = o.places.map(() => 0);
    const draw = () => {
      cols.forEach(({ p, t, blocks, k }, i) => {
        const n = counts[i], x0 = k * W + 20, kids = [];
        t.textContent = `${n} ${PLACE_NAMES[p][n === 1 ? 0 : 1]}`;
        for (let j = 0; j < n; j++) {
          if (p === "hundreds") kids.push(svg("rect", { class: "flat", x: x0 + (j % 3) * 88, y: 46 + Math.floor(j / 3) * 88, width: 80, height: 80 }));
          else if (p === "tens") kids.push(svg("rect", { class: "stick", x: x0 + (j % 15) * 17, y: 46 + Math.floor(j / 15) * 140, width: 13, height: 130 }));
          else kids.push(svg("rect", { class: "cube", x: x0 + (j % 8) * 32, y: 46 + Math.floor(j / 8) * 32, width: 26, height: 26 }));
        }
        if (!n) { const e = svg("text", { x: k * W + W / 2, y: 180, "text-anchor": "middle", class: "empty" }); e.textContent = "empty"; kids.push(e); }
        blocks.replaceChildren(...kids);
      });
      list.replaceChildren(...cols.map(({ p }, i) => h("li", {}, `${PLACE_NAMES[p][1][0].toUpperCase()}${PLACE_NAMES[p][1].slice(1)}: ${counts[i]}${counts[i] ? "" : " (empty)"}`)));
    };
    draw();
    return {
      set(c) { counts = c.slice(); draw(); },
      /** Highlight a whole column ("pulse": the empty place), or one block in it while counting aloud ("mark"). */
      markCol(p, cls) { cols.find((c) => c.p === p)?.g.classList.add(cls); list.children[o.places.indexOf(p)]?.classList.add(cls); },
      markBlock(p, j) { cols.find((c) => c.p === p)?.blocks.children[j]?.classList.add("mark"); },
      unmark() { cols.forEach(({ g, blocks }) => { g.classList.remove("pulse", "mark"); [...blocks.children].forEach((b) => b.classList.remove("mark")); });
        [...list.children].forEach((li) => li.classList.remove("pulse", "mark")); },
    };
  }

  /** The art for one pattern tile (an SVG): a shape in its colour, or a picture on a disc of its colour. */
  const SHAPES = { circle: "M32 8a24 24 0 1 0 0.1 0Z", triangle: "M32 6 58 56H6Z", square: "M9 9h46v46H9Z", diamond: "M32 4 60 32 32 60 4 32Z" };
  function tileArt(t) {
    const s = svg("svg", { viewBox: "0 0 64 64", class: "tileart", "aria-hidden": "true" });
    if (!t) { s.append(svg("rect", { class: "slot", x: 4, y: 4, width: 56, height: 56, rx: 10 })); return s; }
    if (t.shape) s.append(svg("path", { d: SHAPES[t.shape], fill: t.colour, class: "shape" }));
    else {
      const e = svg("text", { x: 32, y: 44, "text-anchor": "middle", class: "emoji" });
      e.textContent = t.emoji;
      s.append(svg("circle", { cx: 32, cy: 32, r: 30, fill: t.colour }), t.art ? svg("image", { href: t.art, x: 6, y: 6, width: 52, height: 52 }) : e);
    }
    return s;
  }
  /**
   * Play a pitch with on-device Web Audio (no file, no network); silent where the device has no audio. 1.3.0 adds the
   * loudness, the wave and a delay (in ms) for the feedback sounds below; a tile's pitch is called as before.
   */
  let audio = null;
  function tone(hz, ms = 320, vol = 0.2, type = "sine", after = 0) {
    try {
      audio ??= new AudioContext();
      const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + after / 1000;
      osc.type = type;
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + ms / 1000);
      osc.connect(gain).connect(audio.destination);
      osc.start(t); osc.stop(t + ms / 1000);
    } catch { /* no audio on this device: everything is also shown, and every spoken line captioned */ }
  }
  /**
   * The sound language (DESIGN.md, Sound): defined once, used by every game. Short, soft, never a buzzer. A press ticks;
   * a step on a manipulative chugs; right is a rising three-note chime; "look again" is two soft falling notes; "your
   * turn" is a bright two-note call. None of them is a reward schedule: the same sound every time.
   */
  /** Warm acoustic-like marimba/kalimba note with soft attack and gentle harmonic decay. */
  function pluck(hz, ms = 180, vol = 0.08, afterMs = 0) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime + afterMs / 1000, d = ms / 1000;
      const g = audio.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      const f = audio.createBiquadFilter();
      f.type = "lowpass"; f.frequency.setValueAtTime(hz * 3.5, t); f.frequency.exponentialRampToValueAtTime(hz * 1.2, t + d);
      const o1 = audio.createOscillator(), o2 = audio.createOscillator();
      o1.type = "sine"; o1.frequency.setValueAtTime(hz, t);
      o2.type = "triangle"; o2.frequency.setValueAtTime(hz * 2, t);
      const g2 = audio.createGain(); g2.gain.value = 0.22;
      o1.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(audio.destination);
      o1.start(t); o2.start(t); o1.stop(t + d + 0.02); o2.stop(t + d + 0.02);
    } catch { /* silent fallback */ }
  }
  /** Warm tropical drum hit (bongo/djembe): pitched body drop + soft skin transient, never electrical. */
  function drum(afterMs = 0, pitch = 190) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime + afterMs / 1000;
      const osc = audio.createOscillator(), g = audio.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(pitch * 1.45, t);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, t + 0.14);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.28, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(g); g.connect(audio.destination);
      osc.start(t); osc.stop(t + 0.24);
      // Soft skin slap transient (band-pass filtered short noise burst)
      const len = Math.floor(audio.sampleRate * 0.035);
      const buf = audio.createBuffer(1, len, audio.sampleRate), data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      const src = audio.createBufferSource(); src.buffer = buf;
      const bp = audio.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 900; bp.Q.value = 1.4;
      const ng = audio.createGain(); ng.gain.value = 0.16;
      src.connect(bp); bp.connect(ng); ng.connect(audio.destination);
      src.start(t);
    } catch { /* silent fallback */ }
  }
  // ---------------------------------------------------------------- 1.9.0: lazy-loaded audio clips, spoken voices & world foley
  const clipPools = new Map();
  let activeVoice = null;
  /** Lazy-loaded short audio clip (preload='none', small pool for overlapping hits, silent on error/mute). */
  function clip(url, vol = 0.82, delayMs = 0, fallback = null) {
    const go = () => {
      try {
        let pool = clipPools.get(url);
        if (!pool) { pool = []; clipPools.set(url, pool); }
        let el = pool.find((a) => a.paused || a.ended);
        if (!el) {
          el = new Audio(url);
          el.preload = "none";
          if (pool.length < 4) pool.push(el);
        }
        el.volume = Math.max(0, Math.min(1, vol));
        el.currentTime = 0;
        const p = el.play();
        if (p && typeof p.catch === "function") p.catch(() => { if (fallback) fallback(); });
      } catch {
        if (fallback) fallback();
      }
    };
    if (delayMs > 0) setTimeout(go, delayMs);
    else go();
  }
  /** Recorded spoken clip: always updates captions via captionOnly (no double-voicing), plays lazily (silent if device muted), falls back to say(). */
  function voice(url, text, vol = 0.92) {
    send({ type: "speak", text, captionOnly: true });
    try {
      if (activeVoice) { try { activeVoice.pause(); activeVoice.currentTime = 0; } catch {} }
      let pool = clipPools.get(url);
      if (!pool) { pool = []; clipPools.set(url, pool); }
      let el = pool[0];
      if (!el) { el = new Audio(url); el.preload = "none"; pool.push(el); }
      activeVoice = el;
      el.volume = Math.max(0, Math.min(1, vol));
      el.currentTime = 0;
      const p = el.play();
      if (p && typeof p.catch === "function") p.catch(() => say(text));
    } catch {
      say(text);
    }
  }
  const SLUG_FOLEY = {
    "story-order": "page", "grammar-and-vocab": "page", "spelling-patterns": "page",
    "robot-chef": "kitchen", "kitchen-chemistry": "kitchen",
    "sink-or-float": "water", "dissolve-it": "water", "water-cycle": "water", "weather-watch": "water",
    "bubble-lab": "bubble", "mixing-lab": "bubble", "solid-or-liquid": "bubble",
    "gentle-toppling": "wood", "bridge-builder": "wood", "ten-frame-workshop": "wood",
    "build-a-number": "wood", "materials-sort": "wood", "texture-sort": "wood",
    "balance-scale": "brass", "coin-market": "brass", "tick-tock-turn": "brass", "word-devices": "brass",
    "fraction-fold": "paper", "make-a-collage": "paper", "true-view": "paper", "measure-the-room": "paper",
    "just-gardening": "garden", "life-cycle-order": "garden", "groups-and-arrays": "garden",
    "habitat-match": "garden", "animal-tracks": "garden", "who-eats-what": "garden", "seasons-and-sky": "garden",
    "staged-coding": "cyber", "loop-loops": "cyber", "muscle-code": "cyber",
    "hundred-chart-trek": "cyber", "spot-the-wrong-step": "cyber",
    "colour-lab": "paint", "colour-mixing": "paint", "symmetry-painting": "paint",
    "pattern-pictures": "paint", "five-senses": "paint",
    "marble-run": "coaster", "ramp-lab": "coaster", "car-route": "coaster",
    "bridge-constructor": "coaster", "push-pull-sort": "coaster",
    "magnet-match": "magnet", "shape-workshop": "magnet",
    "number-path": "train", "open-line-jumps": "train", "balloon-burst": "train",
    "spinner-lab": "wheel", "graph-builders": "wheel", "pattern-parade": "wheel",
    "instrument-families": "music", "do-re-mi": "music", "high-low-pitch": "music",
    "rhythm-echo": "music", "alphabet-keyboard": "music", "sound-sort": "music", "rhyme-time": "music",
  };
  const foleyPack = () => (game && game.foley) || SLUG_FOLEY[slug] || "wood";
  const sfx = {
    tap: () => clip(`../../audio/foley/${foleyPack()}-tap.mp3`, 0.42, 0, () => pluck(587, 70, 0.045)),
    step: () => pluck(440, 110, 0.06),
    good: () => clip(`../../audio/foley/${foleyPack()}-good.mp3`, 0.62, 0, () => { pluck(523.25, 130, 0.08, 0); pluck(783.99, 200, 0.09, 65); }),
    miss: () => clip(`../../audio/foley/${foleyPack()}-miss.mp3`, 0.52, 0, () => { pluck(349.23, 150, 0.06, 0); pluck(293.66, 200, 0.06, 110); }),
  };
  /**
   * A row of pattern tiles, each coded three ways (colour, shape or picture, and its pitch, never colour alone).
   * `null` is an empty place to fill. Tap a tile (`onTap(i)`); the buttons twin names every tile.
   */
  function tileStrip(parent, o) {
    const pic = svg("svg", { class: "visual strip", "aria-hidden": "true" });
    const list = h("ol", { class: "dom striplist", "aria-label": o.label });
    if (o.onTap) {
      pic.addEventListener("click", (e) => { const g = e.target.closest("[data-i]"); if (g) !busy && o.onTap(Number(g.dataset.i)); });
      arrows(list, 20);
    }
    const fig = h("figure", { class: "manip wide" }, h("figcaption", {}, o.label), pic, list);
    parent.append(fig);
    let tiles = [];
    let els = [];
    // 1.3.0: a long strip wraps into rows (like a line of reading) rather than shrink a tile under 50 px; it re-flows
    // when the board is resized, keeping its marks.
    const layout = () => {
      const per = Math.max(1, Math.min(tiles.length, Math.floor(((parent.clientWidth || 900) - 8) / 52)));
      pic.setAttribute("viewBox", `0 0 ${per * 70 + 6} ${Math.ceil(tiles.length / per) * 76}`);
      pic.style.width = `min(100%, ${per * 70 + 6}px)`;
      [...pic.children].forEach((g, i) => g.setAttribute("transform", `translate(${6 + (i % per) * 70} ${6 + Math.floor(i / per) * 76})`));
    };
    const ro = new ResizeObserver(() => (pic.isConnected ? layout() : ro.disconnect()));
    ro.observe(parent);
    const draw = () => {
      const gs = tiles.map((t, i) => {
        const g = svg("g", { class: "tile", "data-i": i });
        const art = tileArt(t); // a nested svg needs its own box: CSS sizes do not apply inside another svg
        for (const [k, v] of Object.entries({ x: 8, y: 8, width: 48, height: 48 })) art.setAttribute(k, v);
        g.append(svg("rect", { class: "frame", x: -3, y: -3, width: 70, height: 70, rx: 12 }), art);
        return g;
      });
      pic.replaceChildren(...gs);
      layout();
      els = tiles.map((t, i) => {
        const name = `${i + 1}: ${t ? t.name : "empty"}`;
        const b = o.onTap ? h("button", { type: "button", "data-i": i, "aria-label": name, onclick: () => !busy && o.onTap(i) }, tileArt(t))
          : h("span", { class: "tilebox", role: "img", "aria-label": name }, tileArt(t));
        return b;
      });
      list.replaceChildren(...els.map((b) => h("li", {}, b)));
    };
    return {
      set(t) { tiles = t.slice(); draw(); },
      /** Highlight tiles: "core" the repeating unit, "mark" the tile being played, "ghost" a hint, "pulse" a place to look. */
      mark(is, cls) { is.forEach((i) => { pic.children[i]?.classList.add(cls); els[i]?.classList.add(cls); }); },
      unmark() { [...pic.children, ...els].forEach((e) => e.classList.remove("core", "mark", "ghost", "pulse")); },
    };
  }

  // ---------------------------------------------------------------- the session flow
  // Items come from the server in order (warm-up, Teach→Play→Prove cycles, transfer). The game supplies, per item, a
  // controller made with the manipulatives above: { begin, ready, response, state, restore, model, again?, help, worked,
  // success }. The kit runs the loop: demonstrator if the server marked the item `model`, Check (explicit), Undo, a
  // save after every meaningful action, the ladder on a miss (scaffold 1 → 2 → worked solution → near-transfer item),
  // resume from the server's progress, and closure. A miss never restarts anything and never takes anything away.
  let items = [], idx = 0, seq = 0, misses = 0, tally = { correct: 0, total: 0 }, ctl = null, history = [], busy = false, finished = false;
  let waiting = false; // 1.3.0: Check pressed, the server's answer not back yet
  const token = () => start.token;
  const feedback = (text, cls = "hint") => { const f = $("feedback"); f.textContent = text || ""; f.className = cls; };
  const saveBoard = () => send({ type: "save", token: token(), state: { item: idx, board: ctl ? ctl.state() : null } });
  const isDirty = () => {
    if (!ctl || fresh === null) return false;
    try { return JSON.stringify(ctl.state()) !== JSON.stringify(fresh); } catch { return history.length >= 2; }
  };
  const isAuto = () => (typeof game?.autoSubmit === "function" ? !!game.autoSubmit(items[idx]) : !!game?.autoSubmit);
  const hideEdit = () => (typeof game?.hideEdit === "function" ? !!game.hideEdit(items[idx]) : false);
  function refresh() {
    const auto = isAuto();
    const noEdit = hideEdit();
    const readyNow = !!(ctl && ctl.ready());
    $("check").hidden = auto || !$("next").hidden;
    // Workstream A7: #check stays clickable when empty (only disabled during network wait) so pressing Done with nothing
    // placed gives a gentle visible prompt instead of a silent dead click.
    $("check").disabled = busy;
    $("check").classList.toggle("not-ready", !busy && !readyNow);
    $("check").setAttribute("aria-disabled", String(busy || !readyNow));
    $("undo").hidden = noEdit;
    $("undo").disabled = busy || history.length < 2;
    if ($("clear")) {
      $("clear").hidden = noEdit || !(game && game.hasClear !== false && (ctl && ctl.clear || history.length > 0));
      $("clear").disabled = busy || !isDirty();
    }
    $("again").hidden = !ctl || !ctl.again || busy;
    // Workstream A2: never show "Watch" lock chip during normal play/misses; only during explicit user-triggered "Watch how" demo.
    $("watch").hidden = !replaying;
    document.body.classList.toggle("busy", busy);
    $("check").classList.toggle("waiting", waiting);
  }

  let startGuardUntil = 0, startTapX = -999, startTapY = -999;
  const TARGETS = "button, [data-i], [data-n], [data-p], .track, input";
  function guardStartLeak(e) {
    if (Date.now() < startGuardUntil && e.target instanceof Element && e.target.closest("#area, .controls")) {
      const sameSpot = typeof e.clientX === "number" && typeof e.clientY === "number"
        && Math.abs(e.clientX - startTapX) <= 24 && Math.abs(e.clientY - startTapY) <= 24;
      if (sameSpot) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }
      // A genuine tap elsewhere on the board immediately clears the Start double-tap guard.
      startGuardUntil = 0;
    }
    return false;
  }
  function pressed(e) {
    if (guardStartLeak(e)) return;
    const t = e.target instanceof Element && e.target.closest(TARGETS);
    if (!t || t.disabled || !$("area")) return;
    if (busy && t.closest("#area, .controls")) { if (replaying) restart($("watch"), "nudge"); return; }
    restart(t, "pop");
    if (!t.closest("[data-own-sound]")) sfx.tap(); // 1.11.0: a piece that sings its own note gets no extra tick
  }
  const restart = (el, cls) => { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); };
  addEventListener("pointerdown", pressed, true);
  addEventListener("click", (e) => { guardStartLeak(e); }, true);
  addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") pressed(e); }, true);
  let replaying = false;
  const api = {
    say, prompt, wait, feedback, item: () => items[idx], index: () => idx, items: () => items,
    changed() {
      if (replaying) return;
      history.push(ctl.state());
      saveBoard();
      refresh();
      if (isAuto() && !busy && ctl && ctl.ready()) checkIt();
    },
    submit: () => { if (!busy && ctl && ctl.ready()) checkIt(); },
    refresh,
  };

  const slug = location.pathname.split("/").at(-3);
  // Curated WCAG-AA (>= 4.5:1) world-matched palettes for all 62 games (no generic purple fallback).
  const PAL = {
    forest:  { btn: "#246b1d", btnDeep: "#164512", btnText: "#ffffff" },
    teal:    { btn: "#146359", btnDeep: "#0c3f39", btnText: "#ffffff" },
    ocean:   { btn: "#1b599e", btnDeep: "#103a6b", btnText: "#ffffff" },
    gold:    { btn: "#f5a623", btnDeep: "#9e6200", btnText: "#1b1f3b" },
    amber:   { btn: "#f08a24", btnDeep: "#9c4e00", btnText: "#1b1f3b" },
    coral:   { btn: "#ff8c66", btnDeep: "#b3431e", btnText: "#1b1f3b" },
    berry:   { btn: "#a81d4a", btnDeep: "#6e0e2e", btnText: "#ffffff" },
    cyan:    { btn: "#38d6f0", btnDeep: "#0b7b8f", btnText: "#1b1f3b" },
    rust:    { btn: "#a1410d", btnDeep: "#682605", btnText: "#ffffff" },
    meadow:  { btn: "#2e6f29", btnDeep: "#1b4718", btnText: "#ffffff" },
    sky:     { btn: "#1d5fa3", btnDeep: "#113c6b", btnText: "#ffffff" },
    plum:    { btn: "#7a2e6d", btnDeep: "#4d1a44", btnText: "#ffffff" },
    sunset:  { btn: "#f7b538", btnDeep: "#a66d00", btnText: "#1b1f3b" },
  };
  const SLUG_PAL = {
    "balance-scale": "forest", "ten-frame-workshop": "teal", "number-path": "sky", "bridge-builder": "amber",
    "build-a-number": "amber", "pattern-parade": "cyan", "shape-workshop": "sunset", "open-line-jumps": "coral",
    "hundred-chart-trek": "ocean", "measure-the-room": "rust", "groups-and-arrays": "meadow", "fraction-fold": "berry",
    "graph-builders": "teal", "coin-market": "gold", "spinner-lab": "plum", "balloon-burst": "sky",
    "true-view": "ocean", "tick-tock-turn": "gold",
    "alphabet-keyboard": "sky", "rhyme-time": "berry", "sound-sort": "teal", "word-devices": "coral",
    "grammar-and-vocab": "ocean", "spelling-patterns": "forest", "story-order": "coral",
    "sink-or-float": "ocean", "solid-or-liquid": "cyan", "water-cycle": "sky", "weather-watch": "sky",
    "seasons-and-sky": "sunset", "five-senses": "berry",
    "just-gardening": "meadow", "habitat-match": "forest", "life-cycle-order": "meadow", "who-eats-what": "forest",
    "animal-tracks": "rust",
    "colour-mixing": "berry", "colour-lab": "plum", "symmetry-painting": "coral", "pattern-pictures": "sunset",
    "texture-sort": "rust", "make-a-collage": "amber",
    "do-re-mi": "gold", "high-low-pitch": "cyan", "instrument-families": "amber", "rhythm-echo": "amber",
    "ramp-lab": "rust", "magnet-match": "ocean", "marble-run": "teal", "push-pull-sort": "coral",
    "gentle-toppling": "sunset", "bridge-constructor": "rust",
    "mixing-lab": "plum", "dissolve-it": "teal", "materials-sort": "rust", "bubble-lab": "cyan",
    "kitchen-chemistry": "amber",
    "car-route": "gold", "staged-coding": "cyan", "spot-the-wrong-step": "coral", "loop-loops": "teal",
    "robot-chef": "amber", "muscle-code": "ocean",
  };
  function setBackdrop(isIntro) {
    document.body.classList.toggle("on-intro", isIntro);
    const sceneUrl = (game && game.sceneBg) || `../../scenes/${slug}.webp`;
    document.body.style.backgroundImage = `url(${sceneUrl})`;
  }
  function applyTheme() {
    const base = PAL[SLUG_PAL[slug]] || PAL.gold;
    const th = { ...base, ...(game && game.theme ? game.theme : {}) };
    const r = document.documentElement.style;
    if (th.btn) r.setProperty("--theme-btn", th.btn);
    if (th.btnDeep) r.setProperty("--theme-btn-deep", th.btnDeep);
    if (th.btnText) r.setProperty("--theme-btn-text", th.btnText);
    if (th.secBg) r.setProperty("--theme-sec-bg", th.secBg);
    if (th.secText) r.setProperty("--theme-sec-text", th.secText);
    if (th.secBorder) r.setProperty("--theme-sec-border", th.secBorder);
  }
  function chrome() {
    applyTheme();
    setBackdrop(true);
    document.body.append(
      h("header", { class: "bar" },
        h("p", { class: "prompt" }, h("span", { id: "icon", "aria-hidden": "true" }), h("span", { id: "ptext" })),
        h("span", { id: "watch", class: "watch", hidden: true }, icon("eye"), "Watch"),
        h("button", { id: "how", type: "button", class: "secondary", hidden: true, "aria-label": "Instructions", onclick: openHelp }, "?")),
      h("section", { id: "intro", hidden: true },
        h("p", { id: "intro-title" }, game.title || ""),
        h("p", { id: "goal" }),
        h("div", { class: "intro-actions" },
          h("button", { id: "resume", type: "button", class: "big", hidden: true, onclick: (e) => ready(true, e) }, ...withIcon("play", "Resume")),
          h("button", { id: "ready", type: "button", class: "big", onclick: (e) => ready(false, e) }, ...withIcon("play", "Start")),
          h("button", { id: "instructions", type: "button", class: "secondary", onclick: openHelp }, ...withIcon("help", "Instructions"))),
        h("button", { id: "view", type: "button", class: "quiet", "aria-pressed": "false", onclick: () => setView(!document.body.classList.contains("buttons")) })),
      h("section", { id: "play", hidden: true },
        // Workstream A1: #stage stays in DOM for screen readers & tests (.sr-only) so ONLY one compact task line (#qchip) sits at top.
        h("h2", { id: "stage", class: "sr-only" }),
        h("p", { id: "qchip", "aria-hidden": "true" }),
        h("div", { id: "area" }),
        h("div", { class: "controls" },
          h("button", { id: "undo", type: "button", class: "secondary", onclick: undo }, ...withIcon("undo", "Undo")),
          h("button", { id: "clear", type: "button", class: "secondary", onclick: clearBoard }, "Clear"),
          h("button", { id: "again", type: "button", class: "secondary", hidden: true, onclick: () => ctl && ctl.again && !busy && ctl.again() }, ...withIcon("eye", "Show me again")),
          h("button", { id: "next", type: "button", hidden: true }, ...withIcon("next", "Next")),
          h("button", { id: "check", type: "button", onclick: checkIt }, ...withIcon(game.checkLabel ? "next" : "check", game.checkLabel || "Done"))),
        h("p", { id: "feedback", role: "status", "aria-live": "polite" })),
      h("div", { id: "help-modal", class: "modal-backdrop", hidden: true, role: "dialog", "aria-modal": "true", "aria-labelledby": "help-title" }),
      h("section", { id: "end", hidden: true }, icon("star"), h("h1", {}, "All done!"), h("p", { id: "endline" })));
  }

  let resumeBoard = null;
  function begin() {
    chrome();
    document.body.classList.toggle("readable", !!start.accessibility.dyslexiaFont);
    setView(!!start.accessibility.accessibleMode);
    items = start.items.slice();
    ({ done: idx, seq, misses } = start.progress);
    tally = { correct: start.progress.correct || 0, total: seq };
    const hasResume = !!(seq || start.resume);
    resumeBoard = start.resume && start.resume.item === idx ? start.resume.board : null;
    if (hasResume) {
      $("resume").hidden = false;
      $("ready").classList.add("secondary");
      $("ready").classList.remove("big");
    }
    $("intro").hidden = false;
    $("goal").textContent = goalOf(items[idx]);
    const goal = $("goal").textContent;
    prompt(`${game.title}! ${goal ? `${goal} ` : ""}Tap start.`, "");
    (hasResume ? $("resume") : $("ready")).focus();
  }
  const goalOf = (item) => (typeof game.goal === "function" ? game.goal(item) : game.goal) || "";
  function ready(doResume, ev) {
    // Workstream A7: same-spot double-tap guard on Start/Resume prevents an accidental second tap at the Start button's
    // coordinates from leaking onto a board button underneath, without blocking genuine taps elsewhere on the board.
    if (ev && ev.detail > 0 && (ev.clientX || ev.clientY)) {
      startTapX = ev.clientX;
      startTapY = ev.clientY;
      startGuardUntil = Date.now() + 260;
    } else {
      startGuardUntil = 0;
    }
    send({ type: "started", token: token() });
    if (!doResume) { resumeBoard = null; }
    play(doResume ? resumeBoard : null);
  }

  async function play(board) {
    if (finished) return;
    if (idx >= items.length) return finish();
    if (idx > 0) startGuardUntil = 0;
    const item = items[idx], stage = game.stages[item.stage];
    setBackdrop(false);
    $("intro").hidden = true; $("play").hidden = false; $("next").hidden = true; $("how").hidden = false;
    feedback("");
    if ($("qchip")) $("qchip").textContent = "";
    $("stage").textContent = stage.name;
    $("area").replaceChildren();
    ctl = game.mount(item, $("area"), api);
    history = [ctl.state()];
    fresh = history[0];
    if (board) ctl.restore(board);
    history = [ctl.state()];
    busy = false;
    ctl.begin(misses > 0);
    refresh();
    saveBoard();
  }

  let fresh = null;
  function trapModal(modal, onEsc) {
    const onKey = (e) => {
      if (e.key === "Escape" && onEsc) { e.preventDefault(); onEsc(); return; }
      if (e.key !== "Tab") return;
      const btns = [...modal.querySelectorAll("button:not([disabled])")];
      if (!btns.length) return;
      const first = btns[0], last = btns[btns.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    modal.addEventListener("keydown", onKey);
    return () => modal.removeEventListener("keydown", onKey);
  }

  // Workstream B: One-screen, game-matched Instructions + visual SVG diagrams for all 62 games (behind "?" only;
  // never auto-shown, never locking, never spoiling the live question's answer).
  const HELP_SPEC = {
    "ten-frame-workshop": { k: "frame", tip: "Tap boxes to place counters and match the number shown. Tap a counter to take it back, then press Done!" },
    "number-path": { k: "path", tip: "Tap each station along the track one hop at a time, forward or backward, then press Done!" },
    "bridge-builder": { k: "bridge", tip: "Jump cleanly to the next ten first, then add or take away what is left to cross the bridge!" },
    "build-a-number": { k: "baseten", tip: "Tap the hundreds, tens, and ones columns to build or trade blocks that match the target number." },
    "pattern-parade": { k: "pattern", tip: "Find the short repeating core first, then keep the pattern going or fill the missing spot." },
    "balance-scale": { k: "balance", tip: "Make both pans equal the same total weight! Look closely at the numbers on each weight tile." },
    "shape-workshop": { k: "shapes", tip: "Check each shape's sides, corners, and colour — sort, place, or match the rule step by step." },
    "open-line-jumps": { k: "bridge", tip: "Pick your starting number, then hop by tens and ones on the number line until you land on the total." },
    "hundred-chart-trek": { k: "chart", tip: "Tap squares right on the chart! Down 1 row adds 10, up subtracts 10, right adds 1, left subtracts 1." },
    "measure-the-room": { k: "ruler", tip: "Line objects up at the start line, place units end-to-end with zero gaps, or count spaces along the ruler." },
    "groups-and-arrays": { k: "array", tip: "Plant neat equal rows of trees! Count by rows or columns to see how many trees fit in all." },
    "fraction-fold": { k: "fraction", tip: "Count the equal parts in the whole first (bottom number), then count the shaded parts (top number)." },
    "graph-builders": { k: "graph", tip: "Stack squares up from the bottom baseline with no gaps, then read the tallest or asked column." },
    "coin-market": { k: "coins", tip: "Tap Canadian coins to build the exact price or make change. Bigger coin doesn't always mean bigger value!" },
    "spinner-lab": { k: "spinner", tip: "Look at how much of the wheel is painted your colour: none = impossible, half = equal chance, all = certain." },
    "balloon-burst": { k: "balloons", tip: "Pop the balloons in order from SMALLEST number to LARGEST number. Watch out for upside-down digits!" },
    "true-view": { k: "cubes", tip: "Imagine standing at the arrow: you see the tallest tower in each column. Opposite die faces always add to 7." },
    "tick-tock-turn": { k: "clock", tip: "Turn the minute hand forward or back by 5-minute steps! When it passes 12, the hour hand moves too." },
    "word-devices": { k: "listen", tip: "Say each word aloud! Rhymes sound the same at the END; same-start words share the FIRST sound." },
    "grammar-and-vocab": { k: "sort", tip: "Ask yourself: can you point to it (naming word / thing) or can you DO it (action word / verb)?" },
    "alphabet-keyboard": { k: "letters", tip: "Say the pictured word slowly and listen carefully for the letter sound it asks for, or match the small letter." },
    "sound-sort": { k: "soundbin", tip: "Tap any picture's speaker to hear the word, then drop it into the basket that matches its VERY FIRST sound." },
    "rhyme-time": { k: "listen", tip: "Listen from the vowel to the end of the word — cat, hat, and bat all end with the same -at sound!" },
    "story-order": { k: "order", tip: "Look closely at the comic pictures and tap them in order: what happens FIRST, NEXT, and LAST?" },
    "sink-or-float": { k: "sort", tip: "Think about what each object is made of: wood and air-filled things float, while metal and stone sink!" },
    "solid-or-liquid": { k: "sort", tip: "Solids keep their own shape. Liquids pour and take the cup's shape — even slow ones like honey!" },
    "weather-watch": { k: "sky", tip: "Check the sky picture for sun, drops, flakes, or wind. Remember: weather guesses say MIGHT, never for sure." },
    "seasons-and-sky": { k: "sort", tip: "Use ALL the clues in the picture together (snow, buds, beach, falling leaves) to match the right season." },
    "five-senses": { k: "senses", tip: "Picture Pip noticing the clue: did Pip hear (ears), see (eyes), smell (nose), taste (tongue), or feel (hands)?" },
    "water-cycle": { k: "order", tip: "Follow the water round and round: sun warms water → vapour rises → clouds form → rain falls → lake collects!" },
    "just-gardening": { k: "order", tip: "Plants grow from seed to sprout to flower to fruit, and need balanced sun, soil, air, and just enough water." },
    "habitat-match": { k: "pick", tip: "Think about what each wild animal or plant needs to survive: pond water, forest trees, desert heat, or arctic snow." },
    "life-cycle-order": { k: "order", tip: "Start with the egg or seed and follow how the living thing changes shape — not just smallest to biggest!" },
    "who-eats-what": { k: "pick", tip: "Think about what each animal eats in nature, or which flying helpers carry pollen from flower to flower." },
    "animal-tracks": { k: "tracks", tip: "Look closely at the track's shape and count the toes: 2 hoof halves = deer, webbed = duck, 5 toes = bear!" },
    "colour-mixing": { k: "mix", tip: "Tap two paint scoops into the bowl to mix the target colour! Adding white makes tints; black makes shades." },
    "colour-lab": { k: "mix", tip: "Read the recipe counts carefully: how many scoops of each paint make the target colour? Order does not matter!" },
    "symmetry-painting": { k: "mirror", tip: "Paint or pick the true mirror side! Imagine folding down the center line so every square lands on its twin." },
    "pattern-pictures": { k: "pattern", tip: "Say the garland, fence, or quilt pattern aloud from the left — watch both colour and shape rules!" },
    "texture-sort": { k: "sort", tip: "Imagine touching the real object with your fingers! A photo of bark looks rough, but feels smooth." },
    "make-a-collage": { k: "collage", tip: "Look at the finished model picture, then choose the matching piece for numbered part 1, part 2, and part 3!" },
    "do-re-mi": { k: "music", tip: "Higher notes sit higher up on the lines and spaces of the staff! Listen to Pip's tune and match its steps." },
    "high-low-pitch": { k: "pitch", tip: "Tap the speaker on EACH card to hear both notes first, then pick the higher pitch — even if it plays softly!" },
    "instrument-families": { k: "sort", tip: "Sort by HOW you play each instrument: pluck strings, press keys, hit/shake drums, or blow into winds." },
    "rhythm-echo": { k: "rhythm", tip: "Listen to the beat, then tap Drum for a beat and Rest for a quiet beat in order. Use Hear it again anytime!" },
    "gentle-toppling": { k: "topple", tip: "When the ball hits a block, that block AND every block stacked above it fall down — blocks below stay standing!" },
    "ramp-lab": { k: "ramp", tip: "Higher ramps roll balls farther, rough ramps slow them down with friction, and weight barely changes distance." },
    "magnet-match": { k: "pick", tip: "Magnets pull iron and steel! Shiny glass, plastic, copper, and gold do not stick to a magnet." },
    "marble-run": { k: "build", tip: "Marbles roll downhill, never uphill! Place one slope-down for each step down, flats to glide, and a curve if needed." },
    "push-pull-sort": { k: "sort", tip: "Act it out with your hands: moving AWAY from you is a push; pulling TOWARD you is a pull!" },
    "bridge-constructor": { k: "bridge", tip: "Cross the exact span width with a pillar under every joint. Heavy trucks need strong steel beams (2 spans)." },
    "mixing-lab": { k: "mix", tip: "Predict what happens when Pip mixes the ingredients: fizz, colour change, spread, lumps, or oil floating on water." },
    "dissolve-it": { k: "sort", tip: "Stir and see! Dissolved sugar or salt breaks into tiny invisible bits still inside the water — it is not gone!" },
    "materials-sort": { k: "sort", tip: "Think about what each object is made of (wood, metal, glass, fabric, paper) and why that material fits its job." },
    "bubble-lab": { k: "pick", tip: "No matter what shape the wand is, every bubble pulls itself into a round sphere — bigger wands make bigger bubbles!" },
    "kitchen-chemistry": { k: "mix", tip: "Heat makes solids MELT (ice → water); stirring sugar in water DISSOLVES it; baking soda + acid FIZZES!" },
    "car-route": { k: "code", tip: "Imagine sitting inside the car facing forward! Pick left, straight, or right at each turn to reach the goal." },
    "staged-coding": { k: "code", tip: "Plan forward and turn blocks from the star's own point of view, then tap Run to watch the star walk your plan!" },
    "spot-the-wrong-step": { k: "code", tip: "Tap Watch it run to trace each step on the grid, find the ONE step that goes wrong, and tap it!" },
    "loop-loops": { k: "code", tip: "Instead of many Forward blocks, use Repeat N times + Forward to jump straight down the row in just two blocks!" },
    "robot-chef": { k: "order", tip: "Tap the recipe cards in the exact order the robot must follow — and leave out any silly card!" },
    "muscle-code": { k: "order", tip: "Order each body movement step by step, and remember: muscles can only PULL, so they work in opposite pairs!" },
  };

  function buildHelpDiagram(s) {
    const spec = HELP_SPEC[s] || { k: "pick" };
    const pic = svg("svg", { viewBox: "0 0 280 100", class: "teach-pic", "aria-hidden": "true" });
    const txt = (x, y, str, size = 18, fill = "#1b1f3b") => {
      const t = svg("text", { x, y, "text-anchor": "middle", "font-size": size, "font-weight": 800, fill });
      t.textContent = str; return t;
    };
    const box = (x, y, w, hh, fill, extra = {}) => svg("rect", { x, y, width: w, height: hh, rx: 10, fill, stroke: "#1b1f3b", "stroke-width": 3, ...extra });
    const dot = (cx, cy, r, fill) => svg("circle", { cx, cy, r, fill, stroke: "#1b1f3b", "stroke-width": 2.5 });
    switch (spec.k) {
      case "frame": // Dot-Bot's pictured ten-frame example (3 counters on a 10-frame)
        pic.append(box(40, 16, 200, 68, "#fff"));
        for (let c = 0; c < 5; c++) for (let r = 0; r < 2; r++) {
          pic.append(svg("rect", { x: 40 + c * 40, y: 16 + r * 34, width: 40, height: 34, fill: "none", stroke: "#1b1f3b", "stroke-width": 2 }));
          if (r === 0 && c < 3) pic.append(dot(60 + c * 40, 33, 11, "#146359"));
        }
        pic.append(txt(140, 96, "Example: 3 counters", 13));
        break;
      case "path":
        for (let i = 0; i < 5; i++) pic.append(box(18 + i * 50, 44, 42, 38, i === 1 ? "#e3efff" : i === 3 ? "#fff1b8" : "#fff"), txt(39 + i * 50, 69, String(i + 1), 19));
        pic.append(svg("path", { d: "M39 42Q64 12 89 42M89 42Q114 12 139 42", fill: "none", stroke: "#1d5fa3", "stroke-width": 4, "stroke-linecap": "round" }));
        pic.append(txt(140, 18, "+2 hops!", 14, "#1d5fa3"));
        break;
      case "bridge":
        pic.append(svg("line", { x1: 20, y1: 68, x2: 260, y2: 68, stroke: "#1b1f3b", "stroke-width": 4 }));
        pic.append(svg("path", { d: "M42 66Q92 22 142 66", fill: "none", stroke: "#f08a24", "stroke-width": 5 }));
        pic.append(svg("path", { d: "M142 66Q192 28 232 66", fill: "none", stroke: "#146359", "stroke-width": 5 }));
        pic.append(txt(42, 88, "8", 16), txt(142, 88, "10", 16, "#f08a24"), txt(232, 88, "13", 16, "#146359"), txt(92, 34, "+2", 15, "#f08a24"), txt(188, 38, "+3", 15, "#146359"));
        break;
      case "baseten":
        pic.append(box(30, 14, 24, 72, "#7fb27b"), txt(42, 96, "10", 13));
        for (let i = 0; i < 3; i++) pic.append(box(88 + i * 26, 56, 20, 20, "#f2c46d"));
        pic.append(txt(124, 96, "3 ones", 13), txt(196, 56, "= 13", 24));
        break;
      case "pattern":
        pic.append(dot(34, 50, 16, "#ef4444"), box(62, 34, 32, 32, "#3b82f6"), dot(122, 50, 16, "#ef4444"), box(150, 34, 32, 32, "#3b82f6"),
          box(200, 30, 40, 40, "#fff1b8", { "stroke-dasharray": "6 4" }), txt(220, 57, "?", 24));
        break;
      case "balance":
        pic.append(svg("line", { x1: 42, y1: 54, x2: 238, y2: 54, stroke: "#1b1f3b", "stroke-width": 5 }));
        pic.append(svg("polygon", { points: "140,56 122,86 158,86", fill: "#246b1d", stroke: "#1b1f3b", "stroke-width": 3 }));
        pic.append(box(48, 22, 40, 30, "#ffd23f"), txt(68, 43, "5", 18), box(172, 22, 28, 30, "#93c5fd"), txt(186, 43, "3", 16), box(204, 22, 28, 30, "#93c5fd"), txt(218, 43, "2", 16));
        break;
      case "clock":
        pic.append(dot(90, 50, 38, "#fffdf7"), svg("line", { x1: 90, y1: 50, x2: 90, y2: 24, stroke: "#1b1f3b", "stroke-width": 4, "stroke-linecap": "round" }),
          svg("line", { x1: 90, y1: 50, x2: 112, y2: 50, stroke: "#f08a24", "stroke-width": 5, "stroke-linecap": "round" }),
          txt(196, 44, "+5 min", 18, "#1d5fa3"), txt(196, 68, "per mark", 14));
        break;
      case "mirror":
        pic.append(box(52, 16, 84, 68, "#fffdf7"), box(144, 16, 84, 68, "#fff1b8"));
        pic.append(svg("line", { x1: 140, y1: 8, x2: 140, y2: 92, stroke: "#c2185b", "stroke-width": 4, "stroke-dasharray": "6 5" }));
        pic.append(box(64, 26, 22, 22, "#ff8c66"), box(98, 52, 22, 22, "#ff8c66"), box(194, 26, 22, 22, "#ff8c66"), box(160, 52, 22, 22, "#ff8c66"));
        break;
      case "code":
        for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) pic.append(box(20 + c * 34, 18 + r * 34, 30, 30, "#e3efff"));
        pic.append(dot(35, 33, 9, "#ffd23f"), txt(103, 73, "★", 18, "#f08a24"));
        pic.append(box(144, 30, 36, 36, "#d6f0e6"), txt(162, 54, "↑", 20), box(188, 30, 36, 36, "#fff1b8"), txt(206, 54, "↱", 20), box(232, 30, 36, 36, "#ffd23f"), txt(250, 54, "▶", 16));
        break;
      case "pitch":
      case "soundbin":
        pic.append(box(24, 18, 92, 64, "#e3efff"), txt(70, 48, "🔊", 24), txt(70, 72, "1. Listen", 13));
        pic.append(txt(140, 56, "→", 24));
        pic.append(box(164, 18, 92, 64, "#d6f0e6"), txt(210, 48, "✓", 24, "#0f6b5c"), txt(210, 72, "2. Pick", 13));
        break;
      case "rhythm":
      case "music":
        pic.append(box(20, 24, 54, 48, "#ffd23f"), txt(47, 54, "🥁", 24), box(86, 24, 54, 48, "#ffd23f"), txt(113, 54, "🥁", 24),
          box(152, 28, 44, 40, "#e2e8f0"), txt(174, 54, "—", 22), box(208, 24, 54, 48, "#ffd23f"), txt(235, 54, "🥁", 24));
        break;
      case "spinner":
        pic.append(dot(72, 50, 36, "#93c5fd"), svg("path", { d: "M72 50L72 14A36 36 0 1 1 36 50Z", fill: "#ffd23f", stroke: "#1b1f3b", "stroke-width": 2.5 }),
          box(134, 24, 128, 52, "#fffdf7"), txt(198, 46, "More area =", 13), txt(198, 66, "More likely!", 14, "#7a2e6d"));
        break;
      case "coins":
        pic.append(dot(48, 50, 19, "#d4d4d8"), txt(48, 55, "5¢", 13), dot(94, 50, 15, "#e2e8f0"), txt(94, 55, "10¢", 11),
          dot(144, 50, 22, "#cbd5e1"), txt(144, 55, "25¢", 13), txt(216, 56, "= 40¢", 20));
        break;
      case "fraction":
        for (let i = 0; i < 4; i++) pic.append(box(30 + i * 40, 24, 40, 50, i === 0 ? "#a81d4a" : "#fff"));
        pic.append(txt(234, 44, "1", 22, "#a81d4a"), svg("line", { x1: 218, y1: 52, x2: 250, y2: 52, stroke: "#1b1f3b", "stroke-width": 3 }), txt(234, 74, "4", 22));
        break;
      case "sort":
        pic.append(box(96, 12, 88, 30, "#fff1b8"), txt(140, 32, "Tap card", 13));
        pic.append(box(24, 54, 102, 36, "#d6f0e6", { "stroke-dasharray": "6 4" }), txt(75, 77, "Basket A", 13),
          box(154, 54, 102, 36, "#e3efff", { "stroke-dasharray": "6 4" }), txt(205, 77, "Basket B", 13));
        break;
      case "order":
        pic.append(box(18, 24, 64, 50, "#fff1b8"), txt(50, 55, "1st", 18), txt(98, 56, "→", 22),
          box(112, 24, 64, 50, "#e3efff"), txt(144, 55, "2nd", 18), txt(192, 56, "→", 22),
          box(206, 24, 58, 50, "#d6f0e6"), txt(235, 55, "3rd", 18));
        break;
      case "mix":
        pic.append(dot(54, 50, 22, "#ef4444"), txt(96, 57, "+", 24), dot(138, 50, 22, "#facc15"), txt(180, 57, "=", 24), dot(224, 50, 24, "#f97316"));
        break;
      case "balloons":
        pic.append(dot(58, 46, 22, "#93c5fd"), txt(58, 52, "3", 18), txt(100, 52, "→", 20),
          dot(140, 46, 22, "#ffd23f"), txt(140, 52, "7", 18), txt(182, 52, "→", 20),
          dot(222, 46, 22, "#86efac"), txt(222, 52, "12", 18));
        break;
      case "chart":
        for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) pic.append(box(40 + c * 42, 16 + r * 34, 38, 30, r === 1 && c === 1 ? "#ffd23f" : "#fff"), txt(59 + c * 42, 37 + r * 34, String(1 + c + r * 10), 15));
        pic.append(txt(214, 42, "↓ +10", 16, "#1b599e"), txt(214, 68, "→ +1", 16, "#0f6b5c"));
        break;
      case "ruler":
        pic.append(box(24, 18, 170, 24, "#ffd23f"), box(24, 50, 232, 30, "#fff6d6"));
        for (let i = 0; i <= 6; i++) pic.append(svg("line", { x1: 30 + i * 36, y1: 50, x2: 30 + i * 36, y2: 64, stroke: "#1b1f3b", "stroke-width": 2.5 }), txt(30 + i * 36, 76, String(i), 11));
        break;
      case "array":
        for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) pic.append(dot(56 + c * 36, 34 + r * 34, 13, "#4fae2a"));
        pic.append(txt(212, 48, "2 rows", 16, "#2e6f29"), txt(212, 70, "of 3 = 6", 16));
        break;
      case "graph":
        for (let i = 0; i < 3; i++) pic.append(box(48, 66 - i * 20, 34, 18, "#146359"));
        for (let i = 0; i < 2; i++) pic.append(box(104, 66 - i * 20, 34, 18, "#f08a24"));
        pic.append(svg("line", { x1: 30, y1: 86, x2: 162, y2: 86, stroke: "#1b1f3b", "stroke-width": 4 }), txt(220, 56, "Start at\nbottom!", 14));
        break;
      default:
        pic.append(box(20, 22, 70, 54, "#fff1b8"), txt(55, 55, "Look", 16), txt(106, 56, "→", 22),
          box(122, 22, 70, 54, "#e3efff"), txt(157, 55, "Tap", 16), txt(208, 56, "→", 22),
          box(224, 22, 40, 54, "#d6f0e6"), txt(244, 56, "✓", 22, "#0f6b5c"));
        break;
    }
    return pic;
  }

  function openHelp() {
    if (busy || finished || idx >= items.length) return;
    // Workstream A3: tapping "?" clears the gentle glow immediately.
    if ($("how")) $("how").classList.remove("glow-help");
    const item = items[idx], atStart = !$("intro").hidden;
    const modal = $("help-modal");
    const customHow = game.howTo && (typeof game.howTo === "function" ? game.howTo(item) : game.howTo);
    const specTip = HELP_SPEC[slug] && HELP_SPEC[slug].tip;
    const desc = customHow || specTip || goalOf(item) || lastPrompt || "Tap to play!";
    const currentQ = !atStart && lastPrompt && lastPrompt !== desc ? lastPrompt : "";
    const canWatch = !!(ctl ? ctl.model : true);
    let untrap = () => {};
    const close = () => { untrap(); modal.hidden = true; (atStart ? $("instructions") : $("how")).focus(); };
    const hearBtn = h("button", { type: "button", class: "secondary", onclick: () => say(`${desc}${currentQ ? " " + currentQ : ""}`) }, "Hear it");
    const watchBtn = canWatch ? h("button", { type: "button", class: "secondary", onclick: () => { untrap(); modal.hidden = true; runDemo(); } }, ...withIcon("eye", "Watch how")) : null;
    const diagram = (game.helpDiagram && game.helpDiagram(item)) || buildHelpDiagram(slug);
    modal.replaceChildren(h("div", { class: "modal-card" },
      h("h2", { id: "help-title" }, `How to play ${game.title || ""}`.trim()),
      diagram,
      h("p", {}, desc),
      currentQ ? h("p", { class: "help-current" }, currentQ) : null,
      h("div", { class: "modal-actions" },
        hearBtn,
        watchBtn,
        h("button", { type: "button", onclick: close }, "Got it"))));
    modal.hidden = false;
    untrap = trapModal(modal, close);
    modal.querySelector("button:last-child").focus();
  }

  async function runDemo() {
    if (busy || finished || idx >= items.length) return;
    const item = items[idx], stage = game.stages[item.stage], atStart = !$("intro").hidden;
    const was = { text: lastPrompt, icon: $("icon").textContent, ctl, board: ctl && ctl.state() };
    busy = true; replaying = true;
    if (atStart) {
      setBackdrop(false);
      $("intro").hidden = true; $("play").hidden = false; $("stage").textContent = stage.name;
      $("area").replaceChildren();
      ctl = game.mount(item, $("area"), api);
      fresh = ctl.state();
    }
    refresh();
    if (ctl && ctl.model) {
      ctl.restore(fresh);
      await ctl.model();
      await wait(250);
    }
    replaying = false;
    if (atStart) {
      $("area").replaceChildren(); ctl = was.ctl;
      $("play").hidden = true; $("intro").hidden = false;
      setBackdrop(true);
    } else ctl.restore(was.board);
    lastPrompt = was.text; $("ptext").textContent = was.text; $("icon").textContent = was.icon;
    busy = false; refresh();
    (atStart ? $("instructions") : $("how")).focus();
  }

  function undo() {
    if (busy || history.length < 2) return;
    history.pop();
    ctl.restore(history[history.length - 1]);
    saveBoard();
    refresh();
  }

  function clearBoard() {
    if (busy || !ctl || !fresh) return;
    if (ctl.clear) ctl.clear();
    else ctl.restore(fresh);
    history = [ctl.state()];
    saveBoard();
    refresh();
  }

  async function checkIt() {
    if (busy || !ctl) return;
    // Workstream A7: pressing Done with nothing placed gives a gentle visible prompt instead of a dead click.
    if (!ctl.ready()) {
      const msg = (typeof game.emptyHint === "function" ? game.emptyHint(items[idx]) : game.emptyHint) || "Place your answer first!";
      feedback(msg);
      say(msg);
      restart($("check"), "pop");
      return;
    }
    // Workstream A3: answering the next item clears any active "?" glow.
    if ($("how")) $("how").classList.remove("glow-help");
    busy = true; waiting = true; refresh();
    seq += 1;
    const fb = await new Promise((resolve) => {
      pending = { seq, resolve };
      send({ type: "attempt", token: token(), seq, verb: "answered", object: { item: idx }, result: { response: ctl.response() } });
    });
    waiting = false;
    if (finished) return;
    tally.total += 1;
    if (fb.correct) tally.correct += 1;
    // Workstream A4 ("One more look"): append missed item ONCE at the end of the round when server returns revisit.
    if (fb.revisit) items.push(fb.revisit);
    // 1.11.0 (owner, 2026-12-07): a game may show what the answer DID (a colour mixed, a thing sinking) before moving on:
    // `ctl.show(correct, fb)`, never longer than a second. It shows the child's own answer, never the right one.
    if (ctl.show && !fb.slowDown) await Promise.race([ctl.show(!!fb.correct, fb), wait(1000)]);

    if (fb.slowDown) {
      feedback("Take your time. Look again.");
      say("Take your time. Look again.");
      if (isAuto() && ctl) {
        if (ctl.clear) ctl.clear();
        else if (fresh !== null) ctl.restore(fresh);
        history = [ctl.state()];
        saveBoard();
      }
      busy = false; refresh();
    } else if (fb.correct) {
      // Workstream H: ABSOLUTE NO WAITS (~0.17s advance across ALL 62 games!).
      // Never await slow ctl.success() animations before advancing.
      sfx.good();
      await wait(160);
      misses = 0; idx += 1;
      return play(null);
    } else if (fb.closed) {
      // Workstream A3 & A5: NO 3rd-miss teaching pop-up, NO modal, NO board lock, NO worked answer shipped.
      // Glow "?" button gently (cleared when child taps "?" or answers next item) and advance cleanly!
      sfx.miss();
      feedback(fb.feedback || "Let's try the next one — tap ? anytime for tips!");
      if ($("how")) $("how").classList.add("glow-help");
      await wait(165);
      misses = 0; idx += 1;
      return play(null);
    } else {
      // Workstream A2 & A6: ZERO miss auto-replay, ZERO 1-4s board locks!
      // Reset board to fresh by default (unless game.keepBoardOnMiss === true or ctl.onMiss handles partial keep).
      misses = fb.scaffold || misses + 1;
      const tip = fb.feedback || "Try again!";
      sfx.miss();
      restart($("area"), "shake");
      if (ctl.onMiss) {
        ctl.onMiss(misses, fb);
      } else if (game.keepBoardOnMiss !== true) {
        if (ctl.clear) ctl.clear();
        else if (fresh !== null) ctl.restore(fresh);
      }
      // Surface miss feedback AFTER board reset so reset never wipes it, and keep #ptext consistent ("Try again. ...")
      // quietly (say(tip) speaks fb.feedback once; prompt() strips "Try again." from #qchip automatically).
      const curPrompt = $("ptext") ? $("ptext").textContent : "";
      if (curPrompt && !/^Try again\b/i.test(curPrompt)) {
        prompt(`Try again. ${curPrompt}`, $("icon") ? $("icon").textContent : "", true);
      }
      feedback(tip);
      say(tip);
      history = [ctl.state()];
      saveBoard();
      busy = false; refresh();
    }
  }

  function finish() {
    if (finished || !start) return;
    finished = true;
    if (pending) { pending = null; }
    for (const id of ["intro", "play", "how"]) $(id) && ($(id).hidden = true);
    if ($("end")) { $("end").hidden = false; $("endline").textContent = game.closure; }
    prompt(game.closure, "");
    send({ type: "completed", token: token(), verb: "completed", result: { correct: tally.correct, total: tally.total } });
  }

  window.LumosKit = { run: (g) => { game = g; }, h, svg, wait, tenFrame, numberPath, numberLine,
    stepper, beadRack, jumpLine, baseTen, tileArt, tileStrip, tone, pluck, drum, clip, voice, icon };
})();
