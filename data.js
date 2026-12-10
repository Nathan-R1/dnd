// All content for the site lives in this file.
// Text is copied exactly from the setting notes. Anything in [Note: …] marks where more text is needed.
// Years are signed integers. There is no year 0. Present day is 3520. Most years here are placeholders.

// TBD marks something not written yet. Pages hide any section, field or callout that is TBD
// (or empty), instead of showing it. Fill it in and it appears.
const TBD = "TBD";
const isTBD = v => v == null || v === TBD || (typeof v === "string" && !v.trim()) ||
  (Array.isArray(v) && v.every(isTBD));

// A country's name in year y (LANES[].formerly lists earlier names, e.g. Toroh before 1750).
const laneNameAt = (id, y) => {
  const l = LANES.find(x => x.id === id);
  const f = (l.formerly || []).find(f => y < f.until);
  return f ? f.name : l.name;
};

const SITE = {
  name: "Elvish colonies",
  // Suffixes for years (e.g. "AW"). Left empty until the setting has a calendar.
  calendar: { after: "", before: "", zero: "0" },
  // Timeline scale: px per year for each stretch (add segments with a different px to compress a stretch).
  timeline: {
    segments: [
      { from: 900, to: 3520, px: 2 },
    ],
    major: 100, minor: 25,
  },
};

// Timeline columns: every lane without timeline: false. minor: true lanes only show
// when the timeline's Countries switch is set to "All".
const LANES = [
  { id: "toro",    name: "Toro", formerly: [{ name: "Toroh", until: 1750, type: "Republic" }, { name: "Toro", until: 3350 }, { name: "Toro Treaty of States", until: 3480 }], type: "Imperial Republic", short: "Toro",    color: "var(--lane-toro)" },
  { id: "avia",    name: "Avia",            type: "Monarchy",        short: "Avia",    color: "var(--lane-avia)" },
  { id: "torlius", name: "Tezhous",         type: "Democracy",         short: "Tezhous", color: "var(--lane-torlius)" },
  { id: "rix",     name: "Rix Collective",  type: "Monarchy",          short: "Rix",     color: "var(--lane-rix)" },
  { id: "hedria",  name: "Sahadon", type: "Monarchy",          short: "Sahadon",  color: "var(--lane-hedria)", minor: true },
  { id: "pcf",     name: "Placeholder F",   short: "F",       color: "var(--lane-pcf)", minor: true },
  { id: "pcg",     name: "Placeholder G",   short: "G",       color: "var(--lane-pcg)", minor: true },
  { id: "intite",  name: "Intite Empire",   type: "Empire",            short: "Intite",  color: "var(--lane-intite)", minor: true },
  { id: "wechlekik", name: "Wechlekik",     type: "Communist", short: "Wechlekik", color: "var(--lane-wechlekik)", timeline: false, minor: true },
  { id: "ion",       name: "Ion Annex",     type: "Condominium", short: "Ion", color: "var(--lane-ion)", timeline: false, minor: true },
  { id: "noone",   name: "Unowned islands", short: "", color: "var(--unclaimed)", timeline: false, hidden: true },   // never anyone's
  { id: "fspeck",  name: "Placeholder F (top speck)", short: "", color: "var(--lane-pcf)", timeline: false, hidden: true },
  { id: "toro2",   name: "Toro (outer islands)", short: "",   color: "var(--lane-toro)", timeline: false, hidden: true },
  { id: "avia2",   name: "Avia (second island)", short: "",   color: "var(--lane-avia)", timeline: false, hidden: true },
  { id: "pcl",     name: "Placeholder L",   short: "L",       color: "var(--lane-pcl)", minor: true },
  { id: "pcm",     name: "Placeholder M",   short: "M",       color: "var(--lane-pcm)", minor: true },
  { id: "pcb",     name: "New Hedria",   type: "Meritocracy", short: "N. Hedria",       color: "var(--lane-pcb)", minor: true },
  { id: "pcc",     name: "The Fertile",   formerly: [{ name: "Yendo Isle", until: 2550 }], type: "Monarchy", short: "Fertile",       color: "var(--lane-pcc)", minor: true },
  { id: "pcd",     name: "Eminine",   formerly: [{ name: "Eminine", until: 2500, type: "City States" }, { name: "Eminine", until: 3000, type: "Monarchy" }], type: "Guild Run", short: "Eminine",       color: "var(--lane-pcd)", minor: true },
  { id: "pch",     name: "Benael",   type: "Constitutional Monarchy", short: "Benael",       color: "var(--lane-pch)" },
  { id: "pci",     name: "New Toroh",   type: "Dictatorship", short: "N. Toroh",       color: "var(--lane-pci)" },
  { id: "misora",  name: "Misora Chain",  type: "Guild Municipality", short: "Misora", color: "var(--lane-misora)", timeline: false, minor: true },
  { id: "pcj",     name: "Placeholder J",   short: "J",       color: "var(--lane-pcj)", timeline: false, minor: true },
  { id: "pck",     name: "Adolin",   formerly: [{ name: "Adolin", until: 2100, type: "Monarchy" }], type: "Monarchy/Anarchy", short: "Adolin",       color: "var(--lane-pck)", minor: true },
];

