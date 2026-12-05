// Alphabet Keyboard 1.3.0 (Reading · Letters and sounds, K–3) on kit 1.9.0 and cards 1.3.0:
// Sound Turn 1: wires warm recorded Canadian-English spoken voice clips for all 26 letters (including 'zed' for z)
// and every target picture word, with lazy loading and caption-synced playback (zero double-voicing).
(() => {
  "use strict";
  const C = window.LumosCards, { svg, h } = window.LumosKit;
  const key = (x) => ({
    name: x,
    word: " ",
    sound: () => C.voiceLetter(x),
    draw: (g) => C.text(g, 50, 50, x, 78, "#1b1f3b"),
  });
  C.run({
    title: "Keyboard Chasm",
    goal: "Letters, their names and their sounds.",
    closure: "All done! You found lots of letters today.",
    stages: { "alphabet.start": "First letter", "alphabet.case": "Big and small letters", "alphabet.last": "Last letter", "alphabet.middle": "Middle vowel" },
    praise: (item) => (item.stage === "alphabet.case" ? "Yes! Those two letters match." : "Yes! You heard that sound."),
    look: key,
    autoHear: false,
    hear: (item) => {
      if (item.data && item.data.big) C.voiceLetter(item.data.big, item.q);
      else if (item.data && item.data.word) C.voiceWord(item.data.word, item.q);
    },
    scene(item) {
      if (!item.data.big) {
        const card = C.wordCard(item.data.word, {}, true);
        card.style.cursor = "pointer";
        card.addEventListener("click", () => C.voiceWord(item.data.word));
        return { el: h("div", { class: "scene" }, card) };
      }
      const s = svg("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", class: "show" });
      s.append(svg("rect", { x: 3, y: 3, width: 94, height: 94, rx: 16, fill: "#fff", stroke: "#ffb703", "stroke-width": 6 }));
      C.text(s, 50, 52, item.data.big, 78);
      s.style.cursor = "pointer";
      s.addEventListener("click", () => C.voiceLetter(item.data.big));
      return { el: h("div", { class: "scene" }, s) };
    },
  });
})();
