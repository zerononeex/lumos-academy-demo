// Mirror Masterpiece 1.5.0 on kit 1.11.0 and picture cards 1.5.0 (owner notes, 2026-12-07): the child paints the
// mirror instead of choosing a picture. Half a painting sits beside a fold line; pick a paint, tap the squares on the
// other side, then Check. Each row has its own colour. A card (buttons view) is one square in one colour,
// "<row><col><colour>"; the server checks the set of painted squares.
(() => {
  "use strict";
  const C = window.LumosCards, { svg, h } = window.LumosKit;
  const PAINT = ["#ff6b8b", "#3c9cff", "#ffd23f"], NAME = ["pink", "blue", "yellow"];
  const cell = (id) => ({ y: Number(id[0]), x: Number(id[1]), c: Number(id[2]) });
  C.run({
    title: "Mirror Masterpiece",
    goal: "Paint the mirror side.",
    closure: "All done! You painted lots of mirror pictures today.",
    stages: { "symmetry.mirror": "Paint the mirror" },
    praise: () => "Yes! Fold it on the line and every square meets its partner.",
    words: false,
    look: (id) => { const { y, x, c } = cell(id); return { name: `row ${y + 1}, square ${x + 1}, ${NAME[c]}`, draw: (g) => C.shape(g, "M10 10h80v80H10z", PAINT[c]) }; },
    scene(item) {
      const leftRows = item.data.half.split("/"), hRows = leftRows.length, halfW = leftRows[0].length, cols = halfW * 2;
      let colour = 0, painted = []; // card ids painted on the right
      // Squares about a seventh of the easel's width each, so they stay 44 px+ on a phone (CONSTRAINTS.md).
      const size = 208 / cols, H = size * hRows + 22;
      const s = svg("svg", { viewBox: `0 0 240 ${H}`, class: "easel", style: "width:min(96cqw,440px);height:auto" });
      const x0 = (240 - size * cols) / 2, y0 = (H - size * hRows) / 2;
      /** Tap a square's card (an SVG: no .click()), so the picture cards keep the answer and both views write the same. */
      const tapCard = (id) => document.querySelector(`.cardboard .cards [data-i="${item.cards.indexOf(id)}"]`)?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      const palette = h("div", { class: "paints", role: "group", "aria-label": "Paints" });
      const drawPalette = () => palette.replaceChildren(...PAINT.map((p, c) => h("button", { type: "button", class: "paint", "data-colour": c,
        "aria-pressed": String(colour === c), "aria-label": `${NAME[c]} paint`, style: `--paint:${p}`, onclick: () => { colour = c; drawPalette(); } })));
      const drawEasel = () => {
        s.replaceChildren(svg("rect", { x: 2, y: 2, width: 236, height: H - 4, rx: 16, fill: "#fff8ec", stroke: "#1b1f3b", "stroke-width": 4 }));
        leftRows.forEach((row, y) => [...row].forEach((v, x) => s.append(svg("rect", { x: x0 + x * size, y: y0 + y * size, width: size, height: size,
          fill: v === "1" ? PAINT[y % 3] : "#fff", stroke: "#1b1f3b", "stroke-width": 1.6 }))));
        for (let y = 0; y < hRows; y++) for (let x = 0; x < halfW; x++) {
          const on = painted.map(cell).find((p) => p.y === y && p.x === x);
          s.append(svg("rect", { x: x0 + (halfW + x) * size, y: y0 + y * size, width: size, height: size, "data-cell": `${y}-${x}`,
            fill: on ? PAINT[on.c] : "#f4f0e8", stroke: "#1b1f3b", "stroke-width": 1.6, style: "cursor:pointer" }));
        }
        s.append(svg("path", { d: `M${x0 + size * halfW} ${y0 - 5}v${size * hRows + 10}`, stroke: "#7a2e9e", "stroke-width": 3.5, "stroke-dasharray": "6 4" }));
      };
      // A tap paints the square in the chosen colour, or wipes it when it already has that colour.
      s.addEventListener("click", (e) => {
        const r = e.target.closest("[data-cell]");
        if (!r) return;
        const [y, x] = r.dataset.cell.split("-").map(Number), id = `${y}${x}${colour}`;
        for (const old of painted.filter((p) => { const q = cell(p); return q.y === y && q.x === x && p !== id; })) tapCard(old);
        tapCard(id);
      });
      drawPalette(); drawEasel();
      return {
        el: h("div", { class: "scene", style: "flex-direction:column;gap:.35rem" }, s, palette),
        update(res) { painted = (res.pieces || []).map((i) => item.cards[i]); drawEasel(); },
        reset() { painted = []; drawEasel(); },
      };
    },
  });
})();
