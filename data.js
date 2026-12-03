// All content for the site lives in this file.
// Text is copied exactly from the setting notes. Anything in [Note: …] marks where more text is needed.
// Years are signed integers. There is no year 0. Every year here is a placeholder.

const SITE = {
  name: "Elvish colonies",
  // Suffixes for years (e.g. "AW"). Left empty until the setting has a calendar.
  calendar: { after: "", before: "", zero: "0" },
  // Timeline scale. break = start means no scale change.
  timeline: { start: 0, end: 1200, break: 0, pxEarly: 2, pxMain: 2, major: 100, minor: 25 },
};

const LANES = [
  { id: "zulu",   name: "Zulu Kingdom",               short: "Zulu",       color: "var(--lane-zulu)" },
  { id: "egypt",  name: "Egyptian Kingdom",           short: "Egyptian",   color: "var(--lane-egypt)" },
  { id: "nubia",  name: "Nubian Kingom",              short: "Nubian",     color: "var(--lane-nubia)" },
  { id: "coll",   name: "The Nation State Collective", short: "Collective", color: "var(--lane-coll)" },
  { id: "five",   name: "Kingdom V",                  short: "V",          color: "var(--lane-five)" },
];

// One phase per kingdom for now. [Note: phases and dates for each kingdom needed.]
const PHASES = [
  { lane: "zulu", name: "Zulu Kingdom", start: 1, end: 1200,
    note: "Originating from a nomadic group of desert sailors this Warfare nation is forged on powerful ships I didn't find Marshall form and technique. Zulu did not invent the medicine technology Science Magic that this region now has what they did invent the cold hard calculating more violence and destruction that Elvis Kingdoms are now so famous for. Unique facts: Planar Portals - the Zulu occupy the most volcanically active area of ocean. This has some correlation the magic as there are doors to other realms all over. The Zulu consider these sacred waiting rooms to the Gods and those that are safe to do so have temples as shrines. It is forbidden to enter a portal." },
  { lane: "egypt", name: "Egyptian Kingdom", start: 1, end: 1200,
    note: "Perhaps the contrast to the zoo Egyptians Pioneers science democratic willing to wield their technology their Kingdom marked by great structures man built Islands and Towers that can be seen crossed the islands. Cultural notes: the royal curse - something about the genetics or environment means 5% or Egyptians have deformities in their fingers that prevent them from intense motion or heavy weights. This is considered a sign of being a signifying of royal blood. And most culturally paints their hands and arms gold to signify or have tattoos all over their arms. Special privileges are given to the cursed. Balloons [Note: more text needed.]" },
  { lane: "nubia", name: "Nubian Kingom", start: 1, end: 1200,
    note: "A female dominated kingdom focused on religion. The kingdom is built on the worship of Norhuba." },
  { lane: "coll", name: "The Nation State Collective", start: 1, end: 1200,
    note: "A set of island colonies that was mostly forgotten after (first phase) and each former independent city states for a hundred years. When Egyptian kingdom began to encroach the great union brought the 6 largest states together under one leader. Cultural notes: Matriarchal" },
  { lane: "five", name: "Kingdom V", start: 1, end: 1200,
    note: "[Note: name, description and dates needed.]" },
];

