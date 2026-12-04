// Automated Kitchen 3000 1.3.0 (Coding · Computational thinking, K–3) on kit 1.8.1 and cards 1.2.0:
// Art Turn 2: replaces text-only recipe cards with 24 bespoke Family A kitchen-step illustrations and swaps
// the placeholder SVG box robot for the Family A chibi Robot Chef hero sprite (robot-chef.webp).
(() => {
  "use strict";
  const C = window.LumosCards, { h, svg } = window.LumosKit;

  /** Landed Family A WebP recipe-step illustrations (24 unique steps across all 5 recipes + silly cards). */
  const STEP_ART = {
    "get two slices of bread": "get-bread",
    "spread jam on one slice": "spread-jam",
    "put the slices together": "put-together",
    "cut it in half": "cut-half",
    "put the bread in the bath": "bread-in-bath",
    "get a bowl": "get-bowl",
    "pour in the cereal": "pour-cereal",
    "pour in the milk": "pour-milk",
    "eat it with a spoon": "eat-spoon",
    "put on your rain boots": "rain-boots",
    "wash the fruit": "wash-fruit",
    "a grown-up cuts the fruit": "cut-fruit",
    "put the fruit in a bowl": "fruit-in-bowl",
    "stir it gently": "stir-bowl",
    "throw the bowl in the air": "throw-bowl",
    "put fruit in the blender": "fruit-in-blender",
    "a grown-up turns it on": "blend-on",
    "pour it into a cup": "pour-cup",
    "add a sock": "add-sock",
    "put bread in the toaster": "bread-in-toaster",
    "a grown-up pushes the lever down": "push-lever",
    "wait for the pop": "toast-pop",
    "spread the butter": "spread-butter",
    "paint the toast blue": "paint-toast-blue",
  };

  const robot = () => {
    const s = svg("svg", { viewBox: "0 0 110 110", "aria-hidden": "true", class: "show" });
    s.append(svg("ellipse", { cx: 56, cy: 101, rx: 28, ry: 5, fill: "rgba(27,31,59,.22)" }));
    s.append(svg("image", { href: "../../art/robot-chef/robot-chef.webp", x: 5, y: 2, width: 100, height: 100, preserveAspectRatio: "xMidYMid meet" }));
    return s;
  };

  C.run({
    title: "Automated Kitchen 3000",
    goal: "Tell the robot chef what to do, in order.",
    closure: "All done! The robot chef cooked lots of snacks today.",
    checkLabel: "Cook",
    stages: { "chef.recipe": "In order", "chef.silly": "Leave out the silly card" },
    praise: () => "Yes! The robot followed every step.",
    look: (id) => (STEP_ART[id] ? { name: id, art: `../../art/robot-chef/${STEP_ART[id]}.webp` } : C.word(id)),
    scene: () => ({ el: h("div", { class: "scene" }, robot()) }),
  });
})();
