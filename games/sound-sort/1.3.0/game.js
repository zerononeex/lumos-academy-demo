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
    look: (id) => ({ ...C.word(id), sound: () => C.voiceWord(id) }),
    bin: (x) => ({
      name: `starts with ${x}`,
      sound: (line) => C.voiceBin(`starts-${x}`, line),
      draw: (g) => C.text(g, 50, 50, x, 78),
    }),
  });
})();