// One phase per kingdom for now. [Note: phases and dates for each kingdom needed.]
const PHASES = [
  { lane: "pcf", name: "Tezhous colony", start: 2600, end: 2800, approx: true, style: "hatched",
    note: "Colonised by Tezhous from 2470; splits from Sahadon around 2600 as a Tezhous colony." },
  { lane: "pcf", name: "New Hedria colony", start: 2800, end: 2880, style: "hatched",
    note: "New Hedria takes Tezhous's colonies in 2800 and has them for 80 yrs." },
  { lane: "pcf", name: "Placeholder F", start: 2880, end: 3520,
    note: "Returns to its original in 2880." },
  { lane: "pcg", name: "Placeholder G", start: 2600, end: 3520,
    note: "An Avia colony from 2470; freed in 2600 when Avia loses its colonies, splitting from Sahadon." },
  { lane: "toro", name: "Toroh", start: 1157, end: 1750,
    note: "The same country, called Toroh before 1750, with government Republic. Originating from a nomadic group of desert sailors this Warfare nation is forged on powerful ships I didn't find Marshall form and technique. Toroh did not invent the medicine technology Science Magic that this region now has what they did invent the cold hard calculating more violence and destruction that Elvis Kingdoms are now so famous for. Unique facts: Planar Portals - the Toroh occupy the most volcanically active area of ocean. This has some correlation the magic as there are doors to other realms all over. The Toroh consider these sacred waiting rooms to the Gods and those that are safe to do so have temples as shrines. It is forbidden to enter a portal." },
  { lane: "toro", name: "Toro", start: 1750, end: 3350,
    note: "Originating from a nomadic group of desert sailors this Warfare nation is forged on powerful ships I didn't find Marshall form and technique. Toro did not invent the medicine technology Science Magic that this region now has what they did invent the cold hard calculating more violence and destruction that Elvis Kingdoms are now so famous for. Unique facts: Planar Portals - the Toro occupy the most volcanically active area of ocean. This has some correlation the magic as there are doors to other realms all over. The Toro consider these sacred waiting rooms to the Gods and those that are safe to do so have temples as shrines. It is forbidden to enter a portal." },
  { lane: "toro", name: "Toro Treaty of States", start: 3350, end: 3480,
    note: "In 3350 Toro combines with all the surrounding placeholder countries, including Adolin, and becomes the Toro Treaty of States. It reverts in 3480." },
  { lane: "toro", name: "Toro", start: 3480, end: 3520,
    note: "Originating from a nomadic group of desert sailors this Warfare nation is forged on powerful ships I didn't find Marshall form and technique. Toro did not invent the medicine technology Science Magic that this region now has what they did invent the cold hard calculating more violence and destruction that Elvis Kingdoms are now so famous for. Unique facts: Planar Portals - the Toro occupy the most volcanically active area of ocean. This has some correlation the magic as there are doors to other realms all over. The Toro consider these sacred waiting rooms to the Gods and those that are safe to do so have temples as shrines. It is forbidden to enter a portal." },
  { lane: "avia", name: "Alpha", start: 910, end: 1110,
    note: "pre Avia 200 yrs of Avia called Alpha. Avia is the second country." },
  { lane: "avia", name: "Avia", start: 1110, end: 1312,
    note: "Perhaps the contrast to the Toroh Avians Pioneers science democratic willing to wield their technology their Kingdom marked by great structures man built Islands and Towers that can be seen crossed the islands. Cultural notes: the golden curse - something about the genetics or environment means 5% or Avians have deformities in their fingers that prevent them from intense motion or heavy weights. This is considered a sign of being a signifying of royal blood. And most culturally paints their hands and arms gold to signify or have tattoos all over their arms. Special privileges are given to the cursed. Balloons [Note: more text needed.]" },
  { lane: "avia", name: "Toroh rule", start: 1312, end: 1432, style: "hatched",
    note: "Toroh rules Avia for 120 yrs." },
  { lane: "avia", name: "Osris the Terrible", start: 1432, end: 1600, approx: true,
    note: "Avia is back on its own under an Avian Warlord and Cursed guy called Osris the Terrible." },
  { lane: "avia", name: "Tezhous rule", start: 1600, end: 1800, approx: true, style: "hatched",
    note: "after Osris Avia becomes religious monarchy around 1600. avia is only a religious monarchy for 200 yrs. religious is Tezhous's doing" },
  { lane: "avia", name: "Monarchy", start: 2100, end: 3520, approx: true,
    note: "after 2100 it returns to being a separate monarchy, normal monarchy not religious" },
  { lane: "torlius", name: "Democracy", start: 1500, approx: true, end: 2000,
    note: "A female dominated kingdom focused on religion. The kingdom is built on the worship of Norhuba." },
  { lane: "torlius", name: "Dictatorship", start: 2000, end: 2950,
    note: "Tezhous goes from democracy to dictatorship in 2000." },
  { lane: "torlius", name: "Democracy", start: 2950, end: 3520,
    note: "Back to democracy again in 2950." },
  { lane: "rix", name: "Rix city states", start: 1409, end: 1609, style: "faded",
    note: "prior to the great union we have 200 years of the Rix as a dozen small city states" },
  { lane: "rix", name: "Rix Collective", start: 1609, end: 3520,
    note: "A set of island colonies that was mostly forgotten after (first phase) and each former independent city states for a hundred years. When Avia began to encroach the great union brought the 6 largest states together under one leader. Cultural notes: Matriarchal" },
  { lane: "hedria", name: "Sahadon", start: 1314, end: 2545,
    note: TBD },
  { lane: "hedria", name: "Avia rule", start: 2545, end: 2600, style: "hatched",
    note: "Sahadon is taken by Avia but only for 55 yrs." },
  { lane: "hedria", name: "Sahadon", start: 2600, end: 3520,
    note: TBD },
  { lane: "intite", name: "Intite kingdom", start: 1350, end: 1540,
    note: "isolationist kingdom in southern west islands, migrated from west in 1350 and runs their kingdom there for 200 years" },
  { lane: "intite", name: "Intite Empire", start: 2150, end: 3520,
    note: "nothing til 2150 when Kiaratarius and the Pactkeepers reshape the country uniting the tribal factions of New Tombre" },

  // Minor countries (not drawn on the timeline; used by the Countries map at a given year)
  { lane: "pch", name: "Benael", start: 1755, end: 3520,
    note: "Part of Toroh; taken by Tezhous 1605-1750; Toro holds it again from 1750; breaks off 1755." },
  { lane: "pci", name: "New Toroh", start: 1762, end: 2060,
    note: "Part of Toroh; taken by Tezhous 1605-1750; Toro holds it again from 1750; breaks free from a collapsing Toro in 1762. Falls to regional warlords after the disaster, in 2060." },
  { lane: "pci", name: "New Toroh", start: 2310, end: 3520,
    note: "Reunited in 2310 by a family of warlords who claim the bloodline of the original Toroh." },
  { lane: "pcb", name: "New Hedria", start: 1778, end: 2060,
    note: "Part of Toroh; taken by Tezhous 1605-1750; Toro holds it again from 1750; breaks off 1778." },
  { lane: "pcb", name: "New Hedria", start: 2310, end: 3520,
    note: "Goes away in 2060 for 250 years, then comes back in 2310." },
  { lane: "pcc", name: "Yendo Isle", start: 1786, end: 2060,
    note: "Part of Toroh; taken by Tezhous 1605-1750; Toro holds it again from 1750; breaks off 1786." },
  { lane: "pcc", name: "Yendo Isle", start: 2310, end: 2550,
    note: "Goes away in 2060 for 250 years, then comes back in 2310." },
  { lane: "pcc", name: "The Fertile", start: 2550, end: 3520,
    note: "After Avia's spacecraft launches and fails in 2550, Yendo Isle renames itself The Fertile." },
  { lane: "pcd", name: "Eminine", start: 1794, end: 2060,
    note: "Part of Toroh; taken by Tezhous 1605-1750; Toro holds it again from 1750; breaks off 1794." },
  { lane: "pcd", name: "Eminine", start: 2310, end: 3520,
    note: "Goes away in 2060 for 250 years, then comes back in 2310." },
  { lane: "pcj", name: "Placeholder J", start: 1750, end: 3520,
    note: "Appears 1750." },
  { lane: "pck", name: "Adolin", start: 1775, end: 3520,
    note: "Founded in 1775 by Queen Adoli, who couldn't get elected in Tezhous, so she went off with a thousand people to start a new country." },
  { lane: "pcm", name: "Placeholder M", start: 1675, end: 2000,
    note: "Right half of the old Avia lands. Appears 1675; disappears at the catastrophe in 2000." },
  { lane: "pcm", name: "Placeholder M", start: 2120, end: 3520,
    note: "Comes back in 2120 after 120 years and lasts to the present." },
  { lane: "pcl", name: "Placeholder L", start: 1690, end: 2000,
    note: "Left half of the old Avia lands. Appears shortly after M, in 1690; disappears at the catastrophe in 2000." },
  { lane: "pcl", name: "Placeholder L", start: 2120, end: 3520,
    note: "Comes back in 2120 after 120 years and lasts to the present." },
  { lane: "wechlekik", name: "Wechlekik", start: 3100, end: 3520,
    note: "Communist country, only around since 3100. Before that its island was part of Avia." },
  { lane: "misora", name: "Misora Chain", start: 3050, end: 3520, approx: true,
    note: "Part of Toro, then taken by Tezhous as it spreads (1605); no one owns it from around 2000; its own place again from around 3050." },
  { lane: "ion", name: "Ion Annex", start: 3000, end: 3520,
    note: "Ruled by Tezhous until 2000, then a break until the annex in 3000." },
];

