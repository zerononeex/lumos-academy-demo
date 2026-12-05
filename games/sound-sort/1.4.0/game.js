// Sound Sort 1.3.0 (Reading · Letters and sounds, K–3) on kit 1.9.0 and cards 1.3.0:
// Sound Turn 1: wires warm recorded spoken voice clips for every pictured word card and every first-sound sorting basket,
// lazy-loaded and caption-synced with zero double-voicing.
(() => {
  "use strict";
  const C = window.LumosCards;
  C.run({
    title: "Audio Vault",
    goal: "Sort pictures by their first sound.",
    closure: "All done! You sorted lots of sounds today.",
    stages: { "soundsort.sort": "Sort by first sound" },
    praise: () => "Yes! Every picture is in its first-sound basket.",
    listenBtns: true,
    look: (id) => ({ ...C.word(id), sound: () => C.voiceWord(id) }),
    bin: (x) => ({
      name: `starts with ${x}`,
      sound: (line) => C.voiceBin(`starts-${x}`, line),
      draw: (g) => {
        C.text(g, 38, 54, x, 64);
        C.shape(g, "M66 36a14 14 0 0 1 0 28M75 26a24 24 0 0 1 0 48", "none", { stroke: "#0b7285", "stroke-width": 5, "stroke-linecap": "round" });
      },
    }),
  });
})();
