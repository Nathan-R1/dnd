/* Story page renderer. All content comes from STORIES (and PEOPLE, LANES) in data.js. */
(() => {
  "use strict";

  const wanted = new URLSearchParams(location.search).get("story");
  const story = STORIES.find(s => s.id === wanted) || STORIES[0];
  if (!story) return;

  const person = PEOPLE.find(p => p.id === story.person);
  const lane = person && LANES.find(l => l.id === person.lane);
  document.getElementById("story").style.setProperty("--accent", lane ? lane.color : "var(--lapis)");

  const $ = id => document.getElementById(id);
  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  document.title = `${story.title} · ${SITE.name}`;
  $("story-kicker").textContent = story.kicker || "Story";
  $("story-title").textContent = story.title;
  $("story-dek").textContent = story.dek || "";

  // Step-pyramid climb: earliest step at the bottom, widest tier.
  const steps = story.steps || [];
  if (steps.length) {
    const list = $("climb");
    steps.forEach((s, i) => {
      const li = make("li", "climb-step");
      li.style.setProperty("--i", i);
      li.style.setProperty("--n", steps.length);
      li.append(make("span", "climb-label", s.label), make("span", "climb-when", s.when));
      list.appendChild(li);
    });
    $("climb-caption").textContent = story.caption || (person ? `${person.name}'s climb, from the bottom step to the top` : "From the bottom step to the top");
  } else {
    $("climb-figure").remove();
  }

  const body = $("story-body");
  for (const para of story.paragraphs.filter(x => !isTBD(x))) body.appendChild(make("p", null, para));
  if (!body.children.length) body.remove();

  if (person) {
    const a = make("a", null, `Meet ${person.name} on the People page →`);
    a.href = `people.html#p-${person.id}`;
    $("story-more").appendChild(a);
  } else {
    $("story-more").remove();
  }

  if (!isTBD(story.note)) $("story-note").textContent = story.note; else $("story-note").remove();

  // Story picker: one link per story, the current one marked.
  const picker = $("story-picker");
  if (STORIES.length > 1) {
    const label = make("span", "picker-label", "Stories");
    const list = make("ul", "picker-list");
    for (const s of STORIES) {
      const who = PEOPLE.find(p => p.id === s.person);
      const li = make("li");
      const a = make("a", "picker-item");
      a.href = `story.html?story=${encodeURIComponent(s.id)}`;
      if (s === story) a.setAttribute("aria-current", "true");
      if (who) a.appendChild(make("span", "picker-who", who.name));
      a.appendChild(make("span", "picker-title", s.title));
      li.appendChild(a);
      list.appendChild(li);
    }
    picker.append(label, list);

    // Next story (wraps around to the first).
    const next = STORIES[(STORIES.indexOf(story) + 1) % STORIES.length];
    const a = make("a", "next-link");
    a.href = `story.html?story=${encodeURIComponent(next.id)}`;
    a.append(make("span", "next-label", "Next story"), make("span", "next-title", `${next.title} →`));
    $("story-next").appendChild(a);
  } else {
    picker.remove();
    $("story-next").remove();
  }
})();