// type: construction | ruler | battle | political. All years are placeholders.
const EVENTS = [
  { year: 910, name: "Initial tribal migration", story: "tribal-migration", type: "political", lanes: ["avia"],
    note: "the start of Alpha. [Note: description needed.]" },
  { year: 1110, name: "Twelth founds Avia", story: "twelth-founds-avia", type: "political", lanes: ["avia"],
    note: "she founded Avia the first country for 50 yrs then Toroh came then the war" },
  { year: 1157, name: "Toroh founded", story: "cobris-found-toro", type: "political", lanes: ["toro"],
    note: "they are the founders of the Toroh, it didn't exist before them. It was the Grim Three of the Cobris." },
  { year: 1157, name: "The walk", story: "the-walk", type: "political", lanes: ["toro"],
    note: "The Toroh claim to have walked through a planar portal to the islands. By this they lay ancestral claim as the original descendants. the walk is where Toroh came from, they walked from the plane of dusk." },
  { year: 1200, name: "The Colite", story: "colite", type: "political", lanes: [],
    note: "Ascension of the god of writing. [Note: description needed.]" },
  { year: 1205, name: "Loyalists emerge", story: "gods-founding", type: "political", lanes: [],
    note: "all the loyalists etc appear. [Note: description needed.]" },
  { year: 1210, name: "Gods step back", story: "great-event", type: "political", lanes: ["avia"],
    note: "After which gods leave the islands and go loose and not really interacting. [Note: description needed.]" },
  { start: 1309, end: 1311, name: "Religious campaign against Twelth", story: "cobris-war", type: "battle", lanes: ["toro", "avia"],
    note: "Religious leaders of other pantheons don't like Twelth and try to squash her following. As part of this, Toroh attacks Avia." },
  { year: 1312, name: "Toroh and Avia fought", story: "toro-avia", type: "battle", lanes: ["toro", "avia"], flow: { from: "toro", to: "avia", both: true },
    note: "then Toroh and Avia fought. [Note: description needed.]" },
  { year: 1350, name: "Intite migrate from the west", story: "intite-migration", type: "political", lanes: ["intite"],
    note: "migrated from west in 1350 and runs their kingdom there for 200 years" },
  { year: 1432, name: "Avia back on its own under Osris the Terrible", story: "osris", type: "ruler", lanes: ["avia"],
    note: "after Toroh and Avia fought Toroh rules Avia for 120 yrs before Avia is back on its own under an Avian Warlord and Cursed guy called Osris the Terrible." },
  { year: 1500, approx: true, name: "Norhuba's tomb is found", story: "norhuba-tomb", type: "political", lanes: ["torlius"],
    note: "Norhuba's tomb is found by pioneers and this is the start of the country of Tezhous" },
  { year: 1540, name: "Great plague", story: "great-plague", type: "political", lanes: ["intite"],
    note: "kingdom falls in 1540, great plague" },
  { year: 1550, approx: true, name: "First monument island built", story: "first-island", type: "construction", lanes: ["avia"],
    note: "In insert date the first island was completed by the Avia this was a fully man made a structure built the coral reefs that is 1, 000  feet below sea." },
  { year: 1600, approx: true, name: "Tezhous conquers Avia", story: "torlius-conquers-avia", type: "battle", lanes: ["torlius", "avia"], flow: { from: "torlius", to: "avia" },
    note: "1600 Tezhous conquers Avia. [Note: description needed.]" },
  { year: 1600, approx: true, name: "Avia becomes a religious monarchy", story: "avia-religious", type: "ruler", lanes: ["avia", "torlius"],
    note: "after Osris Avia becomes religious monarchy around 1600. religious is Tezhous's doing" },
  { year: 1605, name: "Tezhous takes the placeholders from Toroh", story: "torlius-takes-placeholders", type: "battle", lanes: ["torlius", "toro"], flow: { from: "torlius", to: "toro" },
    note: "Tezhous takes from Toroh all the placeholders right before the collective forms" },
  { year: 1609, name: "The great union", story: "great-union", type: "political", lanes: ["rix"],
    note: "6 sets of rules all came together to have children to \"fix\" the problem of heirs. The two kids they had became a ruling couple who led the Rix Collective. the great union is the start of Rix Collective" },
  { year: 1704, name: "Island of salt", story: "island-of-salt", type: "political", lanes: ["rix"],
    note: "discovery of a lake of salt in an island, this natural resueivior goes down infinitely and has turned the states into a affluent and self sustaining power." },
  { year: 1750, name: "Toro takes the placeholders back", story: "hedria-takes-back", type: "political", lanes: ["toro", "torlius"],
    note: "Toro owns them again by 1750 and then the break offs begin up until 1800" },
  { year: 1754, name: "The battle of water benders", story: "water-benders", type: "battle", lanes: ["toro", "torlius"], flow: { from: "toro", to: "torlius" },
    note: "The Toro kingdom employs the first small water craft with wizards bending water. These small boats fitted with a pack of archers with flaming arrows fly across the battlefield 100 times faster than broadside ships. The fleet of Tezhous falls. More than 100000 Torlite warriors and 500 ships are sunk by under 1000 Toro strike craft. After this, no one fights the Toro for 100 yrs. Magic of the water becomes a secret dark art." },
  { year: 1762, name: "New Toroh breaks free", story: "new-toroh-founded", type: "political", lanes: ["pci", "toro"],
    note: "Breaks free from a collapsing Toro." },
  { year: 1775, name: "Queen Adoli founds Adolin", story: "adolin-founded", type: "political", lanes: ["pck", "torlius"],
    note: "Queen Adoli couldn't get elected in Tezhous, so she went off with a thousand people to start a new country." },
  { year: 1800, approx: true, name: "Toro conquers Avia", story: "toro-conquers-avia", type: "battle", lanes: ["toro", "avia"], flow: { from: "toro", to: "avia" },
    note: "avia is only a religious monarchy for 200 yrs then merges with Toro after being conquered by them, this lasts for 300 yrs" },
  { year: 2000, name: "Catastrophic event", story: "catastrophe", type: "political", lanes: ["toro", "torlius", "avia", "rix", "hedria", "intite"],
    note: "a catastrophic event that completely stops it (exceptions are fine). All the mortals got knocked down a peg, so there is no global travel or exploration after this. The isolated age starts. [Note: name and description needed.]" },
  { year: 2000, name: "Tezhous becomes a dictatorship", story: "torlius-dictatorship", type: "ruler", lanes: ["torlius"],
    note: "Tezhous goes from democracy to dictatorship in 2000. [Note: description needed.]" },
  { year: 2060, name: "New Toroh falls to warlords", story: "new-toroh-falls", type: "political", lanes: ["pci"],
    note: "Falls to regional warlords after the disaster." },
  { year: 2100, approx: true, name: "Avia returns to being a separate monarchy", story: "avia-separate", type: "ruler", lanes: ["avia", "toro"],
    note: "after 2100 it returns to being a separate monarchy, normal monarchy not religious" },
  { year: 2150, name: "Kiaratarius and the Pactkeepers reshape the country", story: "kiaratarius", type: "ruler", lanes: ["intite"],
    note: "nothing til 2150 when Kiaratarius and the Pactkeepers reshape the country uniting the tribal factions of New Tombre" },
  { year: 2310, name: "New Toroh reunited", story: "new-toroh-reunited", type: "ruler", lanes: ["pci"],
    note: "Reunited by a family of warlords who claim the bloodline of the original Toroh." },
  { year: 2470, name: "Toro, Tezhous and Avia start colonising", story: "colonising", type: "political", lanes: ["toro", "torlius", "avia"],
    note: "Toro, Tezhous and Avia all start heading out to colonise. Placeholder L, M, F, G and Wechlekik all get colonised: Tezhous takes F and M, Toro takes L and J, Avia takes G and Wechlekik." },
  { year: 2545, name: "Avia takes Sahadon", story: "avia-takes-hedria", type: "battle", lanes: ["avia", "hedria"], flow: { from: "avia", to: "hedria" },
    note: "Sahadon is taken by Avia but only for 55 yrs." },
  { year: 2550, name: "Avia launches a spacecraft to find the Gods", story: "spacecraft", type: "construction", lanes: ["avia", "torlius", "toro", "pcc"],
    note: "In 2550, after the gods left, Avia's wizards launched a spacecraft to try and find the Gods. It has been a burning ball of fire satellite in the Avian sky ever since, responsible for the terrible dry climate in Avia, southern Tezhous and northern Toro. Erie, the moon god, cursed them with this desert climate." },
  { year: 2600, approx: true, name: "Sahadon splits", story: "toro-splits", type: "political", lanes: ["hedria", "pcf", "pcg"],
    note: "Sahadon splits into its two placeholder countries, Placeholder F and Placeholder G. [Note: description needed.]" },
  { year: 2600, name: "Avia loses its colonies", story: "avia-loses-colonies", type: "political", lanes: ["avia", "hedria"],
    note: "Avia loses their other 2 colonies too, back to normal." },
  { year: 2700, name: "Merfolk arrive in the Elvish islands", story: "merfolk", type: "political", lanes: ["toro", "torlius", "avia", "rix", "hedria", "intite"],
    note: "first a few then more, suddenly the entire population immigrating from the south. What once was open arms and awe became fear and prejudice and jealousy and desire for them to leave." },
  { year: 2800, name: "New Hedria takes Toro's and Tezhous's colonies", story: "b-takes-colonies", type: "battle", lanes: ["pcb", "toro", "torlius", "pcf", "pcm"],
    note: "Tezhous and Toro lose their colonies in 2800. New Hedria takes them in 2800 and has them for 80 yrs before they return to their original." },
  { year: 2880, name: "The colonies return to their original", story: "colonies-return", type: "political", lanes: ["pcf", "pcm"],
    note: "The colonies return to their original." },
  { year: 2950, name: "Tezhous is a democracy again", story: "torlius-democracy-again", type: "ruler", lanes: ["torlius"],
    note: "Back to democracy again in 2950. [Note: description needed.]" },
  { year: 3120, name: "Prith falls to the Stone Giants", story: "prith-falls", type: "battle", lanes: ["pch"],
    note: "The mountainous capital of Prith falls to the Stone Giants." },
  { year: 3350, name: "The Treaty of States", story: "treaty-of-states", type: "political", lanes: ["toro", "pch", "pci", "pcc", "pcd", "pck"],
    note: "In 3350 Toro combines with all the surrounding placeholder countries, including Adolin. They keep their names, and Toro changes to the Toro Treaty of States. It was formed as a protection agreement, as the countries saw a threat from [Note: event Sam writes]." },
  { year: 3480, name: "The Treaty of States reverts", story: "treaty-reverts", type: "political", lanes: ["toro", "pch", "pci", "pcc", "pcd", "pck"],
    note: "In 3480 the Toro Treaty of States reverts: Toro and the placeholder countries go back to how they were." },
  { year: 3504, name: "Grand Gar dies to an ant bite", story: "grand-gar-dies", type: "ruler", lanes: ["pci", "pcb"],
    note: "Grand Gar of New Toroh dies to an ant bite. In secret, it was a coup by New Hedria." },
  { year: 3520, name: "Prophetic Arrival", story: "prophetic-arrival", type: "political", lanes: ["pch"],
    note: "The first of 5 signs lands on the shores. Messengers are sent out to the nations about [Note: what the messengers tell the nations]." },
];

