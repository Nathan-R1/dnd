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
    if (isTBD(items)) return null; // nothing written yet: hide the section
    const box = make("section", "country-part");
    box.appendChild(make("h3", null, title));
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
      if (!isTBD(it.text)) list.appendChild(make("dd", null, it.text));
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

  // ---- Map at a given year ----------------------------------------------------
  const TL = SITE.timeline.segments;
  const YEAR_MIN = TL[0].from, YEAR_MAX = TL[TL.length - 1].to; // YEAR_MAX is the present day
  const laneOf = id => LANES.find(l => l.id === id);
  // A country's name in year y (e.g. Toro was called Toroh before 1750).
  const formerAt = (id, y) => (laneOf(id).formerly || []).find(f => y < f.until);
  const nameAt = (id, y) => { const f = formerAt(id, y); return f ? f.name : laneOf(id).name; };
  const typeAt = (id, y) => { const f = formerAt(id, y); return f && f.type ? f.type : (laneOf(id).type || ""); };
  const phaseAt = (id, y) => PHASES.find(p => p.lane === id && p.start <= y && (y < p.end || (y === p.end && p.end === YEAR_MAX)));
  const hasHistory = id => PHASES.some(p => p.lane === id);
  const existsAt = (id, y) => !hasHistory(id) || !!phaseAt(id, y);

  // Who holds a country's islands in year y, and what to write under its name.
  function stateAt(id, y) {
    const l = laneOf(id);
    // A period that runs to the present day includes the present day itself.
    const ctl = (typeof CONTROL !== "undefined" ? CONTROL : []).find(c => c.lane === id && c.start <= y && (y < c.end || (y === c.end && c.end === YEAR_MAX)));
    if (ctl && ctl.by === null) return { owner: null, sub: "" }; // no one owns it in this period
    // Absorbed: the land simply belongs to whoever holds `by` that year (follows chains, e.g. part of Avia while Avia is under Toro).
    if (ctl && ctl.absorbed) {
      const host = stateAt(ctl.by, y);
      // `as` on an absorbed period shows just a caption (e.g. "Tezhous rule") with no country name.
      if (host.owner) return { owner: host.owner, sub: ctl.as || "", absorbed: true };
    }
    if (ctl && !ctl.absorbed && hasHistory(ctl.by) && existsAt(ctl.by, y)) {
      return { owner: ctl.by, sub: ctl.as || `${nameAt(ctl.by, y)} rule`, absorbed: !!ctl.absorbed };
    }
    if (l.hidden) return { owner: null, sub: "" }; // a piece of another country's land: unclaimed when no one holds it
    if (!hasHistory(id)) return { owner: id, sub: typeAt(id, y) };
    const p = phaseAt(id, y);
    if (!p) return { owner: null, sub: "" };
    // Bars named after the country itself (e.g. "Toroh", "Toro") show the government type instead.
    const own = p.name === l.name || p.name === nameAt(id, y);
    return { owner: id, sub: !own && !/^\[Note/.test(p.name) ? p.name : typeAt(id, y) };
  }

  let mapYear = YEAR_MAX;
  const yearRanges = [], yearOutputs = [];
  const mapSvgs = [];
  function paintLand(a) {
    const id = a.getAttribute("data-lane"), st = stateAt(id, mapYear), l = laneOf(id);
    a.style.setProperty("--accent", st.owner ? laneOf(st.owner).color : "var(--unclaimed)");
    a.classList.toggle("map-unclaimed", !st.owner);
    a.classList.toggle("map-absorbed", !!st.absorbed);
    a.classList.toggle("map-caption-only", !!st.absorbed && !!st.sub);
    if (a.subText) a.subText.textContent = st.sub;
    if (a.nameText) a.nameText.textContent = nameAt(id, mapYear);
    // An absorbed country is just part of its owner: link and describe the owner instead.
    const shown = st.absorbed ? laneOf(st.owner) : l;
    a.setAttribute("href", `#c-${shown.id}`);
    const nm = nameAt(id, mapYear);
    a.setAttribute("aria-label", st.owner ? (st.absorbed ? nameAt(shown.id, mapYear) : `${nm}${st.sub ? `, ${st.sub}` : ""}`) : `${nm}, not yet founded`);
  }
  function setYear(y, updateUrl) {
    mapYear = Math.max(YEAR_MIN, Math.min(YEAR_MAX, Math.round(y)));
    // Keep every year control in step (the page one and the full-screen one).
    const label = String(mapYear);
    for (const r of yearRanges) r.value = mapYear;
    for (const o of yearOutputs) o.textContent = label;
    for (const s of mapSvgs) for (const a of s.lands) paintLand(a);
    if (updateUrl && history.replaceState) {
      const url = mapYear === YEAR_MAX ? location.pathname : `${location.pathname}?year=${mapYear}`;
      history.replaceState(null, "", url + location.hash);
    }
  }

  // Build one map SVG (used both in the page and in the full-screen viewer).
  function buildMapSvg(parent) {
    const [vx, vy, vw, vh] = MAP.viewBox || [0, 0, MAP.width, MAP.height];
    const svg = svgEl("svg", {
      viewBox: `${vx} ${vy} ${vw} ${vh}`, role: "img",
      "aria-label": "Map of the islands. Select a country to jump to it.",
    }, parent);
    svgEl("rect", { x: vx - 2000, y: vy - 2000, width: vw + 4000, height: vh + 4000, class: "map-sea" }, svg);
    const lands = [];
    for (const r of MAP.regions) {
      const l = LANES.find(x => x.id === r.lane);
      if (!l) continue;
      const a = svgEl("a", { href: `#c-${l.id}`, class: r.small ? "map-land map-small" : "map-land", "data-lane": l.id, "aria-label": `${l.name}${l.type ? `, ${l.type}` : ""}` }, svg);
      lands.push(a);
      a.style.setProperty("--accent", l.color);
      svgEl("path", { d: r.d, class: "map-shape", "fill-rule": "evenodd" }, a);
      if (!r.label) continue; // hidden part of another country: no label
      const [x, y] = r.label;
      const t = svgEl("text", { x, y, class: "map-name", "text-anchor": "middle" }, a);
      t.textContent = l.name;
      a.nameText = t;
      const tt = svgEl("text", { x, y: y + (r.small ? 16 : 22), class: "map-type", "text-anchor": "middle" }, a);
      tt.textContent = l.type || "";
      a.subText = tt;
    }
    svg.lands = lands;
    mapSvgs.push(svg);
    for (const land of lands) paintLand(land);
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
    // Year control along the bottom, in step with the one on the page.
    const yearBar = make("div", "map-viewer-year");
    const yl = make("label", null, "Year");
    yl.setAttribute("for", "map-viewer-year-range");
    const yr = make("input");
    yr.type = "range"; yr.id = "map-viewer-year-range"; yr.step = 1; yr.min = YEAR_MIN; yr.max = YEAR_MAX; yr.value = mapYear;
    yr.addEventListener("input", () => setYear(+yr.value, true));
    for (const t of ["pointerdown", "touchstart"]) yr.addEventListener(t, ev => ev.stopPropagation(), { passive: true });
    const yo = make("output", "map-viewer-year-out");
    const now = make("button", "map-viewer-btn", "Present day");
    now.type = "button";
    now.addEventListener("click", ev => { ev.stopPropagation(); setYear(YEAR_MAX, true); });
    yearBar.append(yl, yr, yo, now);
    yearRanges.push(yr); yearOutputs.push(yo);
    yo.textContent = String(mapYear);
    const hint = make("p", "map-viewer-hint", "Drag to move · pinch, scroll or double-tap to zoom · slide the year · tap a country to read about it");
    viewer.append(stage, bar, yearBar, hint);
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

  // Year control: slider + "Present day"; ?year=NNNN in the URL opens the map at that year.
  (function initYear() {
    const range = document.getElementById("map-year-range");
    if (range) yearRanges.push(range);
    const out = document.getElementById("map-year-out");
    if (out) yearOutputs.push(out);
    if (range) {
      range.min = YEAR_MIN; range.max = YEAR_MAX;
      range.addEventListener("input", () => setYear(+range.value, true));
    }
    const now = document.getElementById("map-year-now");
    if (now) now.addEventListener("click", () => setYear(YEAR_MAX, true));
    const q = new URLSearchParams(location.search).get("year");
    setYear(q && !isNaN(+q) ? +q : YEAR_MAX, false);
  })();

  // ---- Country panels ----------------------------------------------------
  const root = document.getElementById("countries");
  for (const lane of LANES.filter(l => !l.hidden)) {
    const c = COUNTRIES.find(x => x.lane === lane.id) || { cultural: [], facts: [] };
    const card = make("article", "country");
    card.id = `c-${lane.id}`;
    card.style.setProperty("--accent", lane.color);

    if (lane.type) card.appendChild(make("p", "country-type", lane.type));
    card.appendChild(make("h2", null, lane.name));
    if (!isTBD(c.description)) card.appendChild(make("p", "country-desc", c.description));

    const people = PEOPLE.filter(p => p.lane === lane.id)
      .map(p => ({ name: p.name, text: p.bio, href: `people.html#p-${p.id}` }));
    const events = EVENTS.filter(e => e.lanes.includes(lane.id))
      .sort((a, b) => (a.year ?? a.start) - (b.year ?? b.start))
      .map(e => ({ name: e.name, text: e.note, meta: when(e) }))
      .concat((c.history || []).map(h => ({ name: h.name, text: h.text || "", meta: h.when || "" })));

    const grid = make("div", "country-grid");
    const history = section("Historical events", events);
    if (history) history.classList.add("country-part-wide");
    const parts = [
      section("Notable people", people),
      section("Cities", c.cities),
      section("Cultural notes", c.cultural),
      section("Unique facts", c.facts),
      history,
    ].filter(Boolean);
    grid.append(...parts);
    card.appendChild(grid);
    root.appendChild(card);
  }
})();
