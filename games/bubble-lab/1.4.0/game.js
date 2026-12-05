// Bubble Lab 1.0.0 (Chemistry · Mixing, K–3) on game kit 1.6.0 and picture cards 1.0.0: blow through a star, square,
// heart or triangle wand and say what shape the bubble is (always round). Grades 2–3 order wands by the size of their
// bubbles. Each card shows its shape or its wand. Drawn in the house style; no landed art exists for this game yet.
(() => {
  "use strict";
  const C = window.LumosCards;
  const SHAPE = {
    star: "M50 14l9 20 22 2-17 15 5 21-19-11-19 11 5-21-17-15 22-2z",
    square: "M24 24h52v52H24z",
    heart: "M50 80Q16 56 20 36q4-16 20-14 8 2 10 12 2-10 10-12 16-2 20 14 4 20-30 44z",
    triangle: "M50 18l32 58H18z",
    diamond: "M50 14l28 36-28 36-28-36z",
    moon: "M62 18a32 32 0 1 0 0 64a24 24 0 1 1 0-64z",
    round: "M50 20a30 30 0 1 0 .1 0z",
    hexagon: "M50 16l28 16v36L50 84 22 68V32z",
    flower: "M50 18a12 12 0 0 1 18 14a12 12 0 0 1 4 22a12 12 0 0 1-14 18a12 12 0 0 1-16 0a12 12 0 0 1-14-18a12 12 0 0 1 4-22a12 12 0 0 1 18-14z",
    crown: "M18 72L22 30l18 18 10-24 10 24 18-18 4 42z",
    leaf: "M22 76Q24 22 78 22Q76 76 22 76z",
    cloud: "M28 70h44a16 16 0 0 0 2-32a20 20 0 0 0-38-4a16 16 0 0 0-8 36z",
    arrow: "M50 16l28 28H62v38H38V44H22z",
    clover: "M50 48a14 14 0 1 1 14-14a14 14 0 1 1 0 28a14 14 0 1 1-28 0a14 14 0 1 1 14-14z",
    plus: "M40 18h20v22h22v20H60v22H40V60H18V40h22z",
  };
  const BUBBLE = "#9cc8ff";
  const look = (id) => {
    const m = /^a (\w+) bubble$/.exec(id);
    if (m) return { name: id, draw: (g) => C.shape(g, SHAPE[m[1]], BUBBLE) };
    const w = /^(small|middle|big) (\w+) wand$/.exec(id);
    if (w) { const s = { small: 0.45, middle: 0.7, big: 0.95 }[w[1]];
      return { name: id, draw: (g) => { C.shape(g, `M50 ${50 + 30 * s}V96`, "none", { "stroke-width": 6 });
        C.shape(g, SHAPE[w[2]], "none", { "stroke-width": 7 / s, transform: `translate(50 50) scale(${s}) translate(-50 -50)` }); } }; }
    return C.word(id);
  };
  C.run({
    title: "The Fizz Factory",
    goal: "Blow a bubble. What shape is it?",
    closure: "All done! You blew lots of bubbles today.",
    stages: { "bubbles.shape": "What shape?", "bubbles.size": "Big and small" },
    praise: () => "Yes! Every bubble pulls itself round.",
    look,
  });
})();
