// Grammar and Vocab 1.0.0 (Reading · Words, K–3) on game kit 1.6.0 and picture cards 1.0.0: naming words (things you
// can point to) and action words (things you can do). K–2: tap the action word, or the naming word; sort pictures into
// "thing" and "action"; Grades 1–3: tap every action word; Grade 3: finish a sentence with the kind of word it needs.
// LANDED ART: the picture cards of things and of the star character doing actions (public/games/art/words-things and
// words-actions, B5-T5 and B5-T6). The baskets show a pointing hand (things) and running legs (actions), drawn.
(() => {
  "use strict";
  const C = window.LumosCards, { h } = window.LumosKit;
  C.run({
    title: "Storybook Kingdom",
    goal: "Naming words and action words.",
    closure: "All done! You sorted lots of words today.",
    stages: { "grammar.find": "Find the word", "grammar.sort": "Things and actions", "grammar.every": "Every action word", "grammar.sentence": "Finish the sentence" },
    stageTitle: (item) => (item.stage === "grammar.find" ? (/naming word/i.test(item.q) ? "Find the naming word" : "Find the action")
      : item.stage === "grammar.sort" ? "Things and actions" : item.stage === "grammar.every" ? "Every action word" : "Finish the sentence"),
    praise: (item) => (item.stage === "grammar.sentence" ? "Yes! That word fits the sentence." : "Yes! You know your words."),
    look: C.word,
    bin: (id) => ({ name: id === "thing" ? "a thing (naming word)" : "an action (doing word)",
      art: `../../art/grammar-and-vocab/${id === "thing" ? "thing" : "action"}.webp` }),
    scene(item) {
      if (!item.data || !item.data.sentence) return null;
      const [a, b] = item.data.sentence.split("___");
      return { el: h("div", { class: "scene sentence" }, h("p", {}, a, h("span", { class: "gap" }, "?"), b)) };
    },
  });
})();
