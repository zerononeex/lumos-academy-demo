// Comic Strip Chronicles 1.3.0 (Reading · Stories, K–3) on kit 1.8.1 and cards 1.2.0:
// Art Turn 2: wires bespoke Family A illustrated comic-strip WebP panels for all 6 newer stories (24 panels),
// completing full 40/40 illustrated panel coverage across all 10 stories and removing the temporary SVG fallback.
(() => {
  "use strict";
  const C = window.LumosCards, { svg, h } = window.LumosKit;

  /** Landed Family A WebP comic panels for Stories 5–10 (Stories 1–4 resolve via C.pic). */
  const STORY_ART = {
    "Pip mixes the batter": "mix-batter",
    "the cake goes in the oven": "cake-oven",
    "the cake cools down": "cake-cools",
    "Pip frosts the cake": "frost-cake",
    "a caterpillar eats a leaf": "caterpillar-leaf",
    "it spins a chrysalis": "spins-chrysalis",
    "the chrysalis opens": "chrysalis-opens",
    "a butterfly flies away": "butterfly-flies",
    "Pip finds a muddy puppy": "muddy-puppy",
    "Pip fills the warm tub": "fill-tub",
    "Pip scrubs with bubbles": "scrub-bubbles",
    "the clean puppy shakes dry": "puppy-shakes",
    "Pip puts on rain boots": "rain-boots",
    "Pip opens the umbrella": "open-umbrella",
    "Pip jumps in a puddle": "jump-puddle",
    "a bright rainbow appears": "bright-rainbow",
    "Pip packs a red kite": "pack-kite",
    "the wind starts to blow": "wind-blows",
    "the kite climbs high": "kite-high",
    "Pip reels the kite back in": "reel-kite",
    "Pip draws a rocket": "draw-rocket",
    "Pip tapes the paper wings": "tape-wings",
    "Pip counts down three two one": "countdown-rocket",
    "the paper rocket zooms": "rocket-zooms",
  };

  const panelArt = (id) => C.pic(id) || (STORY_ART[id] ? `../../art/story-order/${STORY_ART[id]}.webp` : null);

  C.run({
    title: "Comic Strip Chronicles",
    goal: "Put the comic strip in order.",
    howTo: "Tap the story pictures from what happens first to what happens last!",
    closure: "All done! You built lots of comic strips today.",
    bigCards: true,
    autoSubmit: true,
    clearOnWrong: true,
    hasClear: true,
    theme: { btn: "#ff8c66", btnDeep: "#b3431e", btnText: "#1b1f3b", secBg: "#fff8ec", secText: "#1b1f3b", secBorder: "#1b1f3b" },
    stages: { "story.order": "First, next, last", "story.middle": "The missing middle" },
    praise: () => "Great story!",
    words: true,
    look: (id) => ({ name: id, art: panelArt(id) }),
    scene(item) {
      if (!item.data.before) return null;
      const s = svg("svg", { viewBox: "0 0 330 110", "aria-hidden": "true" });
      [[item.data.before, 0], [null, 115], [item.data.after, 230]].forEach(([id, x]) => {
        const g = svg("g", { transform: `translate(${x} 5)` });
        g.append(svg("rect", { width: 100, height: 100, rx: 14, fill: id ? "#fff" : "rgba(255,255,255,.75)", stroke: "#1b1f3b", "stroke-width": 4, "stroke-dasharray": id ? "" : "8 6" }));
        if (id) {
          const p = panelArt(id);
          if (p) g.append(svg("image", { href: p, x: 6, y: 6, width: 88, height: 88, preserveAspectRatio: "xMidYMid meet" }));
        } else C.text(g, 50, 52, "?", 54, "#8a8fa8");
        s.append(g);
      });
      return { el: h("div", { class: "scene" }, s) };
    },
  });
})();
