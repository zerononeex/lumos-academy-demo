// High and Low 1.3.0 (Music · Listening, K–3) on kit 1.9.0 and cards 1.3.0:
// Sound Turn 1: replaces synthesized pitch notes with real studio-sampled acoustic vibraphone recordings (262–523 Hz),
// preserving loud-low / soft-high playback volume so loudness never gives pitch away.
(() => {
  "use strict";
  const C = window.LumosCards, K = window.LumosKit;
  const PITCH = [262, 294, 330, 349, 392, 440, 494, 523];
  C.run({
    title: "Echo Canyon",
    goal: "Listen for the higher note.",
    closure: "All done! Your ears found lots of high notes today.",
    stages: { "pitch.higher": "Which is higher?", "pitch.order": "Low to high" },
    praise: () => "Yes! You heard which note is higher.",
    words: false,
    listenBtns: true,
    look: (id) => {
      const [hz, vol] = id.split(" "), k = PITCH.indexOf(Number(hz)), loud = vol === "loud";
      return {
        name: `a ${vol} note, ${k} step${k === 1 ? "" : "s"} up`,
        sound: () => K.clip(`../../audio/pitch/${hz}.mp3`, loud ? 0.92 : 0.34, 0, () => K.pluck(Number(hz), 520, loud ? 0.15 : 0.05)),
        draw: (g) => {
          C.shape(g, "M10 90h80", "none", { "stroke-dasharray": "4 6" });
          C.circle(g, 50, 84 - k * 10, loud ? 14 : 9, loud ? "#e5383b" : "#ffd23f");
          C.shape(g, `M${loud ? 64 : 59} ${84 - k * 10}V${48 - k * 10}`, "none");
        },
      };
    },
  });
})();
