/* People page renderer. All content comes from PEOPLE (and LANES, ERAS) in data.js. */
(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const laneById = Object.fromEntries(LANES.map(l => [l.id, l]));

  // ---- Formatting (negative = before, positive = after) -----------------
  const CAL = SITE.calendar;
  const STEP = SITE.timeline.major;
  const fmt = yr => (yr < 0 ? `${-yr} ${CAL.before}` : `${yr} ${CAL.after}`).trim();
  function fmtRange(start, end, approx) {
    const c = approx ? "c. " : "";
    if (start < 0 && end < 0) return `${c}${-start}–${-end} ${CAL.before}`.trim();
    if (start > 0 && end > 0) return `${c}${start}–${end} ${CAL.after}`.trim();
    return `${c}${fmt(start)} – ${fmt(end)}`;
  }
  function lifeText(p) {
    const c = p.approx ? "c. " : "";
    if (p.born != null && p.died != null) return `Lived ${fmtRange(p.born, p.died, p.approx)}`;
    if (p.died != null) return `Died ${c}${fmt(p.died)}`;
    if (p.active != null) return `Active ${c}${fmt(p.active)}`;
    return "";
  }
  const reignText = p => (p.reign ? `Reigned ${fmtRange(p.reign[0], p.reign[1], p.approx)}` : "");

  const span = p => {
    const s = [p.born, p.reign?.[0], p.active].filter(v => v != null);
    const e = [p.died, p.reign?.[1], p.active].filter(v => v != null);
    return [Math.min(...s), Math.max(...e)];
  };

  const people = PEOPLE.map(p => ({ p, s: span(p) })).sort((a, b) => a.s[0] - b.s[0]);

  // ---- Helpers -----------------------------------------------------------
  const ctx = document.createElement("canvas").getContext("2d");
  const textW = (s, font) => { ctx.font = font; return ctx.measureText(s).width; };
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  }
  function goTo(id) {
    const card = document.getElementById(`p-${id}`);
    if (!card) return;
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.classList.remove("flash");
    void card.offsetWidth; // restart the animation
    card.classList.add("flash");
    card.focus({ preventScroll: true });
  }

  // ---- Lifelines chart ---------------------------------------------------
  const chart = document.getElementById("lifelines");
  const NAME_FONT = "600 12px Inter, system-ui, sans-serif";

  function renderChart() {
    const W = Math.max(560, chart.clientWidth);
    const min = Math.floor((people[0].s[0] - STEP / 5) / STEP) * STEP;
    const max = Math.max(0, Math.ceil(people.reduce((m, q) => Math.max(m, q.s[1]), -Infinity) / 100) * 100);
    const PAD_L = 16, PAD_R = 16, TOP = 30, ROW = 28;
    const H = TOP + people.length * ROW + 12;
    const x = yr => PAD_L + ((yr - min) / (max - min)) * (W - PAD_L - PAD_R);

    chart.innerHTML = "";
    const svg = el("svg", {
      width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": "Chart of when each person lived and reigned",
    }, chart);

    // Era bands and ticks
    ERAS.forEach((e, i) => {
      const a = Math.max(min, e.start), b = Math.min(max, e.end);
      if (b <= a) return;
      el("rect", { x: x(a), y: TOP - 8, width: x(b) - x(a), height: H - TOP, class: i % 2 ? "band-b" : "band-a" }, svg)
        .appendChild(el("title", {})).textContent = e.name;
    });
    for (let yr = min; yr <= max; yr += STEP) {
      el("line", { x1: x(yr), x2: x(yr), y1: TOP - 8, y2: H, class: "grid" }, svg);
      const t = el("text", { x: x(yr), y: 14, class: "tick-label", "text-anchor": yr === min ? "start" : yr === max ? "end" : "middle" }, svg);
      t.textContent = yr === 0 ? CAL.zero : fmt(yr);
    }

    people.forEach(({ p, s }, i) => {
      const color = laneById[p.lane]?.color || "var(--lapis)";
      const cy = TOP + i * ROW + ROW / 2;
      const g = el("g", { class: "life-row", tabindex: 0, role: "link", "aria-label": `${p.name}, ${lifeText(p) || reignText(p)}` }, svg);
      el("rect", { x: 0, y: cy - ROW / 2, width: W, height: ROW, class: "row-hit" }, g);

      if (p.born != null || p.died != null) {
        const a = p.born ?? p.reign?.[0] ?? s[0];
        const b = p.died ?? s[1];
        el("line", { x1: x(a), x2: Math.max(x(b), x(a) + 2), y1: cy, y2: cy, class: "life-line", style: `stroke:${color}` }, g);
      }
      if (p.reign) {
        const a = x(p.reign[0]), b = x(p.reign[1]);
        el("rect", { x: a, y: cy - 5, width: Math.max(4, b - a), height: 10, rx: 2, class: "reign-rect", style: `fill:${color}` }, g);
      }
      if (p.active != null && !p.reign && p.born == null) {
        el("circle", { cx: x(p.active), cy, r: 5, class: "active-dot", style: `fill:${color}` }, g);
      }

      // Label: right of the bar if it fits, else left
      const label = `${String(i + 1).padStart(2, "0")}  ${p.name}`;
      const lw = textW(label, NAME_FONT);
      const right = x(s[1]) + 10;
      const fitsRight = right + lw < W - 4;
      const t = el("text", {
        x: fitsRight ? right : x(s[0]) - 10, y: cy, class: "life-label",
        "text-anchor": fitsRight ? "start" : "end", "dominant-baseline": "middle",
      }, g);
      t.textContent = label;
      el("title", {}, g).textContent = [p.name, lifeText(p), reignText(p)].filter(Boolean).join(" · ");

      g.addEventListener("click", () => goTo(p.id));
      g.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); goTo(p.id); } });
    });
  }

  // ---- Cards -------------------------------------------------------------
  function renderCards() {
    const box = document.getElementById("cards");
    people.forEach(({ p }, i) => {
      const color = laneById[p.lane]?.color || "var(--lapis)";
      const card = document.createElement("article");
      card.className = "card";
      card.id = `p-${p.id}`;
      card.tabIndex = -1;
      card.style.setProperty("--accent", color);

      const head = document.createElement("div");
      head.className = "card-head";
      const num = document.createElement("span");
      num.className = "card-num";
      num.textContent = String(i + 1).padStart(2, "0");
      const titles = document.createElement("div");
      const h2 = document.createElement("h2");
      h2.textContent = p.name;
      const role = document.createElement("p");
      role.className = "card-role";
      role.textContent = p.role;
      titles.append(h2, role);
      head.append(num, titles);

      const dates = document.createElement("p");
      dates.className = "card-dates";
      for (const txt of [lifeText(p), reignText(p)].filter(Boolean)) {
        const s = document.createElement("span");
        s.textContent = txt;
        dates.appendChild(s);
      }

      const bio = document.createElement("p");
      bio.className = "card-bio";
      bio.textContent = p.bio;

      const deed = document.createElement("div");
      deed.className = "card-deed";
      const dl = document.createElement("span");
      dl.className = "deed-label";
      dl.textContent = "Greatest feat";
      const dt = document.createElement("p");
      dt.textContent = p.deed;
      deed.append(dl, dt);

      card.append(head, dates);
      if (!isTBD(p.bio)) card.appendChild(bio);
      if (!isTBD(p.deed)) card.appendChild(deed);
      const story = (typeof STORIES !== "undefined" ? STORIES : []).find(st => st.person === p.id);
      if (story) {
        const link = document.createElement("a");
        link.className = "card-story";
        link.href = `story.html?story=${encodeURIComponent(story.id)}`;
        link.textContent = `Read the story: ${story.title} →`;
        card.appendChild(link);
      }
      box.appendChild(card);
    });
  }

  // ---- Boot --------------------------------------------------------------
  renderCards();
  let lastW = 0, timer = 0;
  const draw = () => { lastW = chart.clientWidth; renderChart(); };
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (chart.clientWidth !== lastW) draw(); }, 120);
  });
  const fromHash = () => { if (location.hash.startsWith("#p-")) goTo(location.hash.slice(3)); };
  window.addEventListener("hashchange", fromHash);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { draw(); fromHash(); }); else { draw(); fromHash(); }
})();