// type: construction | ruler | battle | political. All years are placeholders.
const EVENTS = [
  { year: 1, name: "Gods founding the islands", story: "gods-founding", type: "political", lanes: ["zulu", "egypt", "nubia", "coll", "five"],
    note: "[Note: description needed.]" },
  { year: 20, name: "The walk", story: "the-walk", type: "political", lanes: ["zulu"],
    note: "The Zulu claim to have walked through a planar portal to the islands. By this they lay ancestral claim as the original descendants." },
  { year: 300, name: "The great event", story: "great-event", type: "political", lanes: ["zulu", "egypt", "nubia", "coll", "five"],
    note: "After which gods leave the islands and go loose and not really interacting. [Note: description needed.]" },
  { year: 100, name: "The first island is built", story: "first-island", type: "construction", lanes: ["egypt"],
    note: "In insert date the first island was completed by the Egyptian Kingdom this was a fully man made a structure built the coral reefs that is 1, 000  feet below sea." },
  { year: 400, name: "The great union", story: "great-union", type: "political", lanes: ["coll"],
    note: "6 sets of rules all came together to have children to \"fix\" the problem of heirs. The two kids they had became a ruling couple who led the collective." },
  { year: 450, name: "Island of salt", story: "island-of-salt", type: "political", lanes: ["coll"],
    note: "discovery of a lake of salt in an island, this natural resueivior goes down infinitely and has turned the states into a affluent and self sustaining power." },
  { year: 500, name: "The battle of water benders", story: "water-benders", type: "battle", lanes: ["zulu", "nubia"], flow: { from: "zulu", to: "nubia" },
    note: "The Zulu kingdom employs the first small water craft with wizards bending water. These small boats fitted with a pack of archers with flaming arrows fly across the battlefield 100 times faster than broadside ships. The fleet of Nubian falls. More than 100000 Nubian warriors and 500 ships are sunk by under 1000 Zulu strike craft. After this, no one fights the Zulu for 100 yrs. Magic of the water becomes a secret dark art." },
];

const FLOWS = [];

// Phase years are placeholders.
const ERAS = [
  { name: "Phase 1 the initial Settlers",  start: 0,   end: 300 },
  { name: "Phase 2 the initial conquers",  start: 300, end: 600 },
  { name: "Phase three infighting",        start: 600, end: 900 },
  { name: "Phase 4 the second conquerors", start: 900, end: 1200 },
];

// All years are placeholders. [Note: notable people needed for the Zulu Kingdom, Egyptian Kingdom and Kingdom V.]
const PEOPLE = [
  { id: "norhuba", name: "Norhuba", role: "Nubian Kingom", lane: "nubia", active: 50,
    bio: "she was just a random woman but her body was found petrified in a formerly volcanic island and those who found her named her a God and built a temple around her encased form.",
    deed: "The legends say has a human form where she comes and is the guiding light for ships and she calms storms." },
  { id: "norhub", name: "Norhub", role: "Nubian Kingom", lane: "nubia", active: 350,
    bio: "a famous ship captain who's writing is almost all attributed to Norhuba.",
    deed: "He was the discovered of (place) and won the battle of (battle)." },
  { id: "bashteth", name: "Bashteth", role: "The Nation State Collective", lane: "coll", active: 400,
    bio: "Great matron who united the kingdoms.",
    deed: "She is also credited with finding the \"island of salt\"." },
];

// One story per timeline event, linked by the event's `story` id. Text is copied
// exactly from the setting notes. [Note: the story format uses three paragraphs
// (setup, turning point, payoff) and 4–7 steps. More text needed for every story.]
const STORIES = [
  {
    id: "gods-founding",
    title: "Gods founding the islands",
    paragraphs: ["[Note: story text needed.]"],
    note: "[Note: story text, steps and a date needed.]",
  },
  {
    id: "the-walk",
    title: "The walk",
    paragraphs: [
      "The Zulu claim to have walked through a planar portal to the islands. By this they lay ancestral claim as the original descendants.",
    ],
    note: "[Note: two more paragraphs, steps and a date needed.]",
  },
  {
    id: "first-island",
    title: "The first island is built",
    paragraphs: [
      "In insert date the first island was completed by the Egyptian Kingdom this was a fully man made a structure built the coral reefs that is 1, 000  feet below sea.",
    ],
    note: "[Note: two more paragraphs, steps and a date needed.]",
  },
  {
    id: "great-event",
    title: "The great event",
    paragraphs: [
      "After which gods leave the islands and go loose and not really interacting.",
    ],
    note: "[Note: story text, steps and a date needed.]",
  },
  {
    id: "great-union",
    person: "bashteth",
    title: "The great union",
    paragraphs: [
      "6 sets of rules all came together to have children to \"fix\" the problem of heirs. The two kids they had became a ruling couple who led the collective.",
    ],
    note: "[Note: two more paragraphs, steps and a date needed.]",
  },
  {
    id: "island-of-salt",
    title: "Island of salt",
    paragraphs: [
      "discovery of a lake of salt in an island, this natural resueivior goes down infinitely and has turned the states into a affluent and self sustaining power.",
    ],
    note: "[Note: two more paragraphs, steps and a date needed.]",
  },
  {
    id: "water-benders",
    title: "The battle of water benders",
    paragraphs: [
      "The Zulu kingdom employs the first small water craft with wizards bending water. These small boats fitted with a pack of archers with flaming arrows fly across the battlefield 100 times faster than broadside ships. The fleet of Nubian falls. More than 100000 Nubian warriors and 500 ships are sunk by under 1000 Zulu strike craft. After this, no one fights the Zulu for 100 yrs. Magic of the water becomes a secret dark art.",
    ],
    note: "[Note: two more paragraphs, steps and a date needed.]",
  },
];

