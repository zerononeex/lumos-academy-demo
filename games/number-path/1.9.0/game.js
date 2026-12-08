// The Express Railway 1.9.0 on kit 1.11.0 (owner notes, 2026-12-07): the stations to 10 run in one row wherever each
// still gets 44 px (a phone held upright keeps two rows); the target is
// its number (a gold station, no star); and tapping a train works: in "which is closer" it picks that train, and when
// driving it moves the train one station on.
// Number Path 1.4.0: the 1.3.0 game on kit 1.5.0 (its world: scene behind the board, painted tile); same items, responses and checker.
// Number Path 1.3.0: the 1.2.0 game on the kit 1.4.0 stylesheet (the Lumos look, DESIGN.md v2); same items, responses and checker.
// Number Path 1.2.0: the 1.1.0 game on kit 1.3.0, presented as what it is: a train on a railway of numbered stations
// (docs/GAME_FEEL_REVIEW.md, Number Path). The child drives the train one station per tap and hears each number
// (say-while-moving); a ticket of stops punches as they go; the start station is shown. "Which train is closer to the
// star?"; the optional two-train co-operative mode (no racing, no winner); estimation on an unmarked 0–100 line (Grades
// 2–3). Same items, same responses, same checker as 1.1.0: items come from the server, which decides every answer.
(() => {
  "use strict";
  const K = window.LumosKit, { h, wait } = K;
  const dir = (by) => (by > 0 ? "forward" : "back");
  const stops = (m) => `${m} stop${m === 1 ? "" : "s"}`;
  const jumpsFrom = (from, taps) => taps.map((t, i) => [i ? taps[i - 1] : from, t]);

  /** Where the other piece stands in the two-piece mode: at the start of its next move, or where it last landed. */
  function otherPiece(api, item) {
    const all = api.items(), i = api.index(), k = item.piece === 1 ? 2 : 1;
    const next = all.slice(i + 1).find((x) => x.piece === k);
    const last = all.slice(0, i).reverse().find((x) => x.piece === k);
    return next ? next.from : last ? last.from + last.by : 0;
  }

  /** A tap on a train in this question's railway: `fn(1)` for the blue one, `fn(2)` for the green one. */
  function onTrain(area, fn) {
    area.querySelector("svg.path").addEventListener("click", (e) => {
      const t = e.target instanceof Element && e.target.closest(".train");
      if (t && !document.body.classList.contains("busy")) fn(t.classList.contains("piece2") ? 2 : 1);
    });
  }

  function move(item, area, api) {
    const m = Math.abs(item.by), d = Math.sign(item.by), me = item.piece || 1;
    let taps = [];
    const path = K.numberPath(area, { max: item.max, label: "The number path", onTap: tap, oneRow: item.max <= 10 });
    onTrain(area, (k) => { // the child's own train drives one station on, never off the railway
      const n = (taps.length ? taps[taps.length - 1] : item.from) + d;
      if (k === me && n >= 0 && n <= item.max) tap(n);
    });
    if (item.piece) path.piece(me === 1 ? 2 : 1, otherPiece(api, item));
    path.hl([item.from], "start");
    // The ticket: one hole per stop to drive, punched as each station is tapped, and the way to go (picture only: the
    // prompt and the buttons twin say the same in words).
    const holes = Array.from({ length: m }, () => h("span", { class: "hole" }));
    const arrow = K.icon("next");
    if (d < 0) arrow.classList.add("back");
    area.prepend(h("p", { class: `ticket piece${me}`, "aria-hidden": "true" }, ...holes, arrow));
    function draw() {
      path.piece(me, taps.length ? taps[taps.length - 1] : item.from); path.marks(taps);
      holes.forEach((e, i) => e.classList.toggle("punched", i < taps.length));
    }
    draw(); // the train waits at the start from the first moment, demonstrator included
    function tap(n) {
      if (taps.length >= m) return;
      taps.push(n);
      draw();
      api.say(taps.length === m ? `${n}. You landed on ${n}.` : String(n)); // say-while-moving
      api.changed();
    }
    const who = item.piece ? `${me === 1 ? "Blue" : "Green"} train. ` : "";
    return {
      begin(retry) { if (!retry) api.prompt(`${who}Drive ${stops(m)} ${dir(item.by)}. Tap each stop.`, ""); },
      ready: () => taps.length === m,
      response: () => ({ taps: taps.slice() }),
      state: () => ({ taps: taps.slice() }),
      restore(s) { taps = (s.taps || []).slice(0, m); path.arcs([]); path.unhl(); path.hl([item.from], "start"); draw(); },
      clear() { taps = []; path.arcs([]); path.unhl(); path.hl([item.from], "start"); draw(); },
      async model() {
        // Same task type, same path, a neighbouring move (not this item's answer).
        const mm = m > 1 ? m - 1 : m + 1, end = item.from + d * mm;
        const by = end < 0 || end > item.max ? -d * mm : d * mm, steps = Array.from({ length: mm }, (_, i) => item.from + Math.sign(by) * (i + 1));
        api.say(`Watch me drive ${stops(mm)} ${dir(by)}. I start on ${item.from}. The start is not a stop.`); await wait(3500);
        for (const [i, n] of steps.entries()) { path.piece(me, n); path.arcs(jumpsFrom(item.from, steps.slice(0, i + 1)), "model"); api.say(String(n)); await wait(1000); }
        api.say(`I landed on ${steps[steps.length - 1]}. Now it's your turn.`); await wait(2500);
        path.arcs([]);
      },
      async help(level, fb) {
        path.arcs([]); path.unhl();
        // Canon 5: never drive the train across the winning squares or fill in winning jumps on a miss.
        path.marks(taps);
        api.say(fb.feedback || (level >= 2 ? `Start on ${item.from}, then count ${stops(m)} ${dir(item.by)} without counting ${item.from}.` : "Count each stop carefully after the start."));
        await wait(900);
        taps = []; path.arcs([]); draw(); // revise the same move
        api.prompt(`Try again: drive ${stops(m)} ${dir(item.by)} from ${item.from}.`, "", true);
      },
      async worked(sol) {
        taps = []; draw();
        for (const n of sol.taps) { taps.push(n); draw(); path.arcs(jumpsFrom(item.from, taps), "model"); api.say(String(n)); await wait(600); }
      },
      async success() {},
    };
  }

  function compare(item, area, api) {
    let pick = null;
    const choose = (n) => {
      if (n !== item.a && n !== item.b) return;
      pick = n; path.unhl(); path.hl([item.to], "goal"); path.hl([n], "hl1"); api.say(String(n)); api.changed();
    };
    const path = K.numberPath(area, { max: item.max, label: "The number path", onTap: choose, oneRow: item.max <= 10 });
    onTrain(area, (k) => choose(k === 1 ? item.a : item.b));
    path.piece(1, item.a); path.piece(2, item.b); path.hl([item.to], "goal");
    const span = (p) => Array.from({ length: Math.abs(p - item.to) + 1 }, (_, i) => Math.min(p, item.to) + i);
    const jumps = (p) => Array.from({ length: Math.abs(p - item.to) }, (_, i) => p < item.to ? [p + i, p + i + 1] : [p - i, p - i - 1]);
    return {
      begin(retry) { if (!retry) api.prompt(`Which train is closer to ${item.to}? Tap it.`, ""); },
      ready: () => pick !== null,
      response: () => ({ pick }),
      state: () => ({ pick }),
      restore(s) { pick = s.pick ?? null; path.unhl(); path.hl([item.to], "goal"); if (pick !== null) path.hl([pick], "hl1"); },
      async model() {
        api.say(`Watch me. To find which train is closer to ${item.to}, I count the jumps from each train.`); await wait(2500);
        path.arcs(jumps(item.a), "model"); api.say(`From ${item.a}: count each jump to ${item.to}.`); await wait(1800);
        api.say("Fewer jumps means closer. Now it's your turn."); await wait(1500);
        path.arcs([]);
      },
      async help(level, fb) {
        path.unhl(); path.hl([item.to], "goal");
        path.hl(span(item.a), "hl1"); path.hl(span(item.b), "hl2"); // structural highlight: the stretch from each piece to the target
        api.say(fb.feedback || (level >= 2 ? `Count how many jumps each train needs to reach ${item.to}.` : "Look at the stretch from each train."));
        pick = null;
      },
      async worked(sol) {
        path.unhl(); path.hl([item.to], "goal"); path.hl([sol.pick], "hl1"); await wait(600);
      },
      async success() {},
    };
  }

  function estimate(item, area, api) {
    const line = K.numberLine(area, { max: item.max, label: `Where does ${item.n} go?`, onPlace: (v) => { line.place(v); api.changed(); } });
    const away = () => Math.abs(line.at - item.n);
    return {
      begin(retry) { if (!retry) api.prompt(`Where does ${item.n} go? Tap the line.`, "📍"); },
      ready: () => line.at !== null,
      response: () => ({ at: line.at }),
      state: () => ({ at: line.at }),
      restore(s) { line.place(s.at ?? null); },
      async model() {
        const n = item.n < 50 ? item.n + 20 : item.n - 20; // a different number on the same line
        api.say(`Watch me place ${n}. The middle of the line is 50.`); line.reveal(1); await wait(2500);
        api.say(`${n} is ${n < 50 ? "less" : "more"} than 50, so it goes ${n < 50 ? "before" : "after"} the middle.`); line.place(n); await wait(2500);
        api.say("Now it's your turn."); await wait(1000);
      },
      // After a check the benchmarks reveal and the distance is named. Nothing is docked.
      async help(level, fb) {
        line.reveal(level);
        api.say(`${away()} away. ${fb.feedback || ""}`.trim());
      },
      async worked(sol) { line.reveal(2); line.truth(sol.at); await wait(600); },
      async success() { line.reveal(2); line.truth(item.n); await wait(250); },
    };
  }

  K.run({
    title: "The Express Railway",
    goal: (item) => item.stage === "estimate" ? "Find where each number goes on the line." : "Drive the train. Count every stop.",
    closure: "All done! You did great thinking on the number path today.",
    stages: {
      path_move: { name: "Drive the train" }, path_compare: { name: "Which train is closer?" },
      pairs: { name: "Two trains, one track" }, estimate: { name: "Where does it go?" },
    },
    praise: (item) => item.stage === "estimate" ? "Yes!" : item.stage === "path_compare" ? "Yes! That train is closer." : `Yes! ${item.from + item.by}.`,
    mount: (item, area, api) => (item.stage === "path_compare" ? compare : item.stage === "estimate" ? estimate : move)(item, area, api),
  });
})();
