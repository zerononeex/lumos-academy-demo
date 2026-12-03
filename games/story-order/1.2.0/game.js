// Comic Strip Chronicles 1.1.0 (Reading · Stories, K–3) on kit 1.8.0 and cards 1.1.0:
// Owner playtest fixes: bigger comic-strip panels, auto-submit when all panels are placed (no Done/Check button),
// Clear button + clear all panels on a wrong order, 10 distinct stories (expanded in src/lib/cards/reading.ts),
// and warm comic-book themed buttons.
(() => {
  "use strict";
  const C = window.LumosCards, { svg, h } = window.LumosKit;

  /** Distinct Family A comic-strip panels for stories without a dedicated .webp panel yet. */
  function comicIcon(id) {
    const t = id.toLowerCase();
    const draw = (g) => {
      if (t.includes("batter")) {
        // Mixing bowl + wooden spoon
        C.shape(g, "M18 46h64q-6 30-32 30T18 46z", "#3c9cff");
        C.shape(g, "M60 18L44 52", "none", { stroke: "#9b5d24", "stroke-width": 7 });
        C.circle(g, 42, 46, 8, "#fff1b8"); C.circle(g, 58, 46, 7, "#fff1b8");
      } else if (t.includes("oven") || t.includes("bake")) {
        // Warm oven with cake rising inside
        C.shape(g, "M18 22h64v58H18z", "#d9d9e3");
        C.shape(g, "M26 38h48v32H26z", "#ff9f1c");
        C.shape(g, "M34 54h32v14H34z", "#f5a623");
        C.circle(g, 32, 30, 4, "#1b1f3b"); C.circle(g, 50, 30, 4, "#1b1f3b"); C.circle(g, 68, 30, 4, "#1b1f3b");
      } else if (t.includes("frost") || t.includes("cake")) {
        // Frosted celebration cake with candle
        C.shape(g, "M22 46h56v30H22z", "#f5a623");
        C.shape(g, "M20 46q15-10 30 0t30 0", "none", { stroke: "#ff8fab", "stroke-width": 8 });
        C.shape(g, "M47 26h6v18h-6z", "#3c9cff");
        C.circle(g, 50, 20, 6, "#ffd23f");
      } else if (t.includes("butterfly")) {
        C.circle(g, 34, 42, 16, "#ff6ec7"); C.circle(g, 66, 42, 16, "#ff6ec7");
        C.circle(g, 36, 62, 11, "#ffd23f"); C.circle(g, 64, 62, 11, "#ffd23f");
        C.shape(g, "M50 26v48", "none", { "stroke-width": 7 });
      } else if (t.includes("chrysalis")) {
        C.shape(g, "M16 20h68", "none", { stroke: "#9b5d24", "stroke-width": 6 });
        C.shape(g, "M50 20v12", "none", { "stroke-width": 4 });
        C.shape(g, "M38 32q12-6 24 0q6 22-12 42q-18-20-12-42z", "#72c96b");
      } else if (t.includes("caterpillar") || t.includes("leaf")) {
        C.shape(g, "M14 68q36-18 72 0q-36 16-72 0z", "#4fae2a");
        C.circle(g, 30, 52, 9, "#a3e635"); C.circle(g, 46, 48, 10, "#84cc16"); C.circle(g, 64, 50, 11, "#65a30d");
      } else if (t.includes("muddy") || t.includes("puddle") && t.includes("puppy")) {
        // Muddy puppy paws
        C.circle(g, 50, 56, 20, "#8a5a44");
        C.circle(g, 34, 40, 9, "#6f4518"); C.circle(g, 66, 40, 9, "#6f4518");
        C.circle(g, 43, 52, 3, "#1b1f3b"); C.circle(g, 57, 52, 3, "#1b1f3b");
      } else if (t.includes("tub") || t.includes("bubbles") || t.includes("wash")) {
        // Bubble bath tub
        C.shape(g, "M18 52h64q-4 24-32 24T18 52z", "#3c9cff");
        C.circle(g, 34, 38, 11, "#fff"); C.circle(g, 54, 32, 13, "#fff"); C.circle(g, 70, 42, 9, "#fff");
      } else if (t.includes("towel") || t.includes("dry") || t.includes("clean") || t.includes("puppy")) {
        // Happy dry puppy with towel & sparkles
        C.circle(g, 50, 52, 20, "#f4a261");
        C.shape(g, "M28 62h44v18H28z", "#38d6f0");
        C.circle(g, 43, 48, 3, "#1b1f3b"); C.circle(g, 57, 48, 3, "#1b1f3b");
        C.circle(g, 22, 26, 5, "#ffd23f"); C.circle(g, 78, 24, 5, "#ffd23f");
      } else if (t.includes("rainbow")) {
        C.shape(g, "M16 70a34 34 0 0 1 68 0", "none", { stroke: "#e5383b", "stroke-width": 7 });
        C.shape(g, "M24 70a26 26 0 0 1 52 0", "none", { stroke: "#ffd23f", "stroke-width": 7 });
        C.shape(g, "M32 70a18 18 0 0 1 36 0", "none", { stroke: "#3c9cff", "stroke-width": 7 });
      } else if (t.includes("boots")) {
        C.shape(g, "M26 28h18v34h12v14H26z", "#ffd23f");
        C.shape(g, "M56 34h18v28h12v14H56z", "#f59e0b");
      } else if (t.includes("umbrella") || t.includes("puddle")) {
        C.shape(g, "M20 46a30 24 0 0 1 60 0z", "#3c9cff");
        C.shape(g, "M50 46v24q0 8-8 8", "none", { "stroke-width": 5 });
        C.shape(g, "M20 80q30-8 60 0", "none", { stroke: "#38bdf8", "stroke-width": 6 });
      } else if (t.includes("packs") || t.includes("bag")) {
        // Packing kite in a backpack/box on the ground
        C.shape(g, "M22 44h56v34H22z", "#c68642");
        C.shape(g, "M50 18l16 18-16 18-16-18z", "#e5383b");
      } else if (t.includes("climbs") || t.includes("high") || t.includes("flies")) {
        // Kite soaring high in clouds
        C.circle(g, 24, 30, 10, "#e3efff"); C.circle(g, 36, 30, 12, "#e3efff");
        C.shape(g, "M66 14l16 18-16 18-16-18z", "#e5383b");
        C.shape(g, "M66 50q-12 18-36 30", "none", { "stroke-width": 4 });
      } else if (t.includes("reels") || t.includes("kite") || t.includes("wind")) {
        // Spool reeling the kite string back in
        C.circle(g, 36, 60, 18, "#f5a623"); C.circle(g, 36, 60, 7, "#fff");
        C.shape(g, "M50 48L74 26", "none", { "stroke-width": 4 });
        C.shape(g, "M74 14l12 12-12 12-12-12z", "#e5383b");
      } else if (t.includes("builds") || t.includes("wrench") || t.includes("plan")) {
        // Building rocket on launchpad
        C.shape(g, "M36 30h28v40H36z", "#94a3b8");
        C.shape(g, "M36 30l14-14 14 14z", "#e5383b");
        C.shape(g, "M20 74h60", "none", { stroke: "#1b1f3b", "stroke-width": 6 });
      } else if (t.includes("blasts") || t.includes("launch") || t.includes("fire")) {
        // Rocket blasting off with flame
        C.shape(g, "M50 12q14 16 12 40H38q-2-24 12-40z", "#3c9cff");
        C.circle(g, 50, 34, 7, "#ffd23f");
        C.shape(g, "M42 54l8 28 8-28z", "#f97316");
      } else {
        // Rocket landing on the moon / stars
        C.circle(g, 50, 72, 26, "#e2e8f0");
        C.shape(g, "M50 18q12 14 10 34H40q-2-20 10-34z", "#3c9cff");
        C.circle(g, 20, 22, 5, "#ffd23f"); C.circle(g, 80, 26, 4, "#ffd23f");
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
    theme: { btn: "#ff8c66", btnDeep: "#b3431e", btnText: "#1b1f3b", secBg: "#fff8ec", secText: "#1b1f3b", secBorder: "#1b1f3b" },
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
