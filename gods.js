/* Gods page renderer. All content comes from GODS in data.js. */
(() => {
  "use strict";

  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  const box = document.getElementById("gods");
  GODS.forEach((g, i) => {
    const card = make("article", "card");
    card.id = `g-${g.id}`;
    card.style.setProperty("--accent", "var(--gold)");

    const head = make("div", "card-head");
    const titles = make("div");
    if (g.faction) titles.appendChild(make("p", "god-faction", g.faction));
    titles.appendChild(make("h2", null, g.name));
    if (g.title) titles.appendChild(make("p", "card-role", g.title));
    if (g.alignment) titles.appendChild(make("p", "god-alignment", g.alignment));
    head.append(make("span", "card-num", String(i + 1).padStart(2, "0")), titles);

    card.appendChild(head);
    for (const para of [].concat(g.text).filter(x => !isTBD(x))) card.appendChild(make("p", "card-bio", para));
    if (g.members && g.members.length) {
      const list = make("ul", "god-members");
      for (const m of g.members) {
        const li = make("li");
        li.appendChild(make("strong", null, typeof m === "string" ? m : m.name));
        if (m.title) li.append(` — ${m.title}`);
        if (m.alignment) li.appendChild(make("span", "god-alignment-inline", ` · ${m.alignment}`));
        list.appendChild(li);
      }
      card.appendChild(list);
    }
    if (!isTBD(g.note)) card.appendChild(make("p", "card-role", g.note));
    box.appendChild(card);
  });
  // Pantheons: one section per faction, titled with the faction name.
  const pantheons = document.getElementById("pantheons");
  for (const p of (typeof PANTHEONS !== "undefined" ? PANTHEONS : [])) {
    const sec = make("section", "pantheon");
    sec.id = `f-${p.id}`;
    sec.setAttribute("aria-label", p.name);
    sec.appendChild(make("h2", "pantheon-title", p.name));
    if (p.description) sec.appendChild(make("p", "pantheon-desc", p.description));
    const grid = make("div", "cards pantheon-cards");
    for (const g of p.gods) {
      const card = make("article", "card card-compact");
      card.style.setProperty("--accent", "var(--gold)");
      card.appendChild(make("h3", null, g.name));
      if (g.title) card.appendChild(make("p", "card-role", g.title));
      if (g.alignment) card.appendChild(make("p", "god-alignment", g.alignment));
      grid.appendChild(card);
    }
    sec.appendChild(grid);
    pantheons.appendChild(sec);
  }
})();
