// Do-Re-Mi 1.3.0 (Music · Notes, K–3) on kit 1.9.0 and cards 1.3.0:
// Sound Turn 1: replaces synthesized notes with real studio-sampled acoustic marimba recordings (do..ti)
// with lazy-loaded playback and warm WebAudio fallback.
(() => {
  "use strict";
  const C = window.LumosCards, K = window.LumosKit, { svg } = K;
  const SOLFA = ["do", "re", "mi", "fa", "sol", "la", "ti"], HZ = [262, 294, 330, 349, 392, 440, 494];
  const where = (p) => (p % 2 ? `space ${(p + 1) / 2}` : `line ${p / 2 + 1}`);
  const play = (ps, vol = 0.88) => ps.forEach((p, k) => {
    const name = SOLFA[p];
    K.clip(`../../audio/marimba/${name}.mp3`, vol, k * 420, () => K.pluck(HZ[p], 400, 0.14));
  });
  /** A staff with notes at places `ps` (0 = the bottom line); `big`: drawn large (and loud). */
  function staff(g, ps, big) {
    for (let k = 0; k < 4; k++) g.append(svg("line", { x1: 4, x2: 96, y1: 84 - k * 16, y2: 84 - k * 16, stroke: "#1b1f3b", "stroke-width": 2.5 }));
    ps.forEach((p, k) => {
      const x = ps.length === 1 ? 50 : 22 + k * 28, y = 84 - p * 8, s = big ? 40 : ps.length === 1 ? 30 : 26;
      g.append(svg("image", { href: `../../art/do-re-mi/0${p + 1}.webp`, x: x - s * 0.42, y: y - s * 0.72, width: s, height: s }));
    });
  }
  const notes = (id) => id.split(" ").filter((w) => SOLFA.includes(w)).map((w) => SOLFA.indexOf(w));
  C.run({
    title: "Symphony Woods",
    goal: "Find the notes on the staff.",
    closure: "All done! You read lots of notes today.",
    stages: { "doremi.tap": "Tap the note Pip sings", "doremi.higher": "Which note is higher?", "doremi.order": "Low to high", "doremi.tune": "Match the tune" },
    praise: () => "Yes! You found it on the staff.",
    words: false,
    bigCards: true,
    listenBtns: true,
    look: (id) => {
      const ps = notes(id), big = id.endsWith(" loud"), soft = id.endsWith(" soft");
      return {
        name: ps.length > 1 ? `notes on ${ps.map(where).join(", ")}` : `a ${big ? "big loud" : soft ? "small soft" : ""} note on ${where(ps[0])}`.replace("a  note", "a note"),
        draw: (g) => staff(g, ps, big),
        sound: () => play(ps, big ? 0.94 : soft ? 0.40 : 0.85),
      };
    },
    hear: (item) => item.data && item.data.sing && play(notes(item.data.sing)),
  });
})();
