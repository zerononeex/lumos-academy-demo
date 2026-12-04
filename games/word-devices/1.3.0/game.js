// Word Devices 1.3.0 (Reading · Rhymes and words, K–3) on kit 1.9.0 and cards 1.3.0:
// Sound Turn 1: wires warm recorded spoken voice clips for every K–2 picture word, every Grade 3 opposite word,
// the Word Bird's target word card, and both rhyme-sorting baskets, lazy-loaded and caption-synced.
(() => {
  "use strict";
  const C = window.LumosCards, K = window.LumosKit, { svg, h } = K;
  C.run({
    title: "The Lexicon Machine",
    goal: "Find words that rhyme, or start with the same sound.",
    closure: "All done! You listened to lots of words today.",
    stages: { "worddev.rhyme": "Find the rhyme", "worddev.start": "Same first sound", "worddev.rhyme_sort": "Rhymes or not?", "worddev.opposite": "Opposites" },
    praise: (item) => (item.stage === "worddev.opposite" ? "Yes! That is the opposite." : item.stage === "worddev.start" ? "Yes! They start the same." : "Yes! Those rhyme."),
    look: (id) => ({ ...C.word(id), sound: () => C.voiceWord(id) }),
    bin: (id) => ({
      name: id,
      sound: (line) => C.voiceBin(id === "rhymes" ? "rhymes" : "does-not-rhyme", line),
    }),
    autoHear: false,
    hear: (item) => item.data && item.data.word && C.voiceWord(item.data.word, item.q),
    scene(item) {
      // the word bird flaps (frames 1–4 of the sheet) and carries the word card on a string
      const s = svg("svg", { viewBox: "0 0 300 120", "aria-hidden": "true", class: "bird" });
      const frames = svg("svg", { x: 40, y: 0, width: 110, height: 110, viewBox: "0 0 256 256" });
      const sheet = svg("image", { href: "../../art/word-bird.webp", width: 768, height: 512 });
      frames.append(sheet);
      const card = C.wordCard(item.data.word, { x: 170, y: 10, width: 100, height: 100 });
      card.style.cursor = "pointer";
      card.addEventListener("click", () => C.voiceWord(item.data.word));
      s.append(svg("path", { d: "M130 80L170 50", stroke: "#1b1f3b", "stroke-width": 3 }));
      s.append(frames, card);
      let f = 0;
      const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      const flap = still ? null : setInterval(() => {
        if (!s.isConnected && f > 0) return clearInterval(flap);
        f = (f + 1) % 4; sheet.setAttribute("x", -256 * (f % 3)); sheet.setAttribute("y", -256 * Math.floor(f / 3));
      }, 100);
      return { el: h("div", { class: "scene" }, s) };
    },
  });
})();
