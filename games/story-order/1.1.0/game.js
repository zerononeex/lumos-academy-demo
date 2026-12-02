// Comic Strip Chronicles 1.1.0 (Reading · Stories, K–3) on kit 1.8.0 and cards 1.1.0:
// Owner playtest fixes: bigger comic-strip panels, auto-submit when all panels are placed (no Done/Check button),
// Clear button + clear all panels on a wrong order, 10 distinct stories (expanded in src/lib/cards/reading.ts),
// and warm comic-book themed buttons.
(() => {
  "use strict";
  const C = window.LumosCards, { svg, h } = window.LumosKit;

  /** Simple Family A comic-strip icon for stories without a dedicated .webp panel yet. */
  function comicIcon(id) {
    const t = id.toLowerCase();
    const draw = (g) => {
      if (t.includes("batter") || t.includes("oven") || t.includes("cake") || t.includes("frost")) {
        C.shape(g, "M22 52h56v24H22z", "#f5a623");
        C.shape(g, "M20 52q15-10 30 0t30 0", "none", { stroke: "#fff", "stroke-width": 7 });
        if (t.includes("frost")) C.circle(g, 50, 34, 8, "#e5383b");
      } else if (t.includes("caterpillar") || t.includes("chrysalis") || t.includes("butterfly")) {
        if (t.includes("butterfly")) {
          C.circle(g, 35, 44, 15, "#ff6ec7"); C.circle(g, 65, 44, 15, "#ff6ec7");
          C.shape(g, "M50 28v44", "none", { "stroke-width": 7 });
        } else if (t.includes("chrysalis")) {
          C.shape(g, "M50 20v12", "none", { "stroke-width": 4 });
          C.shape(g, "M38 32q12-6 24 0q6 22-12 40q-18-18-12-40z", "#72c96b");
        } else {
          C.circle(g, 28, 56, 10, "#72c96b"); C.circle(g, 46, 52, 11, "#72c96b"); C.circle(g, 66, 54, 12, "#4fae2a");
        }
      } else if (t.includes("puppy") || t.includes("tub") || t.includes("bubbles")) {
        C.shape(g, "M20 52h60q-4 24-30 24t-30-24z", "#3c9cff");
        C.circle(g, 38, 38, 10, "#fff"); C.circle(g, 56, 32, 12, "#fff"); C.circle(g, 68, 42, 8, "#fff");
      } else if (t.includes("boots") || t.includes("umbrella") || t.includes("puddle") || t.includes("rainbow")) {
        if (t.includes("rainbow")) {
          C.shape(g, "M18 68a32 32 0 0 1 64 0", "none", { stroke: "#e5383b", "stroke-width": 7 });
          C.shape(g, "M26 68a24 24 0 0 1 48 0", "none", { stroke: "#ffd23f", "stroke-width": 7 });
          C.shape(g, "M34 68a16 16 0 0 1 32 0", "none", { stroke: "#3c9cff", "stroke-width": 7 });
        } else {
          C.shape(g, "M22 48a28 24 0 0 1 56 0z", "#3c9cff");
          C.shape(g, "M50 48v26q0 8-8 8", "none", { "stroke-width": 5 });
        }
      } else if (t.includes("kite") || t.includes("wind")) {
        C.shape(g, "M50 16l22 26-22 26-22-26z", "#e5383b");
        C.shape(g, "M50 68q8 10-4 18", "none", { "stroke-width": 4 });
      } else {
        // Rocket story
        C.shape(g, "M50 14q16 18 14 48H36q-2-30 14-48z", "#3c9cff");
        C.circle(g, 50, 42, 8, "#ffd23f");
        C.shape(g, "M36 56l-12 14h12z M64 56l12 14H64z", "#e5383b");
      }
    };
    return { name: id, word: id, draw };
  }

  C.run({
    title: "Comic Strip Chronicles",
    goal: "Put the comic strip in order.",
    howTo: "Tap the story pictures from what happens first to what happens last!",
    closure: "All done! You built lots of comic strips today.",
    bigCards: true,
    autoSubmit: true,
    clearOnWrong: true,
    hasClear: true,
    theme: { btn: "#ff6b35", btnDeep: "#c2410c", btnText: "#ffffff", secBg: "#fff8ec", secText: "#1b1f3b", secBorder: "#1b1f3b" },
    stages: { "story.order": "First, next, last", "story.middle": "The missing middle" },
    praise: () => "Great story!",
    words: true,
    look: (id) => (C.pic(id) ? { name: id, word: "" } : comicIcon(id)),
    scene(item) {
      if (!item.data.before) return null;
      const s = svg("svg", { viewBox: "0 0 330 110", "aria-hidden": "true" });
      [[item.data.before, 0], [null, 115], [item.data.after, 230]].forEach(([id, x]) => {
        const g = svg("g", { transform: `translate(${x} 5)` });
        g.append(svg("rect", { width: 100, height: 100, rx: 14, fill: id ? "#fff" : "rgba(255,255,255,.75)", stroke: "#1b1f3b", "stroke-width": 4, "stroke-dasharray": id ? "" : "8 6" }));
        if (id) {
          const p = C.pic(id);
          if (p) g.append(svg("image", { href: p, x: 6, y: 6, width: 88, height: 88 }));
          else comicIcon(id).draw(g);
        } else C.text(g, 50, 52, "?", 54, "#8a8fa8");
        s.append(g);
      });
      return { el: h("div", { class: "scene" }, s) };
    },
  });
})();
