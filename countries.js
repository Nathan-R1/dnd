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

  // ---- Map ---------------------------------------------------------------
  // Island outlines from MAP (map.js), one path per country, filled in the
  // country's lane colour. Each country links to its panel below.
  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  };

  function drawMap() {
    const box = document.getElementById("map");
    const [vx, vy, vw, vh] = MAP.viewBox || [0, 0, MAP.width, MAP.height];
    const svg = svgEl("svg", {
      viewBox: `${vx} ${vy} ${vw} ${vh}`, role: "img",
      "aria-label": "Map of the islands. Select a country to jump to it.",
    }, box);
    svgEl("rect", { x: vx, y: vy, width: vw, height: vh, rx: 8, class: "map-sea" }, svg);
    const labels = svgEl("g", { class: "map-labels" });
    for (const r of MAP.regions) {
      const l = LANES.find(x => x.id === r.lane);
      if (!l) continue;
      const a = svgEl("a", { href: `#c-${l.id}`, class: r.small ? "map-land map-small" : "map-land", "aria-label": `${l.name}${l.type ? `, ${l.type}` : ""}` }, svg);
      a.style.setProperty("--accent", l.color);
      svgEl("path", { d: r.d, class: "map-shape", "fill-rule": "evenodd" }, a);
      const [x, y] = r.label;
      const t = svgEl("text", { x, y, class: "map-name", "text-anchor": "middle" }, a);
      t.textContent = l.name;
      if (l.type) {
        const tt = svgEl("text", { x, y: y + (r.small ? 16 : 22), class: "map-type", "text-anchor": "middle" }, a);
        tt.textContent = l.type;
      }
    }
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
