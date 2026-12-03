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

  // Build one map SVG (used both in the page and in the full-screen viewer).
  function buildMapSvg(parent) {
    const [vx, vy, vw, vh] = MAP.viewBox || [0, 0, MAP.width, MAP.height];
    const svg = svgEl("svg", {
      viewBox: `${vx} ${vy} ${vw} ${vh}`, role: "img",
      "aria-label": "Map of the islands. Select a country to jump to it.",
    }, parent);
    svgEl("rect", { x: vx - 2000, y: vy - 2000, width: vw + 4000, height: vh + 4000, class: "map-sea" }, svg);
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
    return svg;
  }

  function drawMap() {
    const box = document.getElementById("map");
    buildMapSvg(box);
    const btn = make("button", "map-zoom-btn", "⤢ Zoom");
    btn.type = "button";
    btn.setAttribute("aria-label", "Open the map full screen to move around and zoom");
    btn.addEventListener("click", openViewer);
    box.appendChild(btn);
  }

  // ---- Full-screen map viewer: drag to move, pinch / wheel / double-tap / buttons to zoom ----
  const BASE = MAP.viewBox || [0, 0, MAP.width, MAP.height];
  const MAX_ZOOM = 12;
  let viewer = null, vsvg = null, view = null;

  function setView() { vsvg.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`); }
  function resetView() { view = { x: BASE[0], y: BASE[1], w: BASE[2], h: BASE[3] }; setView(); }

  // Screen point -> map coordinates (accounts for letterboxing).
  function toMap(cx, cy) {
    const r = vsvg.getBoundingClientRect();
    const k = Math.max(view.w / r.width, view.h / r.height);
    const ox = (r.width - view.w / k) / 2, oy = (r.height - view.h / k) / 2;
    return { x: view.x + (cx - r.left - ox) * k, y: view.y + (cy - r.top - oy) * k, k };
  }
  function zoomAt(cx, cy, factor) {
    const minW = BASE[2] / MAX_ZOOM, maxW = BASE[2];
    const w = Math.min(maxW, Math.max(minW, view.w / factor));
    const f = view.w / w;
    if (f === 1) return;
    const p = toMap(cx, cy);
    view = { x: p.x - (p.x - view.x) / f, y: p.y - (p.y - view.y) / f, w, h: view.h / f };
    clampView(); setView();
  }
  function panBy(dx, dy) {
    const r = vsvg.getBoundingClientRect();
    const k = Math.max(view.w / r.width, view.h / r.height);
    view.x -= dx * k; view.y -= dy * k;
    clampView(); setView();
  }
  // Keep at least part of the map on screen.
  function clampView() {
    const mx = view.w * 0.5, my = view.h * 0.5;
    view.x = Math.min(BASE[0] + BASE[2] - mx, Math.max(BASE[0] - view.w + mx, view.x));
    view.y = Math.min(BASE[1] + BASE[3] - my, Math.max(BASE[1] - view.h + my, view.y));
  }
  const centre = () => { const r = vsvg.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  function buildViewer() {
    viewer = make("div", "map-viewer");
    viewer.hidden = true;
    viewer.setAttribute("role", "dialog");
    viewer.setAttribute("aria-label", "Map, full screen");
    const stage = make("div", "map-viewer-stage");
    vsvg = buildMapSvg(stage);
    vsvg.setAttribute("preserveAspectRatio", "xMidYMid meet");

    const bar = make("div", "map-viewer-bar");
    const button = (label, aria, fn) => {
      const b = make("button", "map-viewer-btn", label);
      b.type = "button"; b.setAttribute("aria-label", aria);
      b.addEventListener("click", ev => { ev.stopPropagation(); fn(); });
      bar.appendChild(b);
      return b;
    };
    button("+", "Zoom in", () => zoomAt(...centre(), 1.6));
    button("−", "Zoom out", () => zoomAt(...centre(), 1 / 1.6));
    button("Reset", "Show the whole map", resetView);
    const closeBtn = button("✕ Close", "Close the full-screen map", closeViewer);
    const hint = make("p", "map-viewer-hint", "Drag to move · pinch, scroll or double-tap to zoom · tap a country to read about it");
    viewer.append(stage, bar, hint);
    document.body.appendChild(viewer);

    // Pointer handling: one pointer pans, two pointers pinch-zoom (works for touch, pen and mouse).
    const pts = new Map();
    let moved = 0, lastPinch = null;
    vsvg.addEventListener("pointerdown", ev => {
      vsvg.setPointerCapture(ev.pointerId);
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pts.size === 1) moved = 0;
      lastPinch = null;
    });
    vsvg.addEventListener("pointermove", ev => {
      const prev = pts.get(ev.pointerId);
      if (!prev) return;
      const cur = { x: ev.clientX, y: ev.clientY };
      if (pts.size === 1) {
        moved += Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y);
        panBy(cur.x - prev.x, cur.y - prev.y);
      } else if (pts.size === 2) {
        pts.set(ev.pointerId, cur);
        const [a, b] = [...pts.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y), mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        if (lastPinch) {
          zoomAt(mid.x, mid.y, dist / lastPinch.dist);
          panBy(mid.x - lastPinch.mid.x, mid.y - lastPinch.mid.y);
        }
        lastPinch = { dist, mid };
        moved += 10;
        return;
      }
      pts.set(ev.pointerId, cur);
    });
    const up = ev => { pts.delete(ev.pointerId); lastPinch = null; };
    vsvg.addEventListener("pointerup", up);
    vsvg.addEventListener("pointercancel", up);
    vsvg.addEventListener("wheel", ev => {
      ev.preventDefault();
      zoomAt(ev.clientX, ev.clientY, Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.05 : 0.0015)));
    }, { passive: false });
    vsvg.addEventListener("dblclick", ev => { ev.preventDefault(); zoomAt(ev.clientX, ev.clientY, 2); });

    // A tap on a country (not a drag) closes the viewer and jumps to that country.
    vsvg.addEventListener("click", ev => {
      const link = ev.target.closest && ev.target.closest("a");
      ev.preventDefault();
      if (!link || moved > 8) return;
      const href = link.getAttribute("href");
      closeViewer();
      setTimeout(() => { location.hash = href; }, 50);
    });

    document.addEventListener("keydown", ev => {
      if (viewer.hidden) return;
      if (ev.key === "Escape") closeViewer();
      else if (ev.key === "+" || ev.key === "=") zoomAt(...centre(), 1.6);
      else if (ev.key === "-") zoomAt(...centre(), 1 / 1.6);
    });
    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && !viewer.hidden) closeViewer();
    });
    viewer.closeBtn = closeBtn;
  }

  function openViewer() {
    if (!viewer) buildViewer();
    viewer.hidden = false;
    document.body.classList.add("map-viewer-open");
    resetView();
    if (viewer.requestFullscreen) viewer.requestFullscreen().catch(() => {});
    viewer.closeBtn.focus({ preventScroll: true });
  }
  function closeViewer() {
    if (!viewer || viewer.hidden) return;
    viewer.hidden = true;
    document.body.classList.remove("map-viewer-open");
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    const btn = document.querySelector(".map-zoom-btn");
    if (btn) btn.focus({ preventScroll: true });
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
