// Symmetry Painting 1.0.0 (Arts & Colours · Pattern and symmetry, K–3) on game kit 1.6.0 and picture cards 1.0.0: here
// is half a painting beside a fold line; which finished painting is its TRUE mirror? The other choices are a plain copy
// and (Grades 1–3) the half turned upside down. The server makes every half so that its mirror, its turn and its copy
// look different. The paintings are drawn as grids of squares in the house colours.
(() => {
  "use strict";
  const C = window.LumosCards, { svg, h } = window.LumosKit;
  const PAINT = ["#ff6b8b", "#3c9cff", "#ffd23f"];
  /** A grid picture (rows "101/011/...") in a box; `fold`: the dashed middle line; `half`: only the left half. */
  function paint(g, key, box, half) {
    const rows = key.split("/"), w = rows[0].length, cols = half ? w * 2 : w, cell = Math.min(box.w / cols, box.h / rows.length);
    const x0 = box.x + (box.w - cell * cols) / 2, y0 = box.y + (box.h - cell * rows.length) / 2;
    rows.forEach((row, y) => [...row].forEach((v, x) => g.append(svg("rect", { x: x0 + x * cell, y: y0 + y * cell, width: cell, height: cell,
      fill: v === "1" ? PAINT[y % 3] : "#fff", stroke: "#1b1f3b", "stroke-width": 1.5 }))));
    g.append(svg("path", { d: `M${x0 + cell * (half ? w : w / 2)} ${y0 - 4}v${cell * rows.length + 8}`, stroke: "#7a2e9e", "stroke-width": 3, "stroke-dasharray": "5 4" }));
  }
  C.run({
    title: "Mirror Masterpiece",
    goal: "Find the true mirror picture.",
    closure: "All done! You found lots of mirror pictures today.",
    stages: { "symmetry.mirror": "Find the mirror" },
    praise: () => "Yes! Fold it on the line and every square meets its partner.",
    words: false,
    bigCards: true,
    look: (id, _item, i) => ({ name: `picture ${"ABC"[i]}`, draw: (g) => paint(g, id, { x: 4, y: 10, w: 92, h: 80 }, false) }),
    scene(item) {
      const leftRows = item.data.half.split("/"), hRows = leftRows.length, halfW = leftRows[0].length, cols = halfW * 2;
      let right = Array.from({ length: hRows }, () => Array(halfW).fill("0"));
      const s = svg("svg", { viewBox: "0 0 240 124", style: "width:min(88cqw,340px);height:auto;cursor:pointer" });
      const cell = Math.min(208 / cols, 102 / hRows);
      const x0 = (240 - cell * cols) / 2, y0 = (124 - cell * hRows) / 2;
      const currentKey = () => leftRows.map((row, y) => row + right[y].join("")).join("/");
      const drawEasel = () => {
        s.replaceChildren();
        s.append(svg("rect", { x: 2, y: 2, width: 236, height: 120, rx: 16, fill: "#fff8ec", stroke: "#1b1f3b", "stroke-width": 4 }));
        leftRows.forEach((row, y) => {
          [...row].forEach((v, x) => s.append(svg("rect", { x: x0 + x * cell, y: y0 + y * cell, width: cell, height: cell,
            fill: v === "1" ? PAINT[y % 3] : "#fff", stroke: "#1b1f3b", "stroke-width": 1.6 })));
          right[y].forEach((v, x) => {
            const r = svg("rect", { x: x0 + (halfW + x) * cell, y: y0 + y * cell, width: cell, height: cell,
              fill: v === "1" ? PAINT[y % 3] : "#f4f0e8", stroke: "#1b1f3b", "stroke-width": 1.6, "data-rx": x, "data-ry": y });
            s.append(r);
          });
        });
        s.append(svg("path", { d: `M${x0 + cell * halfW} ${y0 - 5}v${cell * hRows + 10}`, stroke: "#7a2e9e", "stroke-width": 3.5, "stroke-dasharray": "6 4" }));
      };
      s.addEventListener("click", (e) => {
        const r = e.target.closest("[data-rx]");
        if (!r) return;
        const x = Number(r.dataset.rx), y = Number(r.dataset.ry);
        right[y][x] = right[y][x] === "1" ? "0" : "1";
        drawEasel();
        const key = currentKey();
        const idx = item.cards.indexOf(key);
        if (idx >= 0) {
          const card = document.querySelector(`.cards [data-i="${idx}"]`);
          if (card && !card.classList.contains("on")) card.click();
        }
      });
      drawEasel();
      return {
        el: h("div", { class: "scene", style: "flex-direction:column;gap:.2rem" }, s,
          h("span", { style: "font-size:.88rem;font-weight:700;color:#1b1f3b;background:rgba(255,248,236,.92);padding:.12rem .65rem;border-radius:999px;border:2px solid #1b1f3b" }, "Tap squares on the right to paint the mirror, or pick below")),
        update(res) {
          if (res && res.pick >= 0 && item.cards[res.pick]) {
            const rows = item.cards[res.pick].split("/");
            right = rows.map((row) => [...row.slice(halfW)]);
            drawEasel();
          }
        },
        reset() { right = Array.from({ length: hRows }, () => Array(halfW).fill("0")); drawEasel(); },
      };
    },
  });
})();
