// Coder's Quest 1.1.0 (Coding · Computational thinking, K–3) on kit 1.8.0 and cards 1.1.0:
// Owner playtest fixes: clean top-down 2D boards (neon, grass, lava — no diagonal isometric), star centered on its exact
// tile with a clear facing arrow, lit tiles change colour cleanly (never lava rocks), star resets to its start tile after
// every wrong run, Clear + Undo + Run controls, and neon-themed start buttons.
(() => {
  "use strict";
  const C = window.LumosCards;
  C.run({
    title: "Coder's Quest",
    goal: "Plan the star's path, then run it.",
    howTo: "Tap move and turn blocks to build a path for the star, then tap Run! Use Clear to start your path over.",
    closure: "All done! Your star followed every plan today.",
    checkLabel: "Run",
    hasClear: true,
    theme: { btn: "#00e5ff", btnDeep: "#0097a7", btnText: "#1b1f3b", secBg: "#fff8ec", secText: "#1b1f3b", secBorder: "#1b1f3b" },
    stages: { "stagecode.path": "Reach the star", "stagecode.light": "Light the tiles", "stagecode.proc": "Use P1" },
    praise: () => "Your program works!",
    look: C.block,
    scene: (item) => C.programScene(item, (res) => (res.taps || []).map((i) => item.cards[i])),
  });
})();