// Text copied exactly from the initial hit list for the Gods.
const GODS = [
  { id: "north", name: "[Note: name needed]",
    text: "specific God for northern islands, maybe loyalist brought initial settlers" },
  { id: "south", name: "[Note: name needed]",
    text: "specific God for southern, unaligned" },
  { id: "fake", name: "[Note: name needed]",
    text: "fake God of the islands that people worship but isn't real" },
  { id: "cobris", name: "Cobris",
    text: "Cobris offshoot sub faction of three militant God's who spanned the whole globe and had some side agenda. And their planar domain",
    note: "[Note: names of the three gods and their planar domain needed.]" },
  { id: "keeper", name: "[Note: name needed]",
    text: "loyalist god who was a planar keeper for other loyalist gods, holiday home vibes" },
];

// Country info, copied exactly from the setting notes. `lane` is an id in LANES.
// Notable people and historical events are not listed here: the Countries page
// pulls them from PEOPLE and EVENTS by lane.
const COUNTRIES = [
  { lane: "zulu",
    description: "Originating from a nomadic group of desert sailors this Warfare nation is forged on powerful ships I didn't find Marshall form and technique. Zulu did not invent the medicine technology Science Magic that this region now has what they did invent the cold hard calculating more violence and destruction that Elvis Kingdoms are now so famous for",
    cultural: [],
    facts: [
      { name: "Planar Portals", text: "the Zulu occupy the most volcanically active area of ocean. This has some correlation the magic as there are doors to other realms all over. The Zulu consider these sacred waiting rooms to the Gods and those that are safe to do so have temples as shrines. It is forbidden to enter a portal." },
    ] },
  { lane: "egypt",
    description: "Perhaps the contrast to the zoo Egyptians Pioneers science democratic willing to wield their technology their Kingdom marked by great structures man built Islands and Towers that can be seen crossed the islands.",
    cultural: [
      { name: "the royal curse", text: "something about the genetics or environment means 5% or Egyptians have deformities in their fingers that prevent them from intense motion or heavy weights. This is considered a sign of being a signifying of royal blood. And most culturally paints their hands and arms gold to signify or have tattoos all over their arms. Special privileges are given to the cursed." },
      { name: "Balloons", text: "[Note: more text needed.]" },
    ],
    facts: [] },
  { lane: "nubia",
    description: "A female dominated kingdom focused on religion. The kingdom is built on the worship of Norhuba.",
    cultural: [],
    facts: [] },
  { lane: "coll",
    description: "A set of island colonies that was mostly forgotten after (first phase) and each former independent city states for a hundred years. When Egyptian kingdom began to encroach the great union brought the 6 largest states together under one leader.",
    cultural: [
      { name: "Matriarchal", text: "" },
    ],
    facts: [] },
  { lane: "five",
    description: "[Note: name and description needed.]",
    cultural: [],
    facts: [] },
];
