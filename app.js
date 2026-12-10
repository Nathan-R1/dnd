/* Timeline renderer. All content comes from data.js. */
(() => {
  "use strict";

  // ---- Tunable constants ------------------------------------------------
  const CFG = {
    SEGMENTS: SITE.timeline.segments, // [{ from, to, px }]: px per year in each stretch
    START: SITE.timeline.segments[0].from,
    END: SITE.timeline.segments[SITE.timeline.segments.length - 1].to,
    MAJOR: SITE.timeline.major,       // labelled tick + grid line every N years
    MINOR: SITE.timeline.minor,       // small tick every N years
    TOP: 40,
    BOTTOM: 90,
    MIN_WIDTH: 720,    // below this the chart scrolls sideways
    SINGLE_EVENTS_MAX: 560, // event column width cap when one country is shown
  };

  // ---- Zoom windows -----------------------------------------------------
  // Where two or more events fall within ZOOM.gap years of each other, that
  // stretch (plus ZOOM.pad years either side) is drawn ZOOM.factor times larger.
  const ZOOM = Object.assign({ gap: 10, factor: 5, pad: 5, tick: 5 }, SITE.timeline.zoom);

  function zoomWindows() {
    const spans = EVENTS
      .map(e => (e.year != null ? [e.year, e.year] : [e.start, e.end]))
      .sort((a, b) => a[0] - b[0]);
    const clusters = [];
    for (const sp of spans) {
      const c = clusters[clusters.length - 1];
      if (c && sp[0] - c.to <= ZOOM.gap) { c.to = Math.max(c.to, sp[1]); c.n++; }
      else clusters.push({ from: sp[0], to: sp[1], n: 1 });
    }
    const wins = [];
    for (const c of clusters) {
      if (c.n < 2) continue;
      const w = { from: Math.max(CFG.START, c.from - ZOOM.pad), to: Math.min(CFG.END, c.to + ZOOM.pad) };
      const last = wins[wins.length - 1];
      if (last && w.from <= last.to) last.to = Math.max(last.to, w.to); else wins.push(w);
    }
    return wins;
  }

  // Split the base segments at the zoom window edges and magnify the pieces inside.
  function withZoom(base, wins) {
    const out = [];
    for (const s of base) {
      const cuts = [s.from, s.to];
      for (const w of wins) for (const v of [w.from, w.to]) if (v > s.from && v < s.to) cuts.push(v);
      cuts.sort((a, b) => a - b);
      for (let i = 0; i < cuts.length - 1; i++) {
        const a = cuts[i], b = cuts[i + 1];
        if (b <= a) continue;
        const zoom = wins.some(w => a >= w.from && b <= w.to);
        out.push({ from: a, to: b, px: zoom ? s.px * ZOOM.factor : s.px, zoom });
      }
    }
    return out;
  }
  CFG.SEGMENTS = withZoom(CFG.SEGMENTS, zoomWindows());

  const NS = "http://www.w3.org/2000/svg";
  const TYPES = [
    { id: "construction", name: "Construction", color: "var(--gold)" },
    { id: "ruler",        name: "Ruler",        color: "var(--lapis)" },
    { id: "battle",       name: "Battle",       color: "var(--red)" },
    { id: "political",    name: "Political",    color: "var(--political)" },
  ];
  const TYPE_COLOR = Object.fromEntries(TYPES.map(t => [t.id, t.color]));
  // Countries that can be timeline columns (placeholders without history are left off).
  // "Major" shows the ones not marked minor; "All" shows every one. The choice is remembered.
  const ALL_TL_LANES = LANES.filter(l => l.timeline !== false);
  let laneSet = "major";
  try { if (localStorage.getItem("tl-lane-set") === "all") laneSet = "all"; } catch (e) { /* storage off */ }
  const lanesFor = set => set === "all" ? ALL_TL_LANES : ALL_TL_LANES.filter(l => !l.minor);
  let TL_LANES = lanesFor(laneSet);
  // Columns currently drawn: every timeline country, or just the one being shown on its own.
  let VIS_LANES = TL_LANES;
  let laneIndex = Object.fromEntries(VIS_LANES.map((l, i) => [l.id, i]));
  const laneById = Object.fromEntries(ALL_TL_LANES.map(l => [l.id, l]));
  const hiddenTypes = new Set();
  // When set, only this country's bars, events and merges/splits are drawn.
  let onlyLane = null;
  const showsLane = id => !onlyLane || id === onlyLane;
  const touchesOnly = lanes => !onlyLane || lanes.includes(onlyLane);
  // Events tagged only with countries outside the current set (Major / All) are left out;
  // events tagged with no country at all always show.
  const inSet = lanes => !lanes.length || lanes.some(id => TL_LANES.some(l => l.id === id));
  const shownEvent = e => inSet(e.lanes || []) && touchesOnly(e.lanes || []);

  const LABEL_FONT = "500 13px Inter, system-ui, sans-serif";
  const DATE_FONT = "400 11px Inter, system-ui, sans-serif";
  const PHASE_FONT = "600 11px Inter, system-ui, sans-serif";
  const ERA_FONT = "600 10px Cinzel, Georgia, serif";

  // ---- Scale ------------------------------------------------------------
  function Y(yr) {
    yr = Math.max(CFG.START, Math.min(CFG.END, yr));
    let y = CFG.TOP;
    for (const s of CFG.SEGMENTS) {
      if (yr <= s.from) break;
      y += (Math.min(yr, s.to) - s.from) * s.px;
    }
    return y;
  }
  const HEIGHT = Y(CFG.END) + CFG.BOTTOM;

  // ---- Formatting (no year 0: negative = before, positive = after) -------
  const CAL = SITE.calendar;
  const fmt = yr => (yr < 0 ? `${-yr} ${CAL.before}` : `${yr} ${CAL.after}`).trim();
  function fmtRange(start, end, approx, continues) {
    const c = approx ? "c. " : "";
    if (end == null) return c + fmt(start);
    if (continues) return `${c}${fmt(start)} – beyond ${fmt(CFG.END)}`;
    if (start < 0 && end < 0) return `${c}${-start}–${-end} ${CAL.before}`.trim();
    if (start > 0 && end > 0) return `${c}${start}–${end} ${CAL.after}`.trim();
    return `${c}${fmt(start)} – ${fmt(end)}`;
  }

  // ---- Helpers -----------------------------------------------------------
  const ctx = document.createElement("canvas").getContext("2d");
  function textW(s, font, spacing = 0) {
    ctx.font = font;
    return ctx.measureText(s).width + spacing * s.length;
  }
  function wrap(text, max, font) {
    const lines = [];
    let cur = "";
    for (const w of text.split(" ")) {
      const t = cur ? `${cur} ${w}` : w;
      if (cur && textW(t, font) > max) { lines.push(cur); cur = w; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  }

  function layout(containerW) {
    // Showing one country: fit the screen (no sideways scrolling) and keep its
    // column right after the event labels instead of at the far edge.
    const single = VIS_LANES.length === 1;
    let W = single ? Math.max(300, containerW) : Math.max(CFG.MIN_WIDTH, containerW);
    const narrow = W < 900;
    const axisW = narrow ? 86 : 120;
    // Narrow country columns leave the event labels as much room as possible.
    const laneW = single ? 64 : Math.max(44, Math.min(72, (W - axisW - 420) / VIS_LANES.length));
    const lanesW = laneW * VIS_LANES.length;
    const eventsX = axisW;
    let eventsW = W - axisW - lanesW;
    if (single && eventsW > CFG.SINGLE_EVENTS_MAX) { eventsW = CFG.SINGLE_EVENTS_MAX; W = axisW + eventsW + lanesW; }
    return {
      W, narrow, axisW, laneW, eventsX, eventsW,
      axisX: axisW - 8,
      eraX: 12,
      lanesX: eventsX + eventsW,
      railX: eventsX + 16,
      markX: eventsX + 36,
      labelX: eventsX + 54,
      labelMax: eventsW - 54 - 18,
    };
  }
  const laneX = (L, id) => L.lanesX + L.laneW * laneIndex[id] + L.laneW * 0.36;

  // ---- Tooltip & focus ---------------------------------------------------
  const tip = document.getElementById("tip");
  let svgRoot = null;

  // The tip follows the pointer while hovering. Moving the pointer into it, or
  // clicking a mark, holds it in place so its Details link can be clicked.
  const tipLink = tip.querySelector(".tip-details");
  const tipMap = tip.querySelector(".tip-map");
  let held = false, hideTimer = 0;

  function showTip(info, ev) {
    clearTimeout(hideTimer);
    held = false;
    tip.classList.remove("held");
    tip.querySelector(".tip-title").textContent = info.title;
    tip.querySelector(".tip-date").textContent = info.date || "";
    tip.querySelector(".tip-meta").textContent = info.meta || "";
    tip.querySelector(".tip-note").textContent = isTBD(info.note) ? "" : info.note;
    tipLink.hidden = !info.href;
    if (info.href) tipLink.href = info.href; else tipLink.removeAttribute("href");
    tipMap.hidden = !info.mapHref;
    if (info.mapHref) tipMap.href = info.mapHref; else tipMap.removeAttribute("href");
    tip.hidden = false;
    moveTip(ev);
  }
  function moveTip(ev) {
    if (tip.hidden || held) return;
    const pad = 14;
    const r = tip.getBoundingClientRect();
    let x = ev.clientX + pad;
    let y = ev.clientY + pad;
    if (x + r.width > window.innerWidth - 8) x = ev.clientX - r.width - pad;
    if (y + r.height > window.innerHeight - 8) y = ev.clientY - r.height - pad;
    tip.style.left = `${Math.max(8, x)}px`;
    tip.style.top = `${Math.max(8, y)}px`;
  }
  function hideTip() { clearTimeout(hideTimer); held = false; tip.classList.remove("held"); tip.hidden = true; }
  function hold() { clearTimeout(hideTimer); held = true; tip.classList.add("held"); }
  tip.addEventListener("mouseenter", hold);
  tip.addEventListener("mouseleave", () => { hideTip(); unfocus(); });
  tip.addEventListener("click", ev => ev.stopPropagation());

  function focus(classes) {
    if (!svgRoot) return;
    unfocus();
    svgRoot.classList.add("focusing");
    svgRoot.querySelectorAll(classes.map(c => `.${c}`).join(","))
      .forEach(n => n.classList.add("active"));
  }
  function unfocus() {
    if (!svgRoot) return;
    svgRoot.classList.remove("focusing");
    svgRoot.querySelectorAll(".active").forEach(n => n.classList.remove("active"));
  }

  function interactive(node, info, classes, onClick) {
    node.addEventListener("mouseenter", ev => { showTip(info, ev); focus(classes); });
    node.addEventListener("mousemove", moveTip);
    node.addEventListener("mouseleave", () => {
      if (held) return;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => { hideTip(); unfocus(); }, info.href || info.mapHref ? 400 : 0);
    });
    node.addEventListener("click", ev => {
      ev.stopPropagation();
      if (onClick) { hideTip(); unfocus(); onClick(); return; }
      showTip(info, ev);
      focus(classes);
      if (info.href || info.mapHref) hold();
    });
  }
  document.addEventListener("click", () => { hideTip(); unfocus(); });
  window.addEventListener("scroll", hideTip, { passive: true });

  // ---- Show one country only ----------------------------------------------
  const onlyBar = document.getElementById("only-bar");
  function showOnly(id) {
    onlyLane = id;
    VIS_LANES = id ? TL_LANES.filter(l => l.id === id) : TL_LANES;
    laneIndex = Object.fromEntries(VIS_LANES.map((l, i) => [l.id, i]));
    onlyBar.innerHTML = "";
    if (id) {
      const lane = laneById[id];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "only-tag";
      btn.title = "Showing only this country. Click to show all.";
      btn.setAttribute("aria-label", `Showing only ${lane.name}. Show all countries`);
      const sw = document.createElement("span");
      sw.className = "swatch";
      sw.style.background = lane.color;
      const name = document.createElement("span");
      name.textContent = `Only ${lane.name}`;
      const x = document.createElement("span");
      x.className = "only-x";
      x.setAttribute("aria-hidden", "true");
      x.textContent = "×";
      btn.append(sw, name, x);
      btn.addEventListener("click", ev => { ev.stopPropagation(); showOnly(null); });
      onlyBar.append(btn);
    }
    onlyBar.hidden = !id;
    render();
    chart.scrollLeft = 0;
    if (colsScroll) colsScroll.scrollLeft = 0;
  }

  // ---- Rendering ---------------------------------------------------------
  const chart = document.getElementById("chart");
  const cols = document.getElementById("lanebar-cols");

  function render() {
    const L = layout(chart.clientWidth);
    chart.innerHTML = "";
    const svg = el("svg", {
      width: L.W, height: HEIGHT, viewBox: `0 0 ${L.W} ${HEIGHT}`,
      role: "img",
      "aria-label": `Vertical timeline of ${SITE.name} from ${fmt(CFG.START)} to ${fmt(CFG.END)}, with lanes for ${TL_LANES.map(l => l.name).join(", ")}.`,
    }, chart);
    svgRoot = svg;

    drawDefs(svg);
    const layer = name => el("g", { class: name }, svg);
    const gBands = layer("bands");
    const gGrid = layer("grid-layer");
    const gAxis = layer("axis");
    const gGuides = layer("guides");
    const gConn = layer("connectors");
    const gPhases = layer("phases");
    const gFlows = layer("flows");
    const gDots = layer("dots");
    const gEvents = layer("events");
    const gLabels = layer("labels");

    drawBands(gBands, L);
    drawAxis(gGrid, gAxis, L);
    drawLanes(gGuides, gPhases, L);
    drawFlows(gFlows, L);
    drawEvents(gConn, gDots, gEvents, gLabels, L);
    drawColumnHeads(L);
    updateCounts();
  }

  function drawDefs(svg) {
    const defs = el("defs", {}, svg);
    for (const l of ALL_TL_LANES) {
      const p = el("pattern", {
        id: `hatch-${l.id}`, width: 6, height: 6,
        patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)",
      }, defs);
      el("rect", { width: 6, height: 6, style: "fill:var(--bg)" }, p);
      el("line", { x1: 0, y1: 0, x2: 0, y2: 6, style: `stroke:${l.color};stroke-width:3` }, p);
    }
    for (const t of TYPES) {
      const m = el("marker", {
        id: `arrow-${t.id}`, viewBox: "0 0 10 10", refX: 8, refY: 5,
        markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse",
      }, defs);
      el("path", { d: "M0,0 L10,5 L0,10 z", style: `fill:${t.color}` }, m);
    }
  }

  function drawBands(g, L) {
    ERAS.forEach((e, i) => {
      const y1 = Y(e.start), y2 = Y(e.end);
      el("rect", { x: 0, y: y1, width: L.W, height: y2 - y1, class: i % 2 ? "band-b" : "band-a" }, g);
      const label = e.name.toUpperCase();
      if (textW(label, ERA_FONT, 1.4) < y2 - y1 - 12) {
        const t = el("text", {
          class: "era-label", "text-anchor": "middle", "dominant-baseline": "middle",
          transform: `translate(${L.eraX},${(y1 + y2) / 2}) rotate(-90)`,
        }, g);
        t.textContent = label;
      }
    });
  }

  function drawAxis(gGrid, gAxis, L) {
    el("line", { x1: L.axisX, x2: L.axisX, y1: CFG.TOP, y2: Y(CFG.END), class: "axis-line" }, gAxis);

    for (let yr = CFG.START; yr <= CFG.END; yr += CFG.MINOR) {
      const y = Y(yr);
      const major = yr % CFG.MAJOR === 0;
      if (major) el("line", { x1: L.axisX, x2: L.W, y1: y, y2: y, class: "grid" }, gGrid);
      el("line", { x1: L.axisX - (major ? 10 : 5), x2: L.axisX, y1: y, y2: y, class: major ? "tick major" : "tick" }, gAxis);
      if (major || yr === CFG.END) {
        const t = el("text", {
          x: L.axisX - 14, y, class: "tick-label", "text-anchor": "end", "dominant-baseline": "middle",
        }, gAxis);
        t.textContent = yr === 0 ? CAL.zero : fmt(yr);
      }
    }

    // Zoom windows: a faint band, plus a labelled tick every ZOOM.tick years
    for (const s of CFG.SEGMENTS) {
      if (!s.zoom) continue;
      el("rect", { x: L.axisX, y: Y(s.from), width: L.W - L.axisX, height: Y(s.to) - Y(s.from), class: "zoom-band" }, gGrid);
      for (let yr = Math.ceil(s.from / ZOOM.tick) * ZOOM.tick; yr <= s.to; yr += ZOOM.tick) {
        if (yr % CFG.MAJOR === 0) continue; // already labelled
        const y = Y(yr);
        if (yr % CFG.MINOR !== 0) el("line", { x1: L.axisX - 5, x2: L.axisX, y1: y, y2: y, class: "tick" }, gAxis);
        const t = el("text", { x: L.axisX - 14, y, class: "tick-label zoom-tick", "text-anchor": "end", "dominant-baseline": "middle" }, gAxis);
        t.textContent = fmt(yr);
      }
    }

    // Scale break markers wherever the px-per-year changes between segments.
    // Zoom edges get the mark only; the band and the legend explain them.
    CFG.SEGMENTS.forEach((s, i) => {
      const prev = CFG.SEGMENTS[i - 1];
      if (!prev || prev.px === s.px) return;
      const yb = Y(s.from);
      const zoomEdge = s.zoom || prev.zoom;
      el("line", { x1: L.axisX, x2: L.W, y1: yb, y2: yb, class: "break-line" }, gGrid);
      el("rect", { x: L.axisX - 7, y: yb - 5, width: 14, height: 10, class: "break-cover" }, gAxis);
      el("line", { x1: L.axisX - 7, y1: yb - 1, x2: L.axisX + 7, y2: yb - 6, class: "break-mark" }, gAxis);
      el("line", { x1: L.axisX - 7, y1: yb + 6, x2: L.axisX + 7, y2: yb + 1, class: "break-mark" }, gAxis);
      if (zoomEdge) return;
      const ratio = Math.round(Math.max(s.px, prev.px) / Math.min(s.px, prev.px));
      const t = el("text", { x: L.eventsX + 8, y: yb + 16, class: "break-label" }, gAxis);
      t.textContent = s.px < prev.px
        ? `↓ compressed scale: ${ratio}× less detail`
        : `↓ scale changes: ${ratio}× more detail`;
    });
  }

  function drawLanes(gGuides, gPhases, L) {
    for (const l of TL_LANES) {
      if (!showsLane(l.id)) continue;
      const x = laneX(L, l.id);
      el("line", { x1: x, x2: x, y1: CFG.TOP, y2: Y(CFG.END), class: `guide dim lane-${l.id}` }, gGuides);
    }
    for (const p of PHASES) {
      if (!(p.lane in laneIndex)) continue; // only countries with a column drawn
      const lane = laneById[p.lane];
      const x = laneX(L, p.lane);
      const y1 = Y(p.start) + 1;
      const y2 = Y(p.end) - 1;
      const h = Math.max(3, y2 - y1);
      const grp = el("g", { class: `phase dim lane-${p.lane}` }, gPhases);
      const fill = p.style === "hatched" ? `url(#hatch-${p.lane})` : lane.color;
      el("rect", {
        x: x - 6, y: y1, width: 12, height: h, rx: 3,
        class: p.style === "faded" ? "bar faded" : "bar",
        style: `fill:${fill};stroke:${lane.color}`,
      }, grp);
      if (p.continues) {
        el("path", { d: `M${x - 8},${y2 + 4} L${x + 8},${y2 + 4} L${x},${y2 + 16} Z`, style: `fill:${lane.color}` }, grp);
      }
      if (textW(p.name, PHASE_FONT) < h - 12 && L.laneW >= 50) {
        const t = el("text", {
          class: "phase-label", "text-anchor": "middle",
          transform: `translate(${x + 10},${(y1 + y2) / 2}) rotate(90)`,
        }, grp);
        t.textContent = p.name;
      }
      const hit = el("rect", { x: x - 10, y: y1, width: Math.min(L.laneW - 6, 34), height: h, class: "hit" }, grp);
      interactive(hit, {
        title: p.name,
        date: fmtRange(p.start, p.end, p.approx, p.continues),
        meta: laneNameAt(p.lane, p.start) + (p.style === "hatched" ? " · under foreign rule" : ""),
        note: p.note,
      }, [`lane-${p.lane}`, `touch-${p.lane}`], () => showOnly(onlyLane === p.lane ? null : p.lane));
    }
  }

  function drawFlows(g, L) {
    for (const f of FLOWS) {
      if (![...f.from, ...f.to].every(id => id in laneIndex)) continue; // both columns must be drawn
      const yy = Y(f.year);
      for (const a of f.from) {
        for (const b of f.to) {
          const xa = laneX(L, a), xb = laneX(L, b);
          const d = `M${xa},${yy - 22} C${xa},${yy} ${xb},${yy} ${xb},${yy + 22}`;
          const grp = el("g", { class: `flow dim lane-${a} lane-${b}` }, g);
          el("path", { d, class: "flow-curve", style: `stroke:${laneById[a].color}` }, grp);
          const hit = el("path", { d, class: "flow-hit" }, grp);
          interactive(hit, {
            title: f.label,
            date: fmtRange(f.year, null, f.year < -1000),
            meta: `${f.from.map(id => laneById[id].name).join(" + ")} → ${f.to.map(id => laneById[id].name).join(" + ")}`,
          }, [`lane-${a}`, `lane-${b}`]);
        }
      }
    }
  }

  function drawMarker(g, type, x, y) {
    const c = TYPE_COLOR[type];
    switch (type) {
      case "construction":
        el("path", { d: `M${x},${y - 7} L${x + 7.5},${y + 5} L${x - 7.5},${y + 5} Z`, style: `fill:${c};stroke:var(--bg);stroke-width:1.5` }, g);
        break;
      case "ruler":
        el("circle", { cx: x, cy: y, r: 5.5, style: `fill:${c};stroke:var(--bg);stroke-width:1.5` }, g);
        break;
      case "battle":
        el("circle", { cx: x, cy: y, r: 8, style: "fill:var(--bg)" }, g);
        el("path", { d: `M${x - 5},${y - 5} L${x + 5},${y + 5} M${x + 5},${y - 5} L${x - 5},${y + 5}`, style: `stroke:${c};stroke-width:2.6;stroke-linecap:round` }, g);
        break;
      default:
        el("path", { d: `M${x},${y - 7} L${x + 6.5},${y} L${x},${y + 7} L${x - 6.5},${y} Z`, style: `fill:${c};stroke:var(--bg);stroke-width:1.5` }, g);
    }
  }

  function drawEvents(gConn, gDots, gEvents, gLabels, L) {
    const items = EVENTS
      .map((e, i) => ({ e, i, yr: e.year ?? e.start }))
      .filter(({ e }) => !hiddenTypes.has(e.type) && shownEvent(e))
      .sort((a, b) => a.yr - b.yr);

    let lastBottom = -Infinity;
    for (const { e, i, yr } of items) {
      const y = Y(yr);
      const lanes = e.lanes || [];
      const cls = `dim ev-${i} ${lanes.map(l => `touch-${l}`).join(" ")}`;
      const color = TYPE_COLOR[e.type];
      const focusClasses = [`ev-${i}`, ...lanes.map(l => `lane-${l}`)];
      const info = {
        title: e.name,
        date: e.end != null ? fmtRange(e.start, e.end, e.approx) : fmtRange(e.year, null, e.approx),
        meta: [TYPES.find(t => t.id === e.type).name, ...lanes.map(l => laneNameAt(l, yr))].join(" · "),
        note: e.note,
        href: e.story ? `story.html?story=${encodeURIComponent(e.story)}` : null,
        mapHref: `countries.html?year=${yr}#map-section`,
      };

      // Connectors across to the kingdom lanes (only those with a column drawn)
      const drawn = lanes.filter(l => l in laneIndex);
      if (drawn.length) {
        const xs = drawn.map(l => laneX(L, l));
        el("line", { x1: L.markX + 10, x2: L.lanesX, y1: y, y2: y, class: `${cls} conn-dotted` }, gConn);
        el("line", { x1: L.lanesX, x2: Math.max(...xs), y1: y, y2: y, class: `${cls} conn`, style: `stroke:${color}` }, gConn);
        if (e.flow && e.flow.from in laneIndex && e.flow.to in laneIndex) {
          const xa = laneX(L, e.flow.from), xb = laneX(L, e.flow.to);
          const dir = Math.sign(xb - xa);
          el("line", {
            x1: xa + (e.flow.both ? dir * 7 : 0), x2: xb - dir * 7, y1: y, y2: y,
            class: `${cls} flow-arrow`, style: `stroke:${color}`,
            "marker-end": `url(#arrow-${e.type})`,
            "marker-start": e.flow.both ? `url(#arrow-${e.type})` : null,
          }, gConn);
        }
        for (const l of drawn) {
          el("circle", { cx: laneX(L, l), cy: y, r: 4.5, class: `${cls} lane-dot`, style: `fill:${laneById[l].color}` }, gDots);
        }
      }

      // Marker (and reign bar for rulers with a range)
      const mg = el("g", { class: cls }, gEvents);
      if (e.end != null) {
        const y2 = Y(e.end);
        el("rect", { x: L.railX - 3, y, width: 6, height: Math.max(4, y2 - y), rx: 3, class: "reign-bar", style: `fill:${color}` }, mg);
        el("line", { x1: L.railX, x2: L.markX - 5, y1: y, y2: y, class: "reign-link" }, mg);
      }
      drawMarker(mg, e.type, L.markX, y);
      interactive(el("circle", { cx: L.markX, cy: y, r: 12, class: "marker-hit" }, mg), info, focusClasses);

      // Label with collision avoidance (shift down if needed)
      const dateStr = info.date;
      const nameLines = wrap(e.name, L.labelMax, LABEL_FONT);
      const last = nameLines[nameLines.length - 1];
      const dateInline = textW(last, LABEL_FONT) + 8 + textW(dateStr, DATE_FONT) <= L.labelMax;
      const lineCount = nameLines.length + (dateInline ? 0 : 1);
      const h = lineCount * 16;
      const natural = y - 10;
      const top = Math.max(natural, lastBottom + 3);
      lastBottom = top + h;

      const lg = el("g", { class: `${cls} event-label` }, gLabels);
      if (top - natural > 3) {
        el("polyline", {
          points: `${L.markX + 9},${y} ${L.labelX - 10},${top + 8} ${L.labelX - 4},${top + 8}`,
          class: "leader",
        }, lg);
      }
      const maxW = Math.max(...nameLines.map(s => textW(s, LABEL_FONT)), dateInline ? 0 : textW(dateStr, DATE_FONT));
      el("rect", { x: L.labelX - 2, y: top, width: maxW + (dateInline ? textW(dateStr, DATE_FONT) + 12 : 6), height: h, class: "label-hit" }, lg);
      const t = el("text", { x: L.labelX, y: top + 12 }, lg);
      nameLines.forEach((s, k) => {
        const ts = el("tspan", { x: L.labelX, dy: k === 0 ? 0 : 16 }, t);
        ts.textContent = s;
      });
      const ds = el("tspan", dateInline ? { class: "date", dx: 8 } : { class: "date", x: L.labelX, dy: 16 }, t);
      ds.textContent = dateStr;
      interactive(lg, info, focusClasses);
    }
  }

  function drawColumnHeads(L) {
    cols.innerHTML = "";
    cols.style.width = `${L.W}px`;
    const head = (text, left, extra, tag = "div") => {
      const d = document.createElement(tag);
      d.className = `col-head ${extra || ""}`;
      d.style.left = `${left}px`;
      d.textContent = text;
      cols.appendChild(d);
      return d;
    };
    head("Year", 0);
    head("Events", L.markX - 12);
    for (const l of VIS_LANES) {
      const x = laneX(L, l.id);
      const d = head("", 0, "lane-head", "a");
      d.href = `countries.html#c-${l.id}`;
      d.title = `${l.name}${l.type ? ` (${l.type})` : ""}: see it on the Countries page`;
      const sw = document.createElement("span");
      sw.className = "swatch";
      sw.style.background = l.color;
      const name = document.createElement("span");
      name.textContent = L.laneW < 80 ? l.short : l.name;
      d.append(sw, name);
      d.style.width = `${L.laneW}px`;
      d.style.left = `${x - L.laneW / 2}px`;
      d.style.whiteSpace = "normal";
    }
  }

  // On narrow screens the chart scrolls sideways. The column headings sit in their own
  // scroll strip, kept in step with the chart whichever one is swiped.
  const colsScroll = document.getElementById("lanebar-scroll");
  let syncing = null;
  const sync = (from, to) => () => {
    if (syncing && syncing !== from) return;
    syncing = from;
    to.scrollLeft = from.scrollLeft;
    requestAnimationFrame(() => { syncing = null; });
  };
  chart.addEventListener("scroll", sync(chart, colsScroll), { passive: true });
  colsScroll.addEventListener("scroll", sync(colsScroll, chart), { passive: true });

  // ---- Controls ----------------------------------------------------------
  // Event-type chips: click toggles a type; double-click shows only that type
  // (double-click it again to bring them all back). Each shows how many events it has.
  const typeButtons = {};
  function setTypes(hidden) {
    hiddenTypes.clear();
    hidden.forEach(id => hiddenTypes.add(id));
    for (const t of TYPES) typeButtons[t.id].setAttribute("aria-pressed", String(!hiddenTypes.has(t.id)));
    render();
  }
  function buildLegend() {
    const box = document.getElementById("type-legend");
    for (const t of TYPES) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "type-toggle";
      b.setAttribute("aria-pressed", "true");
      b.title = `${t.name}: click to show or hide, double-click to show only ${t.name.toLowerCase()} events`;
      const s = el("svg", { width: 16, height: 16, viewBox: "0 0 16 16", "aria-hidden": "true" });
      drawMarker(s, t.id, 8, 8.5);
      const label = document.createElement("span");
      label.className = "type-name";
      label.textContent = t.name;
      const count = document.createElement("span");
      count.className = "type-count";
      b.append(s, label, count);
      b.addEventListener("click", ev => {
        ev.stopPropagation();
        const hidden = new Set(hiddenTypes);
        if (hidden.has(t.id)) hidden.delete(t.id); else hidden.add(t.id);
        setTypes(hidden);
      });
      b.addEventListener("dblclick", ev => {
        ev.stopPropagation();
        const others = TYPES.filter(o => o.id !== t.id).map(o => o.id);
        const solo = others.every(id => hiddenTypes.has(id)) && !hiddenTypes.has(t.id);
        // The two clicks before a double-click toggled it off and on again, so start from the state before them.
        setTypes(solo ? [] : others);
      });
      typeButtons[t.id] = b;
      box.appendChild(b);
    }
  }
  // Counts follow the country filters, so "Battle 3" means three battles in what's shown.
  function updateCounts() {
    for (const t of TYPES) {
      const n = EVENTS.filter(e => e.type === t.id && shownEvent(e)).length;
      const b = typeButtons[t.id];
      b.querySelector(".type-count").textContent = n;
      b.setAttribute("aria-label", `${t.name}, ${n} event${n === 1 ? "" : "s"}`);
    }
  }

  // Major / All countries switch.
  function buildLaneSet() {
    const seg = document.getElementById("lane-set");
    const btns = [...seg.querySelectorAll("button")];
    const sync = () => btns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.set === laneSet)));
    sync();
    btns.forEach(b => b.addEventListener("click", ev => {
      ev.stopPropagation();
      if (b.dataset.set === laneSet) return;
      laneSet = b.dataset.set;
      try { localStorage.setItem("tl-lane-set", laneSet); } catch (e) { /* storage off */ }
      TL_LANES = lanesFor(laneSet);
      sync();
      // Keep a single-country view only if that country is still in the set.
      showOnly(onlyLane && TL_LANES.some(l => l.id === onlyLane) ? onlyLane : null);
    }));
  }

  // Key: the "how to read the chart" panel, opened from the toolbar.
  function buildKey() {
    const btn = document.getElementById("key-btn");
    const panel = document.getElementById("key-panel");
    const set = open => { panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", ev => { ev.stopPropagation(); set(panel.hidden); });
    panel.addEventListener("click", ev => ev.stopPropagation());
    document.addEventListener("click", () => set(false));
    document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !panel.hidden) { set(false); btn.focus(); } });
  }

  function buildJump() {
    const sel = document.getElementById("jump");
    const first = document.createElement("option");
    first.textContent = "Jump to…";
    first.value = "";
    sel.appendChild(first);
    ERAS.forEach((e, i) => {
      const o = document.createElement("option");
      o.value = String(i);
      o.textContent = `${e.name} (${fmtRange(e.start, e.end, false)})`;
      sel.appendChild(o);
    });
    sel.addEventListener("change", () => {
      if (sel.value === "") return;
      const era = ERAS[Number(sel.value)];
      const barH = document.getElementById("lanebar").getBoundingClientRect().height;
      const top = chart.getBoundingClientRect().top + window.scrollY + Y(era.start) - barH - 12;
      window.scrollTo({ top, behavior: "smooth" });
    });
  }

  // ---- Boot --------------------------------------------------------------
  buildLegend();
  buildLaneSet();
  buildKey();
  buildJump();

  let lastW = 0;
  let timer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (chart.clientWidth !== lastW) { lastW = chart.clientWidth; render(); }
    }, 120);
  });

  const start = () => { lastW = chart.clientWidth; render(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