// Who holds a country's islands when it isn't ruling itself (used by the Countries map at a given year).
// lane's islands are drawn in the colour of `by` from start to end, if `by` exists then.
// `as` is the caption under the country's name (default: "<by> rule"). by: null = no one owns it in that period.
// absorbed: true = the country doesn't exist yet; its islands are simply part of `by` (no label, no border, links to `by`).
const CONTROL = [
  // 3350-3480: Toro and the surrounding placeholder countries (incl. Adolin) combine as the Toro Treaty of States, then revert.
  { lane: "pch", start: 3350, end: 3480, by: "toro", as: "Toro Treaty of States" },
  { lane: "pci", start: 3350, end: 3480, by: "toro", as: "Toro Treaty of States" },
  { lane: "pcc", start: 3350, end: 3480, by: "toro", as: "Toro Treaty of States" },
  { lane: "pcd", start: 3350, end: 3480, by: "toro", as: "Toro Treaty of States" },
  { lane: "pck", start: 3350, end: 3480, by: "toro", as: "Toro Treaty of States" },
  // Colonisation, 2470: each coloniser takes the closest one or two places.
  { lane: "pcm", start: 2470, end: 2800, by: "torlius", as: "Tezhous colony" },
  { lane: "wechlekik", start: 2470, end: 2600, by: "avia", as: "Avia colony" },   // shown by name while a colony
  { lane: "wechlekik", start: 2600, end: 2880, by: null },   // freed by Avia in 2600: no one owns it until M is itself again
  { lane: "pcl", start: 2470, end: 2800, by: "toro", as: "Toro colony" },
  { lane: "pcj", start: 2470, end: 2800, by: "toro", as: "Toro colony" },   // J: colonised with L; J again once Toro leaves (2800)
  { lane: "pcf", start: 2470, end: 2600, by: "torlius", as: "Tezhous colony" },   // F and G shown by name from the start of the colony
  { lane: "pcg", start: 2470, end: 2600, by: "avia", as: "Avia colony" },
  { lane: "pcf", start: 2600, end: 2800, by: "torlius", as: "Tezhous colony" },
  // 2545-2600: Avia holds Sahadon itself; in 2600 it loses all its colonies.
  { lane: "hedria", start: 2545, end: 2600, by: "avia" },
  // 2800-2880: New Hedria takes Toro's and Tezhous's colonies, then they return to their original.
  { lane: "pcl", start: 2800, end: 2880, by: "pcb", as: "New Hedria colony" },
  { lane: "pcf", start: 2800, end: 2880, by: "pcb", as: "New Hedria colony" },
  { lane: "pcm", start: 2800, end: 2880, by: "pcb", as: "New Hedria colony" },

  { lane: "avia", start: 1312, end: 1432, by: "toro" },     // Toro rule
  { lane: "avia", start: 1600, end: 1800, by: "torlius" },  // Tezhous rule
  { lane: "avia", start: 1800, end: 2100, by: "toro", as: "Merged with Toro" },
  { lane: "pcf", start: 900, end: 2600, by: "hedria", absorbed: true },   // just Sahadon until the split
  { lane: "pcg", start: 900, end: 2600, by: "hedria", absorbed: true },
  { lane: "pch", start: 900, end: 1605, by: "toro", absorbed: true },    // Benael: part of Toro
  { lane: "pch", start: 1605, end: 1750, by: "torlius", absorbed: true, as: "Tezhous rule" },  //    taken by Tezhous just before the Collective forms
  { lane: "pch", start: 1750, end: 1755, by: "toro", absorbed: true },   //    Toro holds it again until it breaks off in 1755
  { lane: "pci", start: 900, end: 1605, by: "toro", absorbed: true },    // New Toroh: part of Toro
  { lane: "pci", start: 1605, end: 1750, by: "torlius", absorbed: true, as: "Tezhous rule" },  //    taken by Tezhous just before the Collective forms
  { lane: "pci", start: 1750, end: 1762, by: "toro", absorbed: true },   //    Toro holds it again until it breaks off in 1762
  { lane: "pcb", start: 1312, end: 1605, by: "toro", absorbed: true },   // B: part of Toro from 1312 (unclaimed before)
  { lane: "pcb", start: 1605, end: 1750, by: "torlius", absorbed: true, as: "Tezhous rule" },  //    taken by Tezhous just before the Collective forms
  { lane: "pcb", start: 1750, end: 1778, by: "toro", absorbed: true },   //    Toro holds it again until it breaks off in 1778
  { lane: "pcc", start: 1312, end: 1605, by: "toro", absorbed: true },   // Yendo Isle: part of Toro from 1312 (unclaimed before)
  { lane: "pcc", start: 1605, end: 1750, by: "torlius", absorbed: true, as: "Tezhous rule" },  //    taken by Tezhous just before the Collective forms
  { lane: "pcc", start: 1750, end: 1786, by: "toro", absorbed: true },   //    Toro holds it again until it breaks off in 1786
  { lane: "pcd", start: 1312, end: 1605, by: "toro", absorbed: true },   // Eminine: part of Toro from 1312 (unclaimed before)
  { lane: "pcd", start: 1605, end: 1750, by: "torlius", absorbed: true, as: "Tezhous rule" },  //    taken by Tezhous just before the Collective forms
  { lane: "pcd", start: 1750, end: 1794, by: "toro", absorbed: true },   //    Toro holds it again until it breaks off in 1794
  { lane: "misora", start: 1312, end: 1605, by: "toro", absorbed: true },   // Misora Chain: part of Toro from 1312 (unclaimed before)
  { lane: "misora", start: 1605, end: 1750, by: "torlius", absorbed: true, as: "Tezhous rule" },  //    taken by Tezhous as it spreads
  { lane: "misora", start: 1750, end: 1794, by: "toro", absorbed: true },     //    Toro takes it back when it comes back in 1750
  { lane: "misora", start: 1794, end: 2000, by: "pcd", absorbed: true },      //    Eminine gets it when it breaks free; no one owns it 2000-3050
  { lane: "avia2", start: 1200, end: 3520, by: "avia", absorbed: true },   // Avia's second island: unclaimed until 1200, then part of Avia (follows it through every stage)
  { lane: "fspeck", start: 2470, end: 3520, by: "pcf", absorbed: true },   // F's top speck: unowned until F exists, then follows F
  { lane: "toro2", start: 1312, end: 3520, by: "toro", absorbed: true },   // Toro's outer islands: Toro starts with only its central island and adds these in 1312
  { lane: "pck", start: 900, end: 1775, by: "torlius", absorbed: true },   // Adolin: part of Tezhous until Queen Adoli founds it
  { lane: "ion", start: 900, end: 2000, by: "torlius", absorbed: true },
  { lane: "wechlekik", start: 900, end: 3100, by: "pcm", absorbed: true },   // part of Placeholder M (old Avia land) until 3100   // Ion: part of Tezhous until 2000, then unclaimed until the annex (3000)
];

