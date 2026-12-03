/* Countries page renderer. Content comes from COUNTRIES, LANES, PEOPLE and EVENTS in data.js. */
(() => {
  "use strict";

  const CAL = SITE.calendar;
  const fmt = yr => (yr < 0 ? `${-yr} ${CAL.before}` : `${yr} ${CAL.after}`).trim();
  const when = e => (e.year != null ? fmt(e.year) : `${fmt(e.start)} – ${fmt(e.end)}`);

  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // One block of named entries. `items` are { name, text, href?, meta? }.
  function section(title, items) {
    const box = make("section", "country-part");
    box.appendChild(make("h3", null, title));
    if (!items.length) {
      box.appendChild(make("p", "country-empty", `[Note: ${title.toLowerCase()} needed.]`));
      return box;
    }
    const list = make("dl");
    for (const it of items) {
      const dt = make("dt");
      if (it.href) {
        const a = make("a", null, it.name);
        a.href = it.href;
        dt.appendChild(a);
      } else {
        dt.textContent = it.name;
      }
      if (it.meta) dt.appendChild(make("span", "country-meta", it.meta));
      list.appendChild(dt);
      if (it.text) list.appendChild(make("dd", null, it.text));
    }
    box.appendChild(list);
    return box;
  }

  // ---- Placeholder map ---------------------------------------------------
  // One island-shaped blob per country, in LANES order, laid out in a grid.
  // Each blob links to that country's panel below.
  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  };

  // Smooth closed blob through points around (cx, cy), with a fixed "random" wobble per seed.
  function blob(cx, cy, rx, ry, seed) {
    let s = seed * 9301 + 49297;
    const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const pts = [];
    const N = 9;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const k = 0.72 + rand() * 0.38;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < N; i++) {
      const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + " Z";
  }

  function drawMap() {
    const box = document.getElementById("map");
    const COLS = 3, CW = 300, CH = 230;
    const rows = Math.ceil(LANES.length / COLS);
    const svg = svgEl("svg", {
      viewBox: `0 0 ${COLS * CW} ${rows * CH}`, role: "img",
      "aria-label": "Placeholder map of the countries. Select a country to jump to it.",
    }, box);
    LANES.forEach((l, i) => {
      const col = i % COLS, row = Math.floor(i / COLS);
      const cx = col * CW + CW / 2, cy = row * CH + CH / 2 - 14;
      const a = svgEl("a", { href: `#c-${l.id}`, class: "map-land", "aria-label": `${l.name}${l.type ? `, ${l.type}` : ""}` }, svg);
      a.style.setProperty("--accent", l.color);
      svgEl("path", { d: blob(cx, cy, CW * 0.42, CH * 0.36, i + 1), class: "map-shape" }, a);
      const name = svgEl("text", { x: cx, y: cy - 2, class: "map-name", "text-anchor": "middle" }, a);
      name.textContent = l.name;
      if (l.type) {
        const t = svgEl("text", { x: cx, y: cy + 22, class: "map-type", "text-anchor": "middle" }, a);
        t.textContent = l.type;
      }
    });
  }
  drawMap();

  // ---- Country panels ----------------------------------------------------
  const root = document.getElementById("countries");
  for (const lane of LANES) {
    const c = COUNTRIES.find(x => x.lane === lane.id) || { cultural: [], facts: [] };
    const card = make("article", "country");
    card.id = `c-${lane.id}`;
    card.style.setProperty("--accent", lane.color);

    if (lane.type) card.appendChild(make("p", "country-type", lane.type));
    card.appendChild(make("h2", null, lane.name));
    card.appendChild(make("p", "country-desc", c.description || "[Note: description needed.]"));

    const people = PEOPLE.filter(p => p.lane === lane.id)
      .map(p => ({ name: p.name, text: p.bio, href: `people.html#p-${p.id}` }));
    const events = EVENTS.filter(e => e.lanes.includes(lane.id))
      .sort((a, b) => (a.year ?? a.start) - (b.year ?? b.start))
      .map(e => ({ name: e.name, text: e.note, meta: when(e) }));

    const grid = make("div", "country-grid");
    const history = section("Historical events", events);
    history.classList.add("country-part-wide");
    grid.append(
      section("Notable people", people),
      section("Cultural notes", c.cultural),
      section("Unique facts", c.facts),
      history,
    );
    card.appendChild(grid);
    root.appendChild(card);
  }
})();
