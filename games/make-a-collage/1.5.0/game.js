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
  // Model layouts [x, y, size] inside a 190x180 craft panel (all 8 models cleanly framed with zero clipping)
  const LAYOUT = {
    0: [[52, 8, 86], [52, 74, 86], [76, 114, 38]],       // house: roof, walls, door
    1: [[60, 10, 74], [34, 86, 122], [116, 10, 38]],     // boat: sail, hull, flag
    2: [[46, 8, 98], [56, 88, 78]],                      // tree: leaves, trunk
    3: [[64, 6, 62], [62, 52, 66], [46, 112, 98]],       // rocket: nose, body, fins
    4: [[66, 12, 58], [46, 56, 98]],                     // lantern: cap, globe
    5: [[58, 4, 74], [52, 68, 86], [76, 112, 38]],       // castle: spire, tower, gate
    6: [[50, 12, 90], [60, 88, 72]],                     // signpost: sign, post
    7: [[40, 16, 110], [74, 96, 42]],                    // tent: canopy, door
  };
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
      const spots = LAYOUT[item.data.model] || LAYOUT[0];
      const targetPieces = item.want.map((idx) => item.cards[idx]);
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
          C.circle(g, 16, 16, 14, "#ffd23f");
          C.text(g, 16, 17, `${k + 1}`, 18, "#1b1f3b");
          lg.append(g);
        });
        s.append(lg);
        // Draw numbered build mat on right panel
        const rg = svg("g", { transform: "translate(224 26) scale(.86)" });
        spots.forEach(([x, y, z], k) => {
          const g = svg("g", { transform: `translate(${x} ${y}) scale(${z / 100})` });
          if (taps[k] === undefined) {
            C.shape(g, "M4 4h92v92H4z", "rgba(255,255,255,.55)", { "stroke-dasharray": "8 6", stroke: "#8a5a2b" });
            C.text(g, 50, 52, `${k + 1}`, 44, "#8a5a2b");
          } else draw(item.cards[taps[k]])(g);
          rg.append(g);
        });
        s.append(rg);
      };
      show([]);
      return { el: h("div", { class: "scene" }, s), update: (res) => show(res.taps || []) };
    },
  });
})();