const FLOWS = [
  { year: 1755, from: ["toro"], to: ["pch"], label: "Benael breaks off from Toro" },
  { year: 1762, from: ["toro"], to: ["pci"], label: "New Toroh breaks free from a collapsing Toro" },
  { year: 1775, from: ["torlius"], to: ["pck"], label: "Queen Adoli leaves Tezhous and founds Adolin" },
  { year: 1778, from: ["toro"], to: ["pcb"], label: "New Hedria breaks off from Toro" },
  { year: 1786, from: ["toro"], to: ["pcc"], label: "Yendo Isle breaks off from Toro" },
  { year: 1794, from: ["toro"], to: ["pcd"], label: "Eminine breaks off from Toro" },
  { year: 1800, from: ["avia"], to: ["toro"], label: "Avia merges with Toro after being conquered by them" },
  { year: 2100, from: ["toro"], to: ["avia"], label: "Avia returns to being a separate monarchy" },
  { year: 2600, from: ["hedria"], to: ["pcf", "pcg"], label: "Placeholder F and G split from Sahadon" },
];

// Phase years are placeholders. Present day is 3520.
const ERAS = [
  { name: "Phase 1 the initial Settlers",  start: 900, end: 1554 },
  { name: "Phase 2 the initial conquers",  start: 1554, end: 1800 },
  { name: "Phase three infighting",        start: 1800, end: 1900 },
  { name: "Phase 4 the second conquerors", start: 1900, end: 2000 },
  { name: "The isolated age",              start: 2000, end: 3520 },
];

// All years are placeholders. [Note: notable people needed for Toro, Avia, Sahadon and Intite Empire.]
const PEOPLE = [
  { id: "norhuba", name: "Norhuba", role: "Tezhous", lane: "torlius", active: 1500, approx: true,
    bio: "she was just a random woman but her body was found petrified in a formerly volcanic island and those who found her named her a God and built a temple around her encased form.",
    deed: "The legends say has a human form where she comes and is the guiding light for ships and she calms storms." },
  { id: "norhub", name: "Norhub", role: "Tezhous", lane: "torlius", active: 1604,
    bio: "a famous ship captain who's writing is almost all attributed to Norhuba.",
    deed: "He was the discovered of (place) and won the battle of (battle)." },
  { id: "toreshas", name: "The Toreshas", role: "banished couple", active: 1210,
    bio: "Twelth, the Goddess of Exile, took in the banished couple The Toreshas. [Note: country and dates needed.]",
    deed: TBD },
  { id: "osris", name: "Osris the Terrible", role: "Avian Warlord", lane: "avia", reign: [1432, 1600], approx: true,
    bio: "an Avian Warlord and Cursed guy",
    deed: "Avia is back on its own under Osris the Terrible, after Toro rules Avia for 120 yrs." },
  { id: "kiaratarius", name: "Kiaratarius", role: "Intite Empire", lane: "intite", active: 2150,
    bio: TBD,
    deed: "Kiaratarius and the Pactkeepers reshape the country uniting the tribal factions of New Tombre" },
  { id: "astmadah", name: "Arch Wizard Astmadah the Wise", role: "Diplomatic emissary of Toro", lane: "toro", active: 3350, approx: true,
    bio: TBD,
    deed: "United a group of islands under a shared alliance." },
  { id: "bashteth", name: "Bashteth", role: "Rix Collective", lane: "rix", active: 1609,
    bio: "Great matron who united the kingdoms.",
    deed: "She is also credited with finding the \"island of salt\"." },
  { id: "adoli", name: "Queen Adoli", role: "Founder of Adolin", lane: "pck", active: 1775,
    bio: "She couldn't get elected in Tezhous, so she went off with a thousand people to start a new country.",
    deed: "Founded Adolin in 1775 in the most peaceful rebellion ever." },
];

