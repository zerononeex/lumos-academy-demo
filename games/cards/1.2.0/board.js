// Lumos coding board 1.0.0 (with picture cards 1.0.0, loaded after cards.js): the board the coding games' programs run
// on, and their blocks. The server decides every answer (src/lib/cards/coding.ts runs the same rules); this only shows
// the star walking the child's program. Landed art: the staged-coding tiles and star sprites (public/games/art/
// staged-coding, SC-T1/T2, SC-A-sparkle, SC-B-classic): flat from above for K–1, isometric for Grades 2–3.
(() => {
  "use strict";
  const C = window.LumosCards, { svg, h, wait } = window.LumosKit;
  const ART = "../../art/staged-coding/";
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  /** The blocks a program really runs (P1 opened up; "repeat n times" makes the next block n times over). */
  function expand(prog, p1 = []) {
    const out = []; let times = 1;
    for (const b of prog) {
      const m = /^repeat (\d) times$/.exec(b);
      if (m) { times *= Number(m[1]); continue; }
      for (let k = 0; k < times; k++) out.push(...(b === "P1" ? p1 : [b]));
      times = 1;
    }
    return out;
  }
  /** Each step's place and facing (a bump into a rock or the edge stays put), and when a tile is lit. */
  function walk(d, prog) {
    let at = d.start, face = d.face; const steps = [];
    for (const s of expand(prog, d.p1)) {
      if (s === "turn left") face = (face + 3) % 4; else if (s === "turn right") face = (face + 1) % 4;
      else if (s === "forward") { const x = (at % d.w) + DX[face], y = Math.floor(at / d.w) + DY[face], n = y * d.w + x;
        if (x >= 0 && y >= 0 && x < d.w && y < d.h && !d.rocks.includes(n)) at = n; }
      steps.push({ at, face, light: s === "light" && d.targets.includes(at) });
    }
    return steps;
  }

  // 1.1.0: Always top-down 2D (no diagonal isometric), themed boards (neon / grass / lava), clean colour-change
  // lighting (never lava rocks), star centered on its exact tile with a clear facing arrow, and reset to start after
  // every wrong run so the child never loses track of where the star begins.
  const THEMES = {
    neon:  { bg: "#1e1660", tile: "#2c2478", border: "#5b52b8", target: "#3e3499", lit: "#00e5ff", rock: "#120d3d", goal: "#ffd23f", startRing: "#ff6ec7" },
    grass: { bg: "#2e6f40", tile: "#72c96b", border: "#1b1f3b", target: "#4a9c54", lit: "#ffd23f", rock: "#6c757d", goal: "#ffd23f", startRing: "#ffffff" },
    lava:  { bg: "#3b1520", tile: "#5c2434", border: "#1b1f3b", target: "#873342", lit: "#ffbe0b", rock: "#2a1219", goal: "#00e5ff", startRing: "#ffd23f" },
  };
  const THEME_NAMES = ["neon", "grass", "lava"];

  C.board = (item) => {
    const d = item.data, T = 96, pad = 10;
    const themeKey = THEME_NAMES[(d.w + d.h + d.start) % THEME_NAMES.length];
    const th = THEMES[themeKey];
    const W = d.w * T + pad * 2, H = d.h * T + pad * 2;
    const s = svg("svg", { "aria-hidden": "true", class: "board", viewBox: `0 0 ${W} ${H}` });
    const at = (c) => [pad + (c % d.w) * T, pad + Math.floor(c / d.w) * T];
    const lit = new Set(), tileRects = new Map();

    // Facing arrow + friendly Pip-style star centered cleanly on its exact square
    const star = svg("g", { class: "coder-star" });
    const starBody = svg("path", { d: "M48 16l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z",
      fill: "#ffd23f", stroke: "#1b1f3b", "stroke-width": 4, "stroke-linejoin": "round" });
    const eyeL = svg("circle", { cx: 41, cy: 46, r: 3.5, fill: "#1b1f3b" });
    const eyeR = svg("circle", { cx: 55, cy: 46, r: 3.5, fill: "#1b1f3b" });
    const smile = svg("path", { d: "M43 54q5 4 10 0", fill: "none", stroke: "#1b1f3b", "stroke-width": 2.8, "stroke-linecap": "round" });
    const arrow = svg("path", { d: "M48 0l15 20H33z", fill: "#ff3b9a", stroke: "#ffffff", "stroke-width": 3.5, "stroke-linejoin": "round" });
    const arrowWrap = svg("g", { class: "facing-arrow" });
    arrowWrap.append(arrow);
    star.append(starBody, eyeL, eyeR, smile, arrowWrap);

    const place = (c, face) => {
      const [x, y] = at(c);
      star.setAttribute("transform", `translate(${x} ${y})`);
      arrowWrap.setAttribute("transform", `rotate(${face * 90} 48 48)`);
    };

    const reset = () => {
      s.replaceChildren();
      lit.clear();
      tileRects.clear();
      s.append(svg("rect", { x: 0, y: 0, width: W, height: H, rx: 18, fill: th.bg, stroke: "#1b1f3b", "stroke-width": 4 }));
      for (let c = 0; c < d.w * d.h; c++) {
        const [x, y] = at(c);
        const isRock = d.rocks.includes(c), isGoal = c === d.goal, isTarget = d.targets.includes(c);
        const fill = isRock ? th.rock : isTarget ? th.target : th.tile;
        const r = svg("rect", { x: x + 4, y: y + 4, width: T - 8, height: T - 8, rx: 14, fill, stroke: th.border, "stroke-width": 3.5 });
        tileRects.set(c, r);
        s.append(r);
        if (c === d.start) {
          s.append(svg("circle", { cx: x + T / 2, cy: y + T / 2, r: 32, fill: "none", stroke: th.startRing, "stroke-width": 3.5, "stroke-dasharray": "7 5" }));
        }
        if (isTarget) {
          // Subtle bulb/diamond icon showing this tile should be lit
          s.append(svg("circle", { cx: x + T / 2, cy: y + T / 2, r: 12, fill: "rgba(255,255,255,.28)", stroke: "#fff", "stroke-width": 2.5 }));
        }
        if (isGoal) {
          s.append(svg("path", { d: `M${x + 48} ${y + 22}l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z`,
            fill: th.goal, stroke: "#1b1f3b", "stroke-width": 3.5, "stroke-linejoin": "round" }));
        }
        if (isRock) {
          s.append(svg("path", { d: `M${x + 24} ${y + 68}l10-32 18-8 16 14 6 26z`, fill: "#4a4e69", stroke: "#1b1f3b", "stroke-width": 3.5, "stroke-linejoin": "round" }));
        }
      }
      s.append(star);
      place(d.start, d.face);
    };

    const run = async (prog, resetAfter = false) => {
      reset();
      for (const st of walk(d, prog)) {
        place(st.at, st.face);
        if (st.light && !lit.has(st.at)) {
          lit.add(st.at);
          const r = tileRects.get(st.at);
          if (r) r.setAttribute("fill", th.lit);
        }
        await wait(160);
      }
      await wait(120);
      if (resetAfter) reset();
    };
    reset();
    const p1Badge = d.p1 && d.p1.length
      ? h("div", { class: "card", style: "font-size:1rem;padding:.3rem .8rem;margin-left:.6rem;" }, `P1 = ${d.p1.join(" → ")}`)
      : null;
    return { el: h("div", { class: "scene", style: "gap:.6rem;flex-wrap:wrap;" }, s, p1Badge), run, reset };
  };

  const ARROW = { forward: "M50 14l26 30H60v40H40V44H24z", "turn left": "M70 86V46q0-14-14-14H40v14L14 26 40 6v14h16q26 0 26 26v40z",
    "turn right": "M30 86V46q0-14 14-14h16v14l26-20L60 6v14H44Q18 20 18 46v40z" };
  C.block = (id) => {
    const b = id.replace(/^step \d+: /, "");
    const draw = ARROW[b] ? (g) => C.shape(g, ARROW[b], "#3c9cff")
      : b === "light" ? (g) => { C.circle(g, 50, 42, 24, "#ffd23f"); C.shape(g, "M40 66h20v14H40z", "#c9ccd6"); }
      : b === "P1" ? (g) => { C.shape(g, "M14 22h72v56H14z", "#b37bff"); C.text(g, 50, 52, "P1", 34, "#fff"); }
      : /^repeat/.test(b) ? (g) => { C.shape(g, "M50 16a34 34 0 1 1-30 18", "none", { "stroke-width": 8, stroke: "#3fae49" }); C.shape(g, "M10 26l12 16 14-14z", "#3fae49"); C.text(g, 50, 56, `×${b.split(" ")[1]}`, 28); }
      : null;
    return draw ? { name: id, word: b === id ? b : id.split(":")[0], draw } : C.word(id);
  };
  C.programScene = (item, progOf) => {
    const b = C.board(item);
    return {
      el: b.el,
      reset: b.reset,
      success: (res) => b.run(progOf(res), false),
      help: (_l, _f, res) => b.run(progOf(res), true), // always reset star back to start after a wrong run
      model: (res) => b.run(progOf(res), true),
    };
  };
})();
