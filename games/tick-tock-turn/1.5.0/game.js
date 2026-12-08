// Tick-Tock Turn 1.0.0 (Math · Shapes and measuring, Grades 4–5) on game kit 1.6.0 and picture cards 1.0.0: the clock
// shows a time; move its hands forward or back by the minutes said, and pick the clock that shows the new time. Jumps
// grow: up to half an hour, then back, then over an hour ("1 hour and 20 minutes"). Clock reading is BC content at this
// band. The cards show clocks only (no digits: reading them is the point); each card's name says its time for the
// buttons twin. The hands are code, so every time shown is exact; the clock bodies are the landed tile set (B6-T1).
(() => {
  "use strict";
  const C = window.LumosCards, { h, svg, wait } = window.LumosKit;
  const ART = "../../art/tick-tock-turn/";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** Hands at `t` minutes past 12 on a face centred at (cx, cy): the hour hand moves on as the minutes pass. */
  function hands(g, cx, cy, len) {
    const hour = svg("line", { x1: cx, y1: cy, x2: cx, y2: cy - len * 0.62, stroke: "#1b1f3b", "stroke-width": len * 0.16, "stroke-linecap": "round" });
    const min = svg("line", { x1: cx, y1: cy, x2: cx, y2: cy - len, stroke: "#3c9cff", "stroke-width": len * 0.1, "stroke-linecap": "round" });
    g.append(hour, min, svg("circle", { cx, cy, r: len * 0.1, fill: "#1b1f3b" }));
    return (t) => { hour.setAttribute("transform", `rotate(${(t / 2) % 360} ${cx} ${cy})`); min.setAttribute("transform", `rotate(${(t * 6) % 360} ${cx} ${cy})`); };
  }
  const minutes = (id) => { const [hh, mm] = id.split(":").map(Number); return (hh % 12) * 60 + mm; };
  const look = (id) => ({ name: id, draw: (g) => {
    g.append(svg("image", { href: `${ART}01.webp`, width: 100, height: 100 }));
    hands(g, 50, 53, 25)(minutes(id));
  } });
  C.run({
    title: "Clockwork Kingdom",
    goal: "Move the hands, then pick the new time.",
    closure: "All done! You moved the clock hands lots of times today.",
    stages: { "ticktock.forward": "Forward", "ticktock.back": "Back", "ticktock.big": "Big jumps" },
    praise: () => "Yes! That is the new time.",
    words: false,
    bigCards: true,
    look,
    scene(item) {
      const s = svg("svg", { viewBox: "0 0 256 256", "aria-hidden": "true", style: "width:min(58cqw,220px);height:auto" }), from = item.data.from, by = item.data.by;
      s.append(svg("image", { href: `${ART}04.webp`, width: 256, height: 256 }));
      const set = hands(s, 128, 135, 62);
      let cur = from;
      const norm = (m) => ((m % 720) + 720) % 720;
      const fmt = (m) => { const mm = norm(m), hh = Math.floor(mm / 60) || 12, mn = mm % 60; return `${hh}:${String(mn).padStart(2, "0")}`; };
      const readout = h("span", { style: "font-weight:800;font-size:1.05rem;background:#fff8ec;border:2px solid #1b1f3b;border-radius:999px;padding:.15rem .65rem;color:#1b1f3b" }, `Clock: ${fmt(cur)}`);
      const syncPick = (m) => {
        const idx = item.cards.findIndex((c) => norm(minutes(c)) === norm(m));
        if (idx >= 0) {
          const card = document.querySelector(`.cards [data-i="${idx}"]`);
          if (card && !card.classList.contains("on")) card.click();
        }
      };
      const nudge = (d) => {
        cur = d === 0 ? from : cur + d;
        set(cur);
        readout.textContent = `Clock: ${fmt(cur)}`;
        syncPick(cur);
      };
      set(from);
      const controls = h("div", { style: "display:flex;flex-wrap:wrap;gap:.35rem;justify-content:center;align-items:center" },
        ...[["−1h", -60], ["−15m", -15], ["−5m", -5], ["+5m", 5], ["+15m", 15], ["+1h", 60], ["Reset", 0]].map(([lbl, d]) =>
          h("button", { type: "button", class: "secondary", style: "min-height:48px;min-width:48px;padding:.2rem .55rem;font-size:.92rem", onclick: () => nudge(d) }, lbl)));
      const wrap = h("div", { class: "scene", style: "flex-direction:column;gap:.35rem" }, s, readout, controls);
      /** The hands sweep from the start by the minutes said, as a real clock turns (or jump there when motion is reduced). */
      const turn = async () => {
        if (reduced) { set(from + by); await wait(1200); }
        else for (let k = 1; k <= 30; k++) { set(from + (by * k) / 30); await wait(50); }
        await wait(700); set(from);
      };
      return {
        el: wrap,
        update(res) {
          if (res && res.pick >= 0 && item.cards[res.pick]) {
            const target = minutes(item.cards[res.pick]);
            if (norm(cur) !== norm(target)) { cur = target; set(cur); readout.textContent = `Clock: ${fmt(cur)}`; }
          }
        },
        reset() { cur = from; set(from); readout.textContent = `Clock: ${fmt(from)}`; },
        success: turn,
        model: turn,
      };
    },
  });
})();