// One story per timeline event, linked by the event's `story` id. Text is copied
// exactly from the setting notes. [Note: the story format uses three paragraphs
// (setup, turning point, payoff) and 4–7 steps. More text needed for every story.]
const STORIES = [
  {
    id: "tribal-migration",
    title: "Initial tribal migration",
    paragraphs: ["the start of Alpha. [Note: story text needed.]"],
    note: TBD,
  },
  {
    id: "twelth-founds-avia",
    title: "Twelth founds Avia",
    paragraphs: ["she founded Avia the first country for 50 yrs then Toroh came then the war"],
    note: TBD,
  },
  {
    id: "cobris-found-toro",
    title: "Toroh founded",
    paragraphs: ["they are the founders of the Toroh, it didn't exist before them", "It was the Grim Three of the Cobris."],
    note: TBD,
  },
  {
    id: "the-walk",
    title: "The walk",
    paragraphs: [
      "The Toroh claim to have walked through a planar portal to the islands. By this they lay ancestral claim as the original descendants.",
      "the walk is where Toroh came from, they walked from the plane of dusk",
    ],
    note: TBD,
  },
  {
    id: "colite",
    title: "The Colite",
    paragraphs: ["Ascension of the god of writing."],
    note: TBD,
  },
  {
    id: "gods-founding",
    title: "Loyalists emerge",
    paragraphs: ["all the loyalists etc appear."],
    note: TBD,
  },
  {
    id: "great-event",
    title: "Gods step back",
    paragraphs: [
      "After which gods leave the islands and go loose and not really interacting.",
    ],
    note: TBD,
  },
  {
    id: "cobris-war",
    title: "Religious campaign against Twelth",
    paragraphs: ["Religious leaders of other pantheons don't like Twelth and try to squash her following. As part of this, Toroh attacks Avia."],
    note: TBD,
  },
  {
    id: "toro-avia",
    title: "Toroh and Avia fought",
    paragraphs: ["then Toroh and Avia fought"],
    note: TBD,
  },
  {
    id: "intite-migration",
    title: "Intite migrate from the west",
    paragraphs: ["migrated from west in 1350 and runs their kingdom there for 200 years"],
    note: TBD,
  },
  {
    id: "osris",
    person: "osris",
    title: "Avia back on its own under Osris the Terrible",
    paragraphs: ["after Toroh and Avia fought Toroh rules Avia for 120 yrs before Avia is back on its own under an Avian Warlord and Cursed guy called Osris the Terrible."],
    note: TBD,
  },
  {
    id: "norhuba-tomb",
    person: "norhuba",
    title: "Norhuba's tomb is found",
    paragraphs: ["Norhuba's tomb is found by pioneers and this is the start of the country of Tezhous"],
    note: TBD,
  },
  {
    id: "great-plague",
    title: "Great plague",
    paragraphs: ["kingdom falls in 1540, great plague"],
    note: TBD,
  },
  {
    id: "first-island",
    title: "First monument island built",
    paragraphs: [
      "In insert date the first island was completed by the Avia this was a fully man made a structure built the coral reefs that is 1, 000  feet below sea.",
    ],
    note: TBD,
  },
  {
    id: "avia-religious",
    title: "Avia becomes a religious monarchy",
    paragraphs: ["after Osris Avia becomes religious monarchy around 1600", "religious is Tezhous's doing"],
    note: TBD,
  },
  {
    id: "torlius-conquers-avia",
    title: "Tezhous conquers Avia",
    paragraphs: ["1600 Tezhous conquers Avia. [Note: story text needed.]"],
    note: TBD,
  },
  {
    id: "torlius-takes-placeholders",
    title: "Tezhous takes the placeholders from Toroh",
    paragraphs: ["Tezhous takes from Toroh all the placeholders right before the collective forms"],
    note: TBD,
  },
  {
    id: "great-union",
    person: "bashteth",
    title: "The great union",
    paragraphs: [
      "6 sets of rules all came together to have children to \"fix\" the problem of heirs. The two kids they had became a ruling couple who led the Rix Collective.",
      "the great union is the start of Rix Collective",
    ],
    note: TBD,
  },
  {
    id: "island-of-salt",
    title: "Island of salt",
    paragraphs: [
      "discovery of a lake of salt in an island, this natural resueivior goes down infinitely and has turned the states into a affluent and self sustaining power.",
    ],
    note: TBD,
  },
  {
    id: "hedria-takes-back",
    title: "Toro takes the placeholders back",
    paragraphs: ["Toro owns them again by 1750 and then the break offs begin up until 1800"],
    note: TBD,
  },
  {
    id: "water-benders",
    title: "The battle of water benders",
    paragraphs: [
      "The Toro kingdom employs the first small water craft with wizards bending water. These small boats fitted with a pack of archers with flaming arrows fly across the battlefield 100 times faster than broadside ships. The fleet of Tezhous falls. More than 100000 Torlite warriors and 500 ships are sunk by under 1000 Toro strike craft. After this, no one fights the Toro for 100 yrs. Magic of the water becomes a secret dark art.",
    ],
    note: TBD,
  },
  {
    id: "new-toroh-founded",
    title: "New Toroh breaks free",
    paragraphs: ["Breaks free from a collapsing Toro."],
    note: TBD,
  },
  {
    id: "adolin-founded",
    person: "adoli",
    title: "Queen Adoli founds Adolin",
    paragraphs: ["Queen Adoli couldn't get elected in Tezhous, so she went off with a thousand people to start a new country."],
    note: TBD,
  },
  {
    id: "toro-conquers-avia",
    title: "Toro conquers Avia",
    paragraphs: ["avia is only a religious monarchy for 200 yrs then merges with Toro after being conquered by them, this lasts for 300 yrs"],
    note: TBD,
  },
  {
    id: "catastrophe",
    title: "Catastrophic event",
    paragraphs: ["a catastrophic event that completely stops it (exceptions are fine). All the mortals got knocked down a peg, so there is no global travel or exploration after this. The isolated age starts."],
    note: TBD,
  },
  {
    id: "torlius-dictatorship",
    title: "Tezhous becomes a dictatorship",
    paragraphs: ["Tezhous goes from democracy to dictatorship in 2000. [Note: story text needed.]"],
    note: TBD,
  },
  {
    id: "new-toroh-falls",
    title: "New Toroh falls to warlords",
    paragraphs: ["Falls to regional warlords after the disaster."],
    note: TBD,
  },
  {
    id: "avia-separate",
    title: "Avia returns to being a separate monarchy",
    paragraphs: ["after 2100 it returns to being a separate monarchy, normal monarchy not religious"],
    note: TBD,
  },
  {
    id: "kiaratarius",
    person: "kiaratarius",
    title: "Kiaratarius and the Pactkeepers reshape the country",
    paragraphs: ["nothing til 2150 when Kiaratarius and the Pactkeepers reshape the country uniting the tribal factions of New Tombre"],
    note: TBD,
  },
  {
    id: "new-toroh-reunited",
    title: "New Toroh reunited",
    paragraphs: ["Reunited by a family of warlords who claim the bloodline of the original Toroh."],
    note: TBD,
  },
  {
    id: "colonising",
    title: "Toro, Tezhous and Avia start colonising",
    paragraphs: ["Toro, Tezhous and Avia all start heading out to colonise. Placeholder L, M, F, G and Wechlekik all get colonised: Tezhous takes F and M, Toro takes L and J, Avia takes G and Wechlekik."],
    note: TBD,
  },
  {
    id: "avia-takes-hedria",
    title: "Avia takes Sahadon",
    paragraphs: ["Sahadon is taken by Avia but only for 55 yrs."],
    note: TBD,
  },
  {
    id: "spacecraft",
    title: "Avia launches a spacecraft to find the Gods",
    paragraphs: ["In 2550, after the gods left, Avia's wizards launched a spacecraft to try and find the Gods. It has been a burning ball of fire satellite in the Avian sky ever since, responsible for the terrible dry climate in Avia, southern Tezhous and northern Toro. Erie, the moon god, cursed them with this desert climate."],
    note: TBD,
  },
  {
    id: "toro-splits",
    title: "Sahadon splits",
    paragraphs: ["Sahadon splits into its two placeholder countries, Placeholder F and Placeholder G. [Note: story text needed.]"],
    note: TBD,
  },
  {
    id: "avia-loses-colonies",
    title: "Avia loses its colonies",
    paragraphs: ["Avia loses their other 2 colonies too, back to normal."],
    note: TBD,
  },
  {
    id: "merfolk",
    title: "Merfolk arrive in the Elvish islands",
    paragraphs: ["first a few then more, suddenly the entire population immigrating from the south. What once was open arms and awe became fear and prejudice and jealousy and desire for them to leave."],
    note: TBD,
  },
  {
    id: "b-takes-colonies",
    title: "New Hedria takes Toro's and Tezhous's colonies",
    paragraphs: ["Tezhous and Toro lose their colonies in 2800. New Hedria takes them in 2800 and has them for 80 yrs before they return to their original."],
    note: TBD,
  },
  {
    id: "colonies-return",
    title: "The colonies return to their original",
    paragraphs: ["The colonies return to their original."],
    note: TBD,
  },
  {
    id: "torlius-democracy-again",
    title: "Tezhous is a democracy again",
    paragraphs: ["Back to democracy again in 2950. [Note: story text needed.]"],
    note: TBD,
  },
  {
    id: "prith-falls",
    title: "Prith falls to the Stone Giants",
    paragraphs: ["The mountainous capital of Prith falls to the Stone Giants."],
    note: TBD,
  },
  {
    id: "treaty-of-states",
    person: "astmadah",
    title: "The Treaty of States",
    paragraphs: ["In 3350 Toro combines with all the surrounding placeholder countries, including Adolin. They keep their names, and Toro changes to the Toro Treaty of States. It was formed as a protection agreement, as the countries saw a threat from [Note: event Sam writes]."],
    note: TBD,
  },
  {
    id: "treaty-reverts",
    title: "The Treaty of States reverts",
    paragraphs: ["In 3480 the Toro Treaty of States reverts: Toro and the placeholder countries go back to how they were."],
    note: TBD,
  },
  {
    id: "grand-gar-dies",
    title: "Grand Gar dies to an ant bite",
    paragraphs: ["Grand Gar of New Toroh dies to an ant bite. In secret, it was a coup by New Hedria."],
    note: TBD,
  },
  {
    id: "prophetic-arrival",
    title: "Prophetic Arrival",
    paragraphs: ["The first of 5 signs lands on the shores. Messengers are sent out to the nations about [Note: what the messengers tell the nations]."],
    note: TBD,
  },
];

