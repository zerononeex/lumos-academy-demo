// Lumos picture words 1.0.0 (with picture cards 1.0.0, loaded after cards.js): how a word on a card looks. The
// landed pictures first (the game's own card art, then public/games/art/words-things, words-actions and words-more:
// B5-T5, B5-T6, GA-020, in sheet order), then the pictures those sheets lack, drawn in the house style. A word with no
// picture is written big (Grade 3 word cards).
(() => {
  "use strict";
  const C = window.LumosCards, { svg } = window.LumosKit;
  const THINGS = ["dog", "cat", "ball", "hat", "cup", "bed", "tree", "car", "book", "shoe", "fish", "cake"];
  const ACTIONS = ["run", "jump", "read", "eat", "sleep", "swim", "sing", "paint", "climb", "dance", "wave", "sit"];
  const MORE = ["sun", "star", "moon", "wall", "snake", "dish", "bee", "ring", "hook", "bat", "mat", "bun", "jar", "frog",
    "bus", "pin", "door", "bag", "log"];
  const nn = (k) => String(k + 1).padStart(2, "0");
  const BROWN = "#a0612b";
  const DRAWN = {
    red: (g) => C.shape(g, "M50 10c18 0 22 18 34 22s8 30-10 34-14 22-30 20-20-18-30-26S8 28 22 20s14-10 28-10z", "#e5383b"),
    two: (g) => C.text(g, 50, 52, "2", 76, "#7a2e9e"),
    // living things
    squirrel: (g) => { C.shape(g, "M60 84q30-10 24-40t-24-24q14 20-6 36z", "#c9853e"); C.circle(g, 42, 52, 18, "#d9a066"); C.circle(g, 36, 48, 3, "#1b1f3b"); C.shape(g, "M40 34l4-10 6 10", "#d9a066"); },
    bear: (g) => { C.circle(g, 50, 54, 28, BROWN); C.circle(g, 30, 30, 9, BROWN); C.circle(g, 70, 30, 9, BROWN); C.circle(g, 42, 50, 3, "#1b1f3b"); C.circle(g, 58, 50, 3, "#1b1f3b"); C.circle(g, 50, 62, 5, "#1b1f3b"); },
    // materials and mixing (Chemistry)
    nail: (g) => { C.shape(g, "M30 18h40v8H30z", "#9a9aa6"); C.shape(g, "M46 26h8v52l-4 10-4-10z", "#9a9aa6"); },
    wood: (g) => { C.shape(g, "M14 40h66v30H14z", BROWN); C.shape(g, "M80 40a10 15 0 0 1 0 30a10 15 0 0 1 0-30z", "#e6b07a"); },
    metal: (g) => { C.shape(g, "M16 40h68l-8 30H24z", "#c9ccd6"); C.shape(g, "M26 48h20", "none", { stroke: "#fff", "stroke-width": 5 }); },
    glass: (g) => { C.shape(g, "M26 14h48l-6 72H32z", "#dff1ff"); C.shape(g, "M34 24l-2 40", "none", { stroke: "#fff", "stroke-width": 5 }); },
    fabric: (g) => { C.shape(g, "M14 30q18-12 36 0t36 0v44q-18 12-36 0t-36 0z", "#b37bff"); C.shape(g, "M14 52q18-12 36 0t36 0", "none"); },
    paper: (g) => { C.shape(g, "M24 12h40l14 14v62H24z", "#fff"); C.shape(g, "M34 40h32M34 52h32M34 64h22", "none", { "stroke-width": 3 }); },
    dissolves: (g) => { C.shape(g, "M26 20h48l-6 66H32z", "#fff"); C.shape(g, "M29 44h42l-3 42H32z", "#ffb3c6"); C.shape(g, "M60 10L44 70", "none", { "stroke-width": 5 }); },
    "does not dissolve": (g) => { C.shape(g, "M26 20h48l-6 66H32z", "#fff"); C.shape(g, "M29 44h42l-3 42H32z", "#9cc8ff"); C.shape(g, "M33 86q17-14 34 0z", "#f4c48b"); },
    // Weather gear & pre-reader objects (Workstreams C, D, F)
    sunglasses: (g) => { C.shape(g, "M16 42h28v18q-14 8-28 0zM56 42h28v18q-14 8-28 0z", "#1b1f3b"); C.shape(g, "M44 48h12M16 46l-6-4M84 46l6-4", "none", { "stroke-width": 5 }); },
    sunscreen: (g) => { C.shape(g, "M34 22h32v60H34z", "#ffd23f"); C.shape(g, "M40 12h20v10H40z", "#fff"); C.circle(g, 50, 52, 10, "#f97316"); },
    "rain boots": (g) => { C.shape(g, "M22 24h20v44h10v14H22zM58 24h20v44h10v14H58z", "#ffd23f"); },
    raincoat: (g) => { C.shape(g, "M32 22h36l16 32-12 8-6-12v34H34V50l-6 12-12-8z", "#ffd23f"); C.circle(g, 50, 18, 10, "#f59e0b"); },
    "snow boots": (g) => { C.shape(g, "M22 28h20v40h10v14H22zM58 28h20v40h10v14H58z", "#3b82f6"); C.shape(g, "M20 26h24v8H20zM56 26h24v8H56z", "#fff"); },
    "warm snow hat": (g) => { C.shape(g, "M22 66a28 32 0 0 1 56 0z", "#ef4444"); C.shape(g, "M18 64h64v14H18z", "#fff"); C.circle(g, 50, 22, 9, "#fff"); },
    kite: (g) => { C.shape(g, "M50 10l26 32-26 34-26-34z", "#ff6b6b"); C.shape(g, "M50 10v66M24 42h52M50 76q10 10 20 14", "none", { "stroke-width": 4 }); },
    pinwheel: (g) => { C.shape(g, "M50 48v42", "none", { "stroke-width": 5 }); C.shape(g, "M50 48L24 26 50 16z", "#ef4444"); C.shape(g, "M50 48L76 26 84 50z", "#3b82f6"); C.shape(g, "M50 48L74 74 50 80z", "#ffd23f"); C.shape(g, "M50 48L24 72 16 48z", "#22c55e"); C.circle(g, 50, 48, 6, "#fff"); },
    windbreaker: (g) => { C.shape(g, "M30 22h40l16 32-12 8-6-12v34H32V50l-6 12-12-8z", "#38bdf8"); C.shape(g, "M50 22v62", "none", { "stroke-width": 3 }); },
    "light jacket": (g) => { C.shape(g, "M30 22h40l16 32-12 8-6-12v34H32V50l-6 12-12-8z", "#22c55e"); C.shape(g, "M50 22v62", "none", { "stroke-width": 3 }); },
    // Extra reading & living things pictures (Workstreams C & F)
    rabbit: (g) => { C.shape(g, "M34 12q6 22 4 32M66 12q-6 22-4 32", "#f3e8ff", { "stroke-width": 10 }); C.circle(g, 50, 58, 24, "#fffdf7"); C.circle(g, 42, 54, 3, "#1b1f3b"); C.circle(g, 58, 54, 3, "#1b1f3b"); C.circle(g, 50, 64, 4, "#f472b6"); },
    cow: (g) => { C.circle(g, 50, 56, 26, "#fff"); C.circle(g, 36, 46, 9, "#1b1f3b"); C.shape(g, "M32 62h36v18q-18 8-36 0z", "#fbcfe8"); C.circle(g, 42, 50, 3, "#1b1f3b"); C.circle(g, 58, 50, 3, "#1b1f3b"); },
    robin: (g) => { C.circle(g, 48, 56, 22, "#8b5a2b"); C.shape(g, "M34 58q14 20 28 0z", "#ef4444"); C.shape(g, "M68 48l16 6-16 6z", "#f59e0b"); C.circle(g, 58, 48, 3, "#1b1f3b"); },
    spider: (g) => { C.circle(g, 50, 54, 18, "#1b1f3b"); C.shape(g, "M34 46L14 34M32 54H10M34 62L14 74M66 46L86 34M68 54H90M66 62L86 74", "none", { "stroke-width": 4 }); C.circle(g, 44, 50, 3, "#fff"); C.circle(g, 56, 50, 3, "#fff"); },
    bug: (g) => { C.circle(g, 50, 56, 22, "#ef4444"); C.shape(g, "M50 34v44", "none", { "stroke-width": 4 }); C.circle(g, 50, 30, 12, "#1b1f3b"); C.circle(g, 40, 52, 4, "#1b1f3b"); C.circle(g, 60, 60, 4, "#1b1f3b"); },
    rug: (g) => { C.shape(g, "M16 28h68v44H16z", "#c084fc"); C.shape(g, "M26 38h48v24H26z", "#ffd23f"); },
    pen: (g) => { C.shape(g, "M22 76L70 28l10 10-48 48-16 6z", "#3b82f6"); },
    hen: (g) => { C.circle(g, 52, 58, 22, "#f59e0b"); C.circle(g, 38, 38, 12, "#f59e0b"); C.shape(g, "M26 38l-10 4 10 4z", "#ef4444"); C.circle(g, 36, 36, 2.5, "#1b1f3b"); },
    box: (g) => { C.shape(g, "M18 32h64v50H18z", "#d9a066"); C.shape(g, "M18 32l32-14 32 14M50 18v64", "none", { "stroke-width": 4 }); },
    fox: (g) => { C.shape(g, "M22 24l18 16h20l18-16-6 48-22 14-22-14z", "#f97316"); C.circle(g, 40, 54, 3, "#1b1f3b"); C.circle(g, 60, 54, 3, "#1b1f3b"); C.circle(g, 50, 72, 4, "#1b1f3b"); },
    pan: (g) => { C.circle(g, 42, 54, 24, "#64748b"); C.shape(g, "M66 54h24", "none", { "stroke-width": 8 }); },
    fan: (g) => { C.circle(g, 50, 44, 26, "#e0f2fe"); C.circle(g, 50, 44, 6, "#1b1f3b"); C.shape(g, "M50 70v16M34 86h32", "none", { "stroke-width": 5 }); },
    boat: (g) => { C.shape(g, "M16 64h68l-10 18H26z", "#a0612b"); C.shape(g, "M48 16l24 44H48z", "#fff"); },
    goat: (g) => { C.circle(g, 50, 56, 22, "#e2e8f0"); C.shape(g, "M36 34l-6-16M64 34l6-16", "none", { "stroke-width": 5 }); C.circle(g, 42, 52, 3, "#1b1f3b"); C.circle(g, 58, 52, 3, "#1b1f3b"); },
    house: (g) => { C.shape(g, "M22 48h56v38H22z", "#fde68a"); C.shape(g, "M14 50L50 18l36 32z", "#ef4444"); C.shape(g, "M42 62h16v24H42z", "#92400e"); },
    // Additional K-1 instruments, actions, rhyme words, science, chemistry & seasons (Workstream F)
    maracas: (g) => { C.circle(g, 34, 34, 15, "#f97316"); C.shape(g, "M42 46l18 32", "none", { "stroke-width": 7 }); C.circle(g, 66, 34, 15, "#22c55e"); C.shape(g, "M58 46L40 78", "none", { "stroke-width": 7 }); },
    bongos: (g) => { C.shape(g, "M16 36h28l-4 42H20zM54 32h32l-4 46H58z", "#d97706"); C.shape(g, "M16 36a14 6 0 1 0 28 0a14 6 0 1 0-28 0M54 32a16 6 0 1 0 32 0a16 6 0 1 0-32 0", "#fff8ec"); },
    cello: (g) => { C.shape(g, "M48 10h4v30h-4z", "#92400e"); C.circle(g, 50, 52, 16, "#d97706"); C.circle(g, 50, 72, 20, "#d97706"); C.shape(g, "M50 18v72", "none", { "stroke-width": 2.5 }); },
    banjo: (g) => { C.shape(g, "M46 10h8v36h-8z", "#92400e"); C.circle(g, 50, 64, 24, "#fff8ec"); C.shape(g, "M50 14v74", "none", { "stroke-width": 2.5 }); },
    harmonica: (g) => { C.shape(g, "M12 38h76v24H12z", "#cbd5e1"); C.shape(g, "M20 46h60v8H20z", "#1b1f3b"); },
    clarinet: (g) => { C.shape(g, "M44 12h12v62l8 14H36l8-14z", "#334155"); [28, 40, 52, 64].forEach((y) => C.circle(g, 50, y, 3.5, "#e2e8f0")); },
    throw: (g) => { C.circle(g, 74, 28, 12, "#ef4444"); C.shape(g, "M20 74Q42 36 62 32", "none", { "stroke-width": 5, "stroke-dasharray": "6 5" }); },
    lion: (g) => { C.circle(g, 50, 52, 32, "#d97706"); C.circle(g, 50, 54, 21, "#fde68a"); C.circle(g, 42, 50, 3, "#1b1f3b"); C.circle(g, 58, 50, 3, "#1b1f3b"); C.shape(g, "M46 58h8l-4 6z", "#92400e"); },
    six: (g) => C.text(g, 50, 54, "6", 74, "#2563eb"),
    fog: (g) => { C.shape(g, "M16 40h68M22 56h56M14 72h72", "none", { stroke: "#94a3b8", "stroke-width": 9, "stroke-linecap": "round" }); },
    hug: (g) => { C.circle(g, 38, 44, 16, "#ffd23f"); C.circle(g, 62, 44, 16, "#93c5fd"); C.shape(g, "M26 68q24 14 48 0", "none", { "stroke-width": 6 }); },
    pig: (g) => { C.circle(g, 50, 56, 26, "#f9a8d4"); C.shape(g, "M28 32l8-12 8 12M56 32l8-12 8 12", "#f472b6"); C.shape(g, "M40 58h20v12H40z", "#f472b6"); C.circle(g, 42, 46, 3, "#1b1f3b"); C.circle(g, 58, 46, 3, "#1b1f3b"); },
    mug: (g) => { C.shape(g, "M22 28h44v52H22z", "#38bdf8"); C.shape(g, "M66 38q16 0 16 14t-16 14", "none", { "stroke-width": 7 }); },
    van: (g) => { C.shape(g, "M14 42h54l16 16v18H14z", "#60a5fa"); C.circle(g, 30, 76, 10, "#1b1f3b"); C.circle(g, 70, 76, 10, "#1b1f3b"); },
    bush: (g) => { C.circle(g, 34, 62, 18, "#22c55e"); C.circle(g, 66, 62, 18, "#22c55e"); C.circle(g, 50, 46, 22, "#16a34a"); },
    wish: (g) => { C.shape(g, "M50 14l9 22 24 2-18 15 6 23-21-12-21 12 6-23-18-15 24-2z", "#ffd23f"); },
    sled: (g) => { C.shape(g, "M16 54h64v10H16z", "#ef4444"); C.shape(g, "M14 74h68q10 0 12-10", "none", { "stroke-width": 6 }); },
    fed: (g) => { C.shape(g, "M20 56h60q-6 22-30 22t-30-22z", "#f97316"); C.circle(g, 40, 48, 8, "#854d0e"); C.circle(g, 56, 46, 8, "#854d0e"); },
    "soda pop": (g) => { C.shape(g, "M32 22h36v60H32z", "#ef4444"); C.shape(g, "M32 42h36v16H32z", "#fff"); C.circle(g, 46, 14, 4, "#93c5fd"); C.circle(g, 56, 12, 3, "#93c5fd"); },
    stickers: (g) => { C.shape(g, "M30 20l6 14 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2z", "#ffd23f"); C.circle(g, 68, 64, 16, "#f472b6"); },
    "metal key": (g) => { C.circle(g, 32, 50, 14, "#cbd5e1"); C.shape(g, "M46 50h38M70 50v12M80 50v12", "none", { "stroke-width": 7 }); },
    cork: (g) => { C.shape(g, "M28 24h44l-6 52H34z", "#d4a373"); },
    "foam block": (g) => { C.shape(g, "M20 30h60v44H20z", "#fde047"); C.circle(g, 34, 46, 3, "#eab308"); C.circle(g, 54, 58, 3, "#eab308"); C.circle(g, 66, 42, 3, "#eab308"); },
    "wooden boat": (g) => { C.shape(g, "M16 58h68l-12 22H28z", "#a0612b"); C.shape(g, "M48 18l24 36H48z", "#fff8ec"); },
    "plastic cup": (g) => { C.shape(g, "M26 22h48l-8 60H34z", "#fb7185"); },
    "steel tack": (g) => { C.shape(g, "M32 24h36v12H32z", "#94a3b8"); C.shape(g, "M50 36v46", "none", { "stroke-width": 6 }); },
    watermelon: (g) => { C.shape(g, "M14 54a36 30 0 0 0 72 0z", "#16a34a"); C.shape(g, "M20 54a30 24 0 0 0 60 0z", "#ef4444"); [38, 50, 62].forEach((x) => C.circle(g, x, 62, 2.5, "#1b1f3b")); },
    cocoa: (g) => { C.shape(g, "M22 34h46v46H22z", "#7c2d12"); C.shape(g, "M68 42q14 0 14 12t-14 12", "none", { "stroke-width": 6 }); },
    lemonade: (g) => { C.shape(g, "M28 22h44l-6 60H34z", "#fde047"); C.circle(g, 66, 26, 12, "#facc15"); },
    "sparkling water": (g) => { C.shape(g, "M28 22h44l-6 60H34z", "#bae6fd"); [42, 54, 48].forEach((x, i) => C.circle(g, x, 38 + i * 14, 4, "#fff")); },
    rainwater: (g) => { C.shape(g, "M50 18Q26 52 26 66a24 24 0 0 0 48 0Q74 52 50 18z", "#3c9cff"); },
    shell: (g) => { C.shape(g, "M18 68Q50 14 82 68Q50 84 18 68z", "#fda4af"); C.shape(g, "M50 72V28M50 72L32 42M50 72L68 42", "none", { "stroke-width": 3 }); },
    "soup broth": (g) => { C.shape(g, "M16 50h68q-4 28-34 28t-34-28z", "#f59e0b"); C.shape(g, "M34 36q4-10 0-16M50 36q4-10 0-16M66 36q4-10 0-16", "none", { stroke: "#94a3b8", "stroke-width": 3.5 }); },
    "liquid soap": (g) => { C.shape(g, "M30 36h40v48H30z", "#67e8f9"); C.shape(g, "M44 22h12v14H44zM42 22h24", "none", { "stroke-width": 5 }); },
    ketchup: (g) => { C.shape(g, "M34 34h32v50H34z", "#dc2626"); C.shape(g, "M42 18h16v16H42z", "#fff"); },
    molasses: (g) => { C.shape(g, "M28 32h44v50H28z", "#451a03"); C.shape(g, "M34 20h32v12H34z", "#d97706"); },
    "cooking oil": (g) => { C.shape(g, "M34 32h32v50H34z", "#facc15"); C.shape(g, "M42 16h16v16H42z", "#eab308"); },
    "long sleeves": (g) => { C.shape(g, "M30 22h40l20 34-12 8-8-14v34H30V50l-8 14-12-8z", "#60a5fa"); },
    cardigan: (g) => { C.shape(g, "M30 22h40l18 32-12 8-6-12v34H30V50l-6 12-12-8z", "#c084fc"); C.shape(g, "M50 22v62", "none", { "stroke-width": 3 }); },
    "swimming pool": (g) => { C.shape(g, "M12 42h76v36H12z", "#38bdf8"); C.shape(g, "M20 56q12-8 24 0t24 0t12 0", "none", { stroke: "#fff", "stroke-width": 4 }); },
    fireflies: (g) => { [28, 52, 72].forEach((x, i) => { C.circle(g, x, 34 + i * 16, 10, "#fde047"); C.circle(g, x, 34 + i * 16, 4, "#1b1f3b"); }); },
    "blooming tulips": (g) => { C.shape(g, "M50 48v38", "none", { stroke: "#16a34a", "stroke-width": 6 }); C.shape(g, "M32 24l10 12 8-16 8 16 10-12v22a18 14 0 0 1-36 0z", "#f43f5e"); },
    "sprouting seeds": (g) => { C.shape(g, "M16 74h68", "none", { stroke: "#78350f", "stroke-width": 8 }); C.shape(g, "M50 74V44Q32 38 34 26Q48 26 50 44Q52 26 66 26Q68 38 50 44", "#22c55e"); },
    "chirping chicks": (g) => { C.circle(g, 50, 56, 22, "#fde047"); C.shape(g, "M70 50l14 4-14 6z", "#f97316"); C.circle(g, 58, 48, 3, "#1b1f3b"); },
    acorns: (g) => { C.shape(g, "M28 42h44a22 28 0 0 1-44 0z", "#a0612b"); C.shape(g, "M24 42a26 14 0 0 1 52 0z", "#78350f"); },
    "orange maple leaf": (g) => { C.shape(g, "M50 14l10 22 22-8-10 22 14 10-26 6v18h-20V66l-26-6 14-10-10-22 22 8z", "#f97316"); },
    "apple harvest": (g) => { C.circle(g, 50, 58, 24, "#ef4444"); C.shape(g, "M50 34q4-14 14-14", "none", { stroke: "#16a34a", "stroke-width": 6 }); },
    "rain puddles": (g) => { C.shape(g, "M14 68a36 14 0 1 0 72 0a36 14 0 1 0-72 0z", "#38bdf8"); C.shape(g, "M38 22l-4 14M56 18l-4 14", "none", { stroke: "#0284c7", "stroke-width": 5 }); },
    icicles: (g) => { C.shape(g, "M18 18h64l-8 42-10-24-12 46-12-46-10 34z", "#bae6fd"); },
    snowflakes: (g) => { C.shape(g, "M50 14v72M18 32l64 36M82 32L18 68", "none", { stroke: "#38bdf8", "stroke-width": 7, "stroke-linecap": "round" }); },
    "winter boots": (g) => { C.shape(g, "M22 28h20v40h10v14H22zM58 28h20v40h10v14H58z", "#3b82f6"); C.shape(g, "M20 26h24v8H20zM56 26h24v8H56z", "#fff"); },
    "dried bean": (g) => { C.shape(g, "M28 50a22 16 0 1 1 44 0a22 16 0 1 1-44 0z", "#92400e"); },
    "gelatin powder": (g) => { C.shape(g, "M18 72L50 34l32 38z", "#fb7185"); },
    "wax crayon": (g) => { C.shape(g, "M22 72l42-42 14 14-42 42-18 4z", "#ef4444"); },
    "instant cocoa": (g) => { C.shape(g, "M24 24h52v56H24z", "#78350f"); C.shape(g, "M32 42h36v20H32z", "#fde68a"); },
    "maple syrup": (g) => { C.shape(g, "M30 34h40v48H30z", "#b45309"); C.shape(g, "M42 16h16v18H42z", "#78350f"); },
    "wood chip": (g) => { C.shape(g, "M20 42l32-12 28 16-24 28-36-12z", "#b45309"); },
    "lemonade mix": (g) => { C.shape(g, "M18 72L50 34l32 38z", "#fde047"); },
    "chalk chunk": (g) => { C.shape(g, "M24 38h52v28H24z", "#f8fafc"); },
    "baking soda": (g) => { C.shape(g, "M26 20h48v62H26z", "#f97316"); C.shape(g, "M34 38h32v24H34z", "#fff8ec"); },
    button: (g) => { C.circle(g, 50, 50, 28, "#f472b6"); [42, 58].forEach((x) => [42, 58].forEach((y) => C.circle(g, x, y, 3.5, "#1b1f3b"))); },
    "cooking pot": (g) => { C.shape(g, "M20 40h60v38H20z", "#94a3b8"); C.shape(g, "M12 48h8M80 48h8M24 32h52", "none", { "stroke-width": 6 }); },
    "cutting board": (g) => { C.shape(g, "M20 26h60v54H20z", "#d4a373"); C.circle(g, 50, 36, 5, "#fff8ec"); },
    "broom handle": (g) => { C.shape(g, "M20 82L80 18", "none", { stroke: "#a0612b", "stroke-width": 10, "stroke-linecap": "round" }); },
    "magnifying lens": (g) => { C.circle(g, 42, 42, 22, "#e0f2fe"); C.shape(g, "M58 58l24 24", "none", { "stroke-width": 9, "stroke-linecap": "round" }); },
    "glass cup": (g) => { C.shape(g, "M26 20h48l-8 62H34z", "#e0f2fe"); },
    fishbowl: (g) => { C.circle(g, 50, 54, 28, "#bae6fd"); C.shape(g, "M34 28h32", "none", { "stroke-width": 6 }); C.circle(g, 50, 58, 7, "#f97316"); },
    // Workstream D: crisp, big, unmistakable animal tracks on a soft trail disc (bird vs duck vs cat vs dog vs deer vs bear vs mouse)
  };
  const TRACK = { mouse: [4, 0.72], bird: [3, 0.92], duck: [3, 1.0], cat: [4, 0.88], dog: [4, 1.05], deer: [2, 1.08], bear: [5, 1.12] };
  const print = (who) => (g) => {
    const [, s] = TRACK[who];
    // Soft earthy trail disc so tracks pop cleanly on every card and scene
    g.append(svg("circle", { cx: 50, cy: 50, r: 42, fill: "#f3e5c8", stroke: "#b89b6e", "stroke-width": 2.5 }));
    const p = svg("g", { transform: `translate(50 53) scale(${s})` });
    g.append(p);
    if (who === "deer") {
      // Unmistakable big split-heart twin hooves
      C.shape(p, "M-4 -30C-22 -20 -26 12 -14 26C-6 30 -2 18 -3 0Z", "#5a3216");
      C.shape(p, "M4 -30C22 -20 26 12 14 26C6 30 2 18 3 0Z", "#5a3216");
      return;
    }
    if (who === "duck") {
      // Unmistakable wide webbed paddle foot
      C.shape(p, "M0 24L-30 -18Q-14 -10 0 -28Q14 -10 30 -18Z", "#5a3216");
      C.shape(p, "M0 24L-24 -16M0 24V-26M0 24L24 -16", "none", { stroke: "#f3e5c8", "stroke-width": 2.5 });
      return;
    }
    if (who === "bird") {
      // Thin 3-pronged twig toes + rear spur toe (zero webbing!)
      C.shape(p, "M0 8L-24 -22M0 8V-30M0 8L24 -22M0 8V26", "none", { stroke: "#5a3216", "stroke-width": 6, "stroke-linecap": "round" });
      return;
    }
    if (who === "mouse") {
      // Tiny pair of delicate 4-toe prints + thin wavy tail line
      C.shape(p, "M0 32Q-8 14 0 -4Q8 -20 0 -34", "none", { stroke: "#8a6845", "stroke-width": 3, "stroke-dasharray": "5 4" });
      for (const [ox, oy] of [[-18, 6], [18, -10]]) {
        C.circle(p, ox, oy + 6, 6, "#5a3216");
        for (const dx of [-8, -3, 3, 8]) C.circle(p, ox + dx, oy - 4 - (Math.abs(dx) < 5 ? 3 : 0), 2.8, "#5a3216");
      }
      return;
    }
    if (who === "cat") {
      // Round cushion pad + 4 round clawless bean toes
      C.shape(p, "M-16 14Q-18 -4 0 -4Q18 -4 16 14Q8 24 0 18Q-8 24 -16 14Z", "#5a3216");
      for (const [tx, ty] of [[-20, -10], [-7, -20], [7, -20], [20, -10]]) C.circle(p, tx, ty, 6.5, "#5a3216");
      return;
    }
    if (who === "dog") {
      // Teardrop pad + 4 oval toes + bold triangular claws above every toe
      C.shape(p, "M-17 16Q-18 -2 0 -6Q18 -2 17 16Q0 26 -17 16Z", "#5a3216");
      for (const [tx, ty] of [[-20, -10], [-7, -20], [7, -20], [20, -10]]) {
        C.shape(p, `M${tx - 5} ${ty}a5 7 0 1 0 10 0a5 7 0 1 0 -10 0`, "#5a3216");
        C.shape(p, `M${tx - 3} ${ty - 8}L${tx} ${ty - 17}L${tx + 3} ${ty - 8}Z`, "#1b1f3b");
      }
      return;
    }
    // bear: huge wide heel pad + 5 spread toes + 5 sharp claw marks
    C.shape(p, "M-26 12Q-28 -4 0 -4Q28 -4 26 12Q18 28 0 28Q-18 28 -26 12Z", "#5a3216");
    for (const [tx, ty] of [[-24, -14], [-12, -20], [0, -23], [12, -20], [24, -14]]) {
      C.circle(p, tx, ty, 5.5, "#5a3216");
      C.shape(p, `M${tx - 2.5} ${ty - 7}L${tx} ${ty - 15}L${tx + 2.5} ${ty - 7}Z`, "#1b1f3b");
    }
  };
  for (const w of Object.keys(TRACK)) DRAWN[`${w} track`] = print(w);
  const art = (w) => C.pic(w) || (THINGS.includes(w) ? `../../art/words-things/${nn(THINGS.indexOf(w))}.webp`
    : ACTIONS.includes(w) ? `../../art/words-actions/${nn(ACTIONS.indexOf(w))}.webp`
    : MORE.includes(w) ? `../../art/words-more/${nn(MORE.indexOf(w))}.webp` : null);
  /** A word's card: its picture and name, or (no picture) the word itself written big, with no second word below. */
  C.word = (w) => (art(w) ? { name: w, art: art(w) } : DRAWN[w] ? { name: w, draw: DRAWN[w] }
    : { name: w, word: " ", draw: (g) => words(g, w) });
  /** A word or a short phrase written big, wrapped to fit the card. */
  function words(g, w) {
    const per = w.length > 32 ? 16 : 11; // a whole sentence gets wider, smaller lines so it still fits the card
    const lines = w.split(" ").reduce((ls, x) => ((ls[ls.length - 1] + " " + x).trim().length <= per ? [...ls.slice(0, -1), (ls[ls.length - 1] + " " + x).trim()] : [...ls, x]), [""]);
    const size = lines.length === 1 ? (w.length > 5 ? 24 : 30) : per > 11 ? 11 : Math.min(16, 88 / (lines.length * 1.15));
    lines.forEach((l, k) => C.text(g, 50, 50 + (k - (lines.length - 1) / 2) * size * 1.15, l, size));
  }
  /** The word a question is about, on a gold-edged card for the scene above the board (decorative: the prompt says it). */
  C.wordCard = (w, attrs = {}, hideWord = false) => {
    const s = svg("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", class: "show", ...attrs }), L = C.word(w);
    s.append(svg("rect", { x: 3, y: 3, width: 94, height: 94, rx: 16, fill: "#fffdf7", stroke: "#ffb703", "stroke-width": 6 }));
    const picOnly = hideWord && !!(L.art || DRAWN[w]);
    if (L.art) s.append(svg("image", { href: L.art, x: picOnly ? 10 : 15, y: picOnly ? 10 : 6, width: picOnly ? 80 : 70, height: picOnly ? 80 : 70 }));
    else { const g = svg("g", { transform: picOnly ? "translate(10 10) scale(.8)" : "translate(15 5) scale(.7)" }); L.draw(g); s.append(g); }
    if (!picOnly && L.word !== " ") C.text(s, 50, 88, w, 17);
    return s;
  };
})();
