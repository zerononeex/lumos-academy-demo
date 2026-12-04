// Mixing Lab 1.0.0 (Chemistry · Mixing, K–3) on game kit 1.6.0 and picture cards 1.0.0: predict what a safe kitchen mix
// does (fizz, change colour, spread, lump, or stay in layers), then press Mix to see. Grade 2 adds "more and more?" (more
// of one thing is not a bigger change for ever); Grade 3 mixes three things in order. Answers are written on the cards;
// the mix shows as a fizzing cup. Drawn in the house style; no landed art exists for this game yet.
(() => {
  "use strict";
  const C = window.LumosCards, { h, svg } = window.LumosKit;
  const ART_MAP = {
    "it fizzes": "fizz",
    "it fizzes and bubbles over": "fizz-overflow",
    "it fizzes forever": "fizz-forever",
    "it fizzes twice as much, forever": "fizz-forever",
    "it fizzes, then stops when the baking soda is used up": "fizz-stop",
    "it makes lots of foamy bubbles": "foam",
    "it makes lumps": "lumps",
    "it stays purple": "purple",
    "it turns blue-green": "blue-green",
    "it turns pink": "pink",
    "it turns pink, then fizzes and turns blue-green": "pink-bluegreen",
    "the colour is darker, but it still just spreads": "darker",
    "the colour spreads": "spread",
    "they mix for a moment, then go back to layers": "layers",
    "they stay apart in layers": "layers",
    "they stay mixed for good": "mixed",
  };
  const cup = () => {
    const s = svg("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", class: "show" });
    s.append(svg("image", { href: "../../art/mixing-lab/purple.webp", x: 0, y: 0, width: 100, height: 100 }));
    return s;
  };
  C.run({
    title: "Potion Master's Brew",
    goal: "Predict, then mix and see.",
    closure: "All done! You tested lots of mixes today.",
    stages: { "mixlab.predict": "What will happen?", "mixlab.more": "More and more?", "mixlab.three": "Three things" },
    praise: () => "Yes! You predicted it, and the mix showed you.",
    look: (id) => (ART_MAP[id] ? { name: id, art: `../../art/mixing-lab/${ART_MAP[id]}.webp` } : C.word(id)),
    scene: () => ({ el: h("div", { class: "scene" }, cup()) }),
  });
})();