// Text copied exactly from the initial hit list for the Gods.
const GODS = [
  { id: "north", name: "Twelth", title: "Goddess of Exile", faction: "Loyalist", alignment: "Chaotic Neutral",
    text: [
      "specific God for northern islands, maybe loyalist brought initial settlers",
      "loyalist island founder is the Goddess of Exile, she took in the banished couple The Toreshas",
      "her name is twelth because she is the twelth child of (placeholder) and she was exiled because he wanted a boy for his twelth so she has a heart for exiled.",
      "she founded Avia the first country for 50 yrs then Toro came then the war",
    ] },
  { id: "south", name: "The Pact of Whispers", title: "Warlock patron (not a god)", faction: "Unaligned", alignment: "True Neutral",
    text: [
      "specific God for southern, unaligned",
      "not a God but the worship of the Pact of Whispers, this pact is warlock patron worshipped via ritual whispering who grants magical powers",
      "The Pactkeepers: Kiaratarius and the Pactkeepers reshape the country uniting the tribal factions of New Tombre (2150).",
    ] },
  { id: "fake", name: "Norhuba", title: "Goddess of the Lighthouse", alignment: "Lawful Neutral",
    text: "fake God of the islands that people worship but isn't real" },
  { id: "cobris", name: "The Grim Three", faction: "Cobris", alignment: "Lawful Evil",
    text: [
      "Cobris offshoot sub faction of three militant God's who spanned the whole globe and had some side agenda. And their planar domain",
      "they reside in the plane of dusk",
      "they are the founders of the Toroh, it didn't exist before them",
      "When they lost to the loyalists in 1311, they left a lot of portals between their plane and Toroh. These dangerous half open portals host strange dangers, wonders and more; such is the origin of the Mafuzhek (Djinn).",
    ],
    members: [
      { name: "The Falcon", title: "god of the east trade wind", alignment: "Neutral Evil" },
      { name: "The Jackal", title: "Goddess of The Fishermen, the steady mast and the ocean grave", alignment: "Lawful Neutral" },
      { name: "The Stonefish", title: "god of dusk", alignment: "Chaotic Evil" },
    ],
  },
  { id: "keeper", name: "Ella-Lay Ellio", title: "Goddess of Rest", faction: "Loyalist", alignment: "Lawful Good",
    text: "loyalist god who was a planar keeper for other loyalist gods, holiday home vibes" },
];

