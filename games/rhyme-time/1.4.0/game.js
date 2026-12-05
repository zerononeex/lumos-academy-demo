// Rhyme Time 1.3.0 (Reading · Rhymes and words, K–3) on kit 1.9.0 and cards 1.3.0:
// Sound Turn 1: wires warm recorded spoken voice clips for every rhyming word card and target word,
// lazy-loaded and caption-synced with zero double-voicing.
(() => {
  "use strict";
  const C = window.LumosCards, { h } = window.LumosKit;
  C.run({
    title: "Wizard's Rhyme Hat",
    goal: "Find the words that rhyme.",
    closure: "All done! You found lots of rhymes today.",
    stages: { "rhymetime.rhyme": "Which one rhymes?", "rhymetime.family": "The whole family", "rhymetime.odd": "Which does not rhyme?" },
    praise: () => "Yes! Listen: they sound the same at the end.",
    look: (id) => ({ ...C.word(id), sound: () => C.voiceWord(id) }),
    autoHear: false,
    hear: (item) => item.data && item.data.word && C.voiceWord(item.data.word, item.q),
    scene(item) {
      if (!item.data || !item.data.word) return null;
      const card = C.wordCard(item.data.word);
      card.style.cursor = "pointer";
      card.addEventListener("click", () => C.voiceWord(item.data.word));
      return { el: h("div", { class: "scene" }, card) };
    },
  });
})();
