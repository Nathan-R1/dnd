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
    grid.append(
      section("Notable people", people),
      section("Historical events", events),
      section("Cultural notes", c.cultural),
      section("Unique facts", c.facts),
    );
    card.appendChild(grid);
    root.appendChild(card);
  }
})();