// Country info, copied exactly from the setting notes. `lane` is an id in LANES.
// cities: [{ name, text }] - the country's cities (TBD until written).
// Notable people and historical events are mostly pulled from PEOPLE and EVENTS by lane.
// `history: [{ name, when, text? }]` adds historical events that aren't on the timeline
// (for minor countries); they are listed after the timeline events.
const COUNTRIES = [
  { lane: "toro",
    description: "Originating from a nomadic group of desert sailors this Warfare nation is forged on powerful ships I didn't find Marshall form and technique. Toro did not invent the medicine technology Science Magic that this region now has what they did invent the cold hard calculating more violence and destruction that Elvis Kingdoms are now so famous for",
    cultural: [
      { name: "Water bending", text: "Wizards bending water drive the small water craft of the Toro. Magic of the water becomes a secret dark art." },
      { name: "Mafuzhek", text: "Extra planar Djinn like creatures that originate from underwater planar portals and like to meddle in mortal affairs." },
    ],
    cities: TBD, facts: [
      { name: "Planar Portals", text: "the Toro occupy the most volcanically active area of ocean. This has some correlation the magic as there are doors to other realms all over. The Toro consider these sacred waiting rooms to the Gods and those that are safe to do so have temples as shrines. It is forbidden to enter a portal." },
    ] },
  { lane: "pcf", description: "[Note: name, type and description needed.] Splits from Sahadon around 2600.", cultural: TBD, cities: TBD, facts: TBD },
  { lane: "pcg", description: "[Note: name, type and description needed.] Splits from Sahadon around 2600.", cultural: TBD, cities: TBD, facts: TBD },
  { lane: "avia",
    description: "Perhaps the contrast to the Toro Avians Pioneers science democratic willing to wield their technology their Kingdom marked by great structures man built Islands and Towers that can be seen crossed the islands.",
    cultural: [
      { name: "the golden curse", text: "something about the genetics or environment means 5% or Avians have deformities in their fingers that prevent them from intense motion or heavy weights. This is considered a sign of being a signifying of royal blood. And most culturally paints their hands and arms gold to signify or have tattoos all over their arms. Special privileges are given to the cursed." },
      { name: "Balloons", text: TBD },
      { name: "Flying carpets", text: TBD },
    ],
    cities: TBD, facts: TBD },
  { lane: "torlius",
    description: "A female dominated kingdom focused on religion. The kingdom is built on the worship of Norhuba.",
    cultural: [
      { name: "Tortle folk", text: "Tortle folk are high population" },
    ],
    cities: TBD, facts: TBD },
  { lane: "rix",
    description: "A set of island colonies that was mostly forgotten after (first phase) and each former independent city states for a hundred years. When Avia began to encroach the great union brought the 6 largest states together under one leader.",
    cultural: [
      { name: "Matriarchal", text: "" },
    ],
    cities: TBD, facts: TBD },
  { lane: "hedria",
    description: TBD,
    cultural: TBD,
    cities: TBD, facts: TBD },
  { lane: "intite",
    description: "isolationist kingdom in southern west islands",
    cultural: TBD,
    cities: TBD, facts: TBD },
  { lane: "wechlekik", description: TBD, cultural: TBD, cities: TBD, facts: TBD },
  { lane: "ion", description: TBD, cultural: TBD, cities: TBD, facts: TBD },
  { lane: "pcl", description: "[Note: name, type and description needed.] Holds the left half of the old Avia lands.", cultural: TBD, cities: TBD, facts: TBD,
    history: [
      { name: "Appears, shortly after Placeholder M", when: "1690" },
      { name: "Disappears at the great event", when: "2000" },
      { name: "Comes back after 120 years, until the present", when: "2120" },
      { name: "Colonised by Toro", when: "2470" },
      { name: "Taken by New Hedria", when: "2800" },
      { name: "Back to its original", when: "2880" },
    ] },
  { lane: "pcm", description: "[Note: name, type and description needed.] Holds the right half of the old Avia lands.", cultural: TBD, cities: TBD, facts: TBD,
    history: [
      { name: "Appears", when: "1675" },
      { name: "Disappears at the great event", when: "2000" },
      { name: "Comes back after 120 years, until the present", when: "2120" },
      { name: "Colonised by Tezhous", when: "2470" },
      { name: "Taken by New Hedria", when: "2800" },
      { name: "Back to its original", when: "2880" },
    ] },
  { lane: "pcb", description: TBD, cultural: [
      { name: "Strongly atheistic", text: "They are a strongly atheistic country." },
      { name: "The Oath", text: "All Hedrians are raised in the 9 oaths, which is considered their law and justice system. They are cruel and heavy handed but extremely lawful. Their military is all paladins who wield 9 bladed swords to represent the oaths." },
    ], cities: TBD, facts: TBD,
    history: [
      { name: "Takes Toro's and Avia's colonies (L, F and M)", when: "2800" },
      { name: "The colonies return to their original", when: "2880" },
    ] },
  { lane: "pcc", description: TBD, cultural: TBD, cities: TBD, facts: TBD,
    history: [
      { name: "Breaks off from Toro as Yendo Isle", when: "1786" },
      { name: "Renamed The Fertile after Avia's spacecraft launches and fails", when: "2550" },
    ] },
  { lane: "pcd", description: "A melting pot of races with a history of chaos and instability. Every strange and chaotic trade and activity can be found in this dark pit of the islands.", cultural: [
      { name: "The Dark Pit", text: "The Dark Pit is somewhat literal in this massive island full of inhabited below-ground caverns." },
    ], cities: TBD, facts: TBD,
    history: [
      { name: "City states", when: "until 2500" },
      { name: "Becomes a monarchy", when: "2500" },
      { name: "Becomes guild run", when: "3000" },
    ] },
  { lane: "pch", description: "A country built on the Old Elves. This isolationist state has spent a thousand years focused on their internal culture and being self sufficient.", cultural: [
      { name: "Dreamers", text: "The Old Elves resemble much more the pale skin of the East than their Desert brothers. They are renowned for their divination, and many a caravan travels far to hear their prophecy." },
    ], cities: [
      { name: "Prith", text: "The mountainous capital. Falls to the Stone Giants in 3120." },
    ], facts: TBD },
  { lane: "pci", description: "Emerged out of the Toro 1700s republic. A warlord state.", cultural: TBD, cities: TBD, facts: TBD,
    history: [
      { name: "Part of Toroh", when: "until 1605" },
      { name: "Taken by Tezhous", when: "1605" },
      { name: "Toro holds it again", when: "1750" },
      { name: "Breaks free from a collapsing Toro", when: "1762" },
      { name: "Falls to regional warlords after the disaster", when: "2060" },
      { name: "Reunited by a family of warlords who claim the bloodline of the original Toroh", when: "2310" },
      { name: "Part of the Toro Treaty of States", when: "3350–3480" },
    ] },
  { lane: "misora", description: "The Merchant Syndicate runs the chain of islands.", cultural: [
      { name: "Trapped fairies", text: "trapped fairies used by their elite to sustain eternal life" },
    ], cities: TBD, facts: TBD,
    history: [
      { name: "Part of Toroh", when: "1312–1605" },
      { name: "then taken by Tezhous from 1605", when: "1605" },
      { name: "Toro takes it when Toro comes back", when: "1750" },
      { name: "Eminine gets it when Eminine breaks free", when: "1794" },
      { name: "no one owns it from around 2000", when: "c. 2000" },
      { name: "its own place again from around 3050", when: "c. 3050" },
      { name: "Fairy natives driven to extinction as the guild set up shop", when: "c. 3050" },
    ] },
  { lane: "pcj", description: TBD, cultural: TBD, cities: TBD, facts: TBD,
    history: [
      { name: "Appears", when: "1750" },
      { name: "Colonised by Toro, at the same time as L", when: "2470" },
      { name: "J again once Toro leaves", when: "2800" },
    ] },
  { lane: "pck", description: "A wilderness of mountains, claimed by Tezhous, but the mountain dwellers never really identified with Tezhous. They broke free in the most peaceful rebellion ever. Tezhous always saw Adoli's revolution as admirable feminist energy and protected Adolin.", cultural: [
      { name: "Mountainous anarchical people", text: "Mountainous anarchical people" },
    ], cities: TBD, facts: TBD,
    history: [
      { name: "Part of Tezhous", when: "until 1775" },
      { name: "Queen Adoli founds Adolin with a thousand people", when: "1775" },
      { name: "Becomes a Monarchy/Anarchy", when: "2100" },
      { name: "Forms the Toro Treaty of States with Toro", when: "3350" },
      { name: "The Toro Treaty of States reverts", when: "3480" },
    ] },
];

// Pantheons listed at the bottom of the Gods page. Each pantheon's name is its faction.
// Text copied exactly from the setting notes.
const PANTHEONS = [
  { id: "larencourt", name: "The Larencourt",
    description: "A pantheon concentrated around Larenshire",
    gods: [
      { name: "Kirarin", title: "Goddess Patron of Elves and wolves" },
      { name: "Elyir", title: "God Patron of Dwarves and Silver" },
      { name: "Varus", title: "God Patron of Humans and Beer" },
      { name: "Laren", title: "Patron of Larenshire" },
      { name: "Veilan", title: "God of divination" },
      { name: "Calio", title: "Goddess of Illusion" },
      { name: "Leodara", title: "Goddess of Alchemy" },
      { name: "Galika", title: "God of Charity" },
      { name: "Andius", title: "Goddess of Luck" },
      { name: "Thlodius", title: "God of Wind" },
      { name: "Jani", title: "Patron of Halflings and god of messengers" },
      { name: "Diast", title: "God of fire" },
    ] },
  { id: "first-five", name: "The First Five",
    gods: [
      { name: "Zonoz", title: "The Sun god" },
      { name: "Erie", title: "The moon god" },
      { name: "Sedlo", title: "The bell god" },
      { name: "Iris", title: "The elder twin" },
      { name: "Ithys", title: "The younger twin" },
    ] },
];
