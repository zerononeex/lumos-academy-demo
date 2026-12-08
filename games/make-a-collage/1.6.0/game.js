// Dreamhouse Workshop 1.6.0 on kit 1.11.0 (owner notes, 2026-12-07): pieces that touch in the picture touch on screen
// (each piece is placed by the edges of its art, not its square), and the numbers sit on the model only; your side
// shows each piece's outline in its place.
// Make a Collage 1.5.0 (Workstreams E, G, H): large unclipped finished Target picture shown side-by-side beside the
// numbered Build mat on a warm craft-table mat (no stark white box); all 8 models supported + Grade 2-3 "turn" stage.
(() => {
  "use strict";
  const C = window.LumosCards, { svg, h } = window.LumosKit;
  const draw = (id) => (g) => {
    const [shape, turn] = id.split(", "), t = turn === "upside down" ? "rotate(180 50 50)" : turn === "lying down" ? "rotate(90 50 50)" : turn === "pointing left" ? "scale(-1 1) translate(-100 0)" : "";
    const file = shape.replace(/ /g, "-");
    g.append(svg("image", { href: `../../art/make-a-collage/${file}.webp`, x: 0, y: 0, width: 100, height: 100, transform: t }));
  };
  // Model layouts [x, y, size, rule] inside a 190x180 craft panel. rule "on" = this piece's top meets the bottom of
  // the piece before it, "in" = its bottom sits on the bottom of the piece before it; both centre it under that piece.
  const LAYOUT = {
    0: [[52, 8, 86], [52, 74, 86, "on"], [76, 114, 38, "in"]],     // house: roof, walls, door
    1: [[60, 10, 74], [34, 86, 122, "on"], [116, 10, 38]],         // boat: sail, hull, flag
    2: [[46, 8, 98], [56, 88, 78, "on"]],                          // tree: leaves, trunk
    3: [[64, 6, 62], [62, 52, 66, "on"], [46, 112, 98, "on"]],     // rocket: nose, body, fins
    4: [[66, 12, 58], [46, 56, 98, "on"]],                         // lantern: cap, globe
    5: [[58, 4, 74], [52, 68, 86, "on"], [76, 112, 38, "in"]],     // castle: spire, tower, gate
    6: [[50, 12, 90], [60, 88, 72, "on"]],                         // signpost: sign, post
    7: [[40, 16, 110], [74, 96, 42, "in"]],                        // tent: canopy, door
  };
  // Where each piece's art really is inside its 100 x 100 square [left, top, right, bottom] (measured from the files).
  const ART = {
    "big circle": [9, 9, 91, 92], "big rectangle": [20, 14, 80, 89], "big square": [14, 14, 86, 87], "big triangle": [9, 12, 91, 83],
    "narrow trapezoid": [26, 32, 75, 71], "short rectangle": [35, 38, 65, 73], "short triangle": [27, 41, 73, 74],
    "small circle": [30, 30, 71, 71], "small rectangle": [35, 27, 65, 82], "small square": [31, 31, 69, 70],
    "small triangle": [27, 31, 73, 74], "tall rectangle": [35, 7, 65, 94], "tall triangle": [27, 9, 73, 93], "wide trapezoid": [7, 32, 93, 71],
  };
  /** A piece's art edges once turned the way its name says (the same turns as `draw`). */
  const edges = (id) => {
    const [shape, turn] = id.split(", "), [l, t, r, b] = ART[shape] || [0, 0, 100, 100];
    return turn === "upside down" ? [100 - r, 100 - b, 100 - l, 100 - t] : turn === "lying down" ? [100 - b, l, 100 - t, r]
      : turn === "pointing left" ? [100 - r, t, 100 - l, b] : [l, t, r, b];
  };
  /** The layout's spots moved so touching pieces touch: [x, y, size, edges on the panel]. */
  const place = (spots, pieces) => spots.reduce((out, [x, y, z, rule], k) => {
    const [l, t, r, b] = edges(pieces[k] || ""), at = (px, py) => [px, py, z, [px + (l * z) / 100, py + (t * z) / 100, px + (r * z) / 100, py + (b * z) / 100]];
    const prev = out[k - 1] && out[k - 1][3];
    if (!rule || !prev) return [...out, at(x, y)];
    const cx = (prev[0] + prev[2]) / 2 - ((l + r) / 2) * (z / 100);
    return [...out, at(cx, rule === "on" ? prev[3] - (t * z) / 100 : prev[3] - (b * z) / 100)];
  }, []);
  C.run({
    title: "Dreamhouse Workshop",
    goal: "Rebuild the picture with paper pieces.",
    closure: "All done! You made lots of pictures today.",
    checkLabel: "Glue it",
    stages: { "collage.build": "Rebuild the picture", "collage.turn": "Which way does it face?" },
    praise: () => "Yes! Every piece fits its place.",
    look: (id) => ({ name: id, draw: draw(id) }),
    scene(item) {
      // Workstream E & H: side-by-side large unclipped Model picture (left) + numbered Build mat (right) on warm craft mat
      const s = svg("svg", { viewBox: "0 0 420 194", "aria-hidden": "true" });
      const targetPieces = item.want.map((idx) => item.cards[idx]);
      const spots = place(LAYOUT[item.data.model] || LAYOUT[0], targetPieces);
      const show = (taps) => {
        s.replaceChildren(
          // Left: Target model on warm parchment mat
          svg("rect", { x: 4, y: 4, width: 196, height: 186, rx: 18, fill: "#f7ecd7", stroke: "#8a5a2b", "stroke-width": 4 }),
          svg("rect", { x: 52, y: 10, width: 100, height: 22, rx: 11, fill: "#8a5a2b" }),
          // Right: Build mat on warm craft board
          svg("rect", { x: 220, y: 4, width: 196, height: 186, rx: 18, fill: "#fff7e6", stroke: "#1b1f3b", "stroke-width": 4 }),
          svg("rect", { x: 268, y: 10, width: 100, height: 22, rx: 11, fill: "#1b1f3b" }),
        );
        C.text(s, 102, 22, "MODEL", 13, "#fffdf7");
        C.text(s, 318, 22, "YOURS", 13, "#fffdf7");
        // Draw complete unclipped Model on left panel
        const lg = svg("g", { transform: "translate(8 26) scale(.86)" });
        spots.forEach(([x, y, z], k) => {
          const g = svg("g", { transform: `translate(${x} ${y}) scale(${z / 100})` });
          if (targetPieces[k]) draw(targetPieces[k])(g);
          // Small numbered badge on each model piece so kids match part 1 -> 2 -> 3 cleanly
          const [l, t] = edges(targetPieces[k] || "");
          C.circle(g, l, t, 14 * 100 / z, "#ffd23f");
          C.text(g, l, t + 1, `${k + 1}`, 18 * 100 / z, "#1b1f3b");
          lg.append(g);
        });
        s.append(lg);
        // Right panel: each piece's outline in its place (no numbers: those are on the model), filled as it is glued
        const rg = svg("g", { transform: "translate(224 26) scale(.86)" });
        spots.forEach(([x, y, z], k) => {
          const g = svg("g", { transform: `translate(${x} ${y}) scale(${z / 100})` }), [l, t, r, b] = edges(targetPieces[k] || "");
          if (taps[k] === undefined) C.shape(g, `M${l} ${t}H${r}V${b}H${l}z`, "rgba(255,255,255,.55)", { "stroke-dasharray": "8 6", stroke: "#8a5a2b" });
          else draw(item.cards[taps[k]])(g);
          rg.append(g);
        });
        s.append(rg);
      };
      show([]);
      return { el: h("div", { class: "scene" }, s), update: (res) => show(res.taps || []) };
    },
  });
})();
