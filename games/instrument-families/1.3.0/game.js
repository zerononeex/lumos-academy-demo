// Instrument Families 1.3.0 (Music · Listening, K–3) on kit 1.9.0 and cards 1.3.0:
// Sound Turn 1: replaces the 4 generic WebAudio family synths with 11 individual studio-sampled real acoustic
// instrument recordings (guitar, violin, harp, piano, keyboard, drum, tambourine, xylophone, flute, trumpet, recorder).
(() => {
  "use strict";
  const C = window.LumosCards, K = window.LumosKit;
  const INST = new Set(["guitar", "violin", "harp", "piano", "keyboard", "drum", "tambourine", "xylophone", "flute", "trumpet", "recorder"]);
  const FALLBACK = {
    guitar: () => K.pluck(330, 420, 0.14), violin: () => K.pluck(330, 420, 0.14), harp: () => K.pluck(330, 420, 0.14),
    piano: () => K.pluck(392, 380, 0.14), keyboard: () => K.pluck(392, 380, 0.14),
    drum: () => K.drum(0, 180), tambourine: () => K.drum(0, 220), xylophone: () => K.pluck(523, 300, 0.14),
    flute: () => K.tone(523, 520, 0.10, "sine"), trumpet: () => K.tone(440, 520, 0.10, "sine"), recorder: () => K.tone(587, 520, 0.10, "sine"),
  };
  const playInst = (id) => K.clip(`../../audio/instruments/${id}.mp3`, 0.88, 0, FALLBACK[id]);
  const DRAW = {
    strings: (g) => C.shape(g, "M20 20v60M40 20v60M60 20v60M80 20v60", "none", { "stroke-width": 4 }),
    keys: (g) => { C.shape(g, "M10 30h80v40H10z", "#fff"); [26, 50, 74].forEach((x) => C.shape(g, `M${x} 30h8v22h-8z`, "#1b1f3b")); },
    drums: (g) => { C.shape(g, "M20 40v30q30 16 60 0V40", "#e5383b"); C.shape(g, "M20 40q30-14 60 0q-30 14-60 0z", "#fff1d6"); },
    winds: (g) => C.shape(g, "M10 36h50q14 0 14-12t-12-10M10 56h66q14 0 14 12t-12 10", "none", { "stroke-width": 7 }),
  };
  C.run({
    title: "The Orchestra Bazaar",
    goal: "Sort instruments by how they make sound.",
    closure: "All done! The whole band is in its families.",
    stages: { "instruments.sort": "Sort the instruments", "instruments.how": "How is it played?" },
    praise: () => "Yes! That is how it makes its sound.",
    look: (id) => (INST.has(id) ? { name: id, sound: () => playInst(id) } : DRAW[id] ? { name: id, draw: DRAW[id] } : C.word(id)),
    bin: (id) => ({ name: id, draw: DRAW[id] }),
  });
})();
