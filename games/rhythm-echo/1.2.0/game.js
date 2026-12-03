// Drumbeat Island 1.1.0 (Music · Rhythm, K–3) on kit 1.8.0 and cards 1.1.0:
// Owner playtest fixes: warm synthesized bongo drum sound (no electrical tone), illustrated bongo drum + rest visuals
// instead of plain red circles, auto-submit when the pattern is complete (no Done button), Clear + Undo, shake & reset
// on a wrong pattern (no points), and tropical themed buttons.
(() => {
  "use strict";
  const C = window.LumosCards, K = window.LumosKit, { svg, h } = K;
  const hit = (after = 0) => K.drum(after, 195);

  /** Illustrated Family A bongo drum (navy outline, warm wood body, cream drumhead, gold rim). */
  function drawDrum(g, cx = 50, cy = 50, scale = 1) {
    const wrap = svg("g", { transform: `translate(${cx} ${cy}) scale(${scale}) translate(-50 -50)` });
    wrap.append(
      svg("path", { d: "M24 38 L30 78 Q50 86 70 78 L76 38 Z", fill: "#d97706", stroke: "#1b1f3b", "stroke-width": 4, "stroke-linejoin": "round" }),
      svg("path", { d: "M26 52 L30 62 L40 52 L50 62 L60 52 L70 62 L74 52", fill: "none", stroke: "#ffd23f", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }),
      svg("ellipse", { cx: 50, cy: 38, rx: 28, ry: 12, fill: "#fff8ec", stroke: "#1b1f3b", "stroke-width": 4 }),
      svg("ellipse", { cx: 44, cy: 35, rx: 10, ry: 4, fill: "#ffe4b5" }),
    );
    g.append(wrap);
  }
  /** Illustrated rest / quiet-hands symbol. */
  function drawRest(g, cx = 50, cy = 50, scale = 1) {
    const wrap = svg("g", { transform: `translate(${cx} ${cy}) scale(${scale}) translate(-50 -50)` });
    wrap.append(
      svg("circle", { cx: 50, cy: 50, r: 24, fill: "#e3efff", stroke: "#1b1f3b", "stroke-width": 4, "stroke-dasharray": "6 5" }),
      svg("path", { d: "M36 50h28", stroke: "#1b1f3b", "stroke-width": 7, "stroke-linecap": "round" }),
    );
    g.append(wrap);
  }

  C.run({
    title: "Drumbeat Island",
    goal: "Tap the drumbeat back.",
    howTo: "Listen to the island drums, then tap the drum and quiet-beat cards in the same order!",
    closure: "All done! You echoed lots of island rhythms today.",
    autoSubmit: true,
    clearOnWrong: true,
    hasClear: true,
    theme: { btn: "#f59e0b", btnDeep: "#b45309", btnText: "#1b1f3b", secBg: "#fff8ec", secText: "#1b1f3b", secBorder: "#1b1f3b" },
    stages: { "echo.echo": "Echo the rhythm" },
    praise: () => "Great rhythm!",
    look: (id) => ({
      name: id === "clap" ? "drum" : "rest",
      word: id === "clap" ? "drum" : "rest",
      sound: id === "clap" ? () => hit() : () => {},
      draw: id === "clap" ? (g) => drawDrum(g, 50, 44, 0.92) : (g) => drawRest(g, 50, 44, 0.92),
    }),
    hear: (item) => item.data.beats.forEach((b, k) => { if (b === "clap") hit(k * 440); }),
    scene(item) {
      const n = item.data.beats.length, s = svg("svg", { viewBox: `0 0 ${n * 68 + 28} 82`, "aria-hidden": "true" });
      s.append(svg("rect", { x: 3, y: 3, width: n * 68 + 22, height: 76, rx: 18, fill: "rgba(255,248,236,.92)", stroke: "#1b1f3b", "stroke-width": 4 }));
      item.data.beats.forEach((b, k) => {
        if (b === "clap") drawDrum(s, 48 + k * 68, 41, 0.62);
        else drawRest(s, 48 + k * 68, 41, 0.62);
      });
      return { el: h("div", { class: "scene" }, s) };
    },
  });
})();
