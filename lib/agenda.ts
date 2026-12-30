export const blocks = [
  { name: "Building Communities That Matter", short: "Community", symbol: "✳" },
  { name: "The Developer Ecosystem", short: "DevRel", symbol: "✦" },
  { name: "Community as a Growth Engine", short: "Growth & GTM", symbol: "◉" },
];
export const india = "Asia/Kolkata";
export const experiences = [
  [
    "Beyond the Screen",
    "Meet fellow community builders from around the world through facilitated networking conversations. Discover shared interests, exchange experiences and build connections that last beyond the conference.",
  ],
  [
    "The Community Exchange",
    "Everyone has something to offer and something to learn. Share one thing you can help someone with and one challenge you would love support with.",
  ],
  [
    "Community Voices",
    "Submit questions, upvote conversations and help shape what speakers and panelists discuss.",
  ],
  [
    "Community Pulse",
    "Join live polls about industry challenges and emerging trends. See how your perspective compares with those of community and DevRel professionals around the world.",
  ],
];
const slots: [string, number, number, string, string, number?][] = [
  [
    "opening",
    0,
    15,
    "Opening address",
    "Connecting the People Who Connect the World",
  ],
  ["community-1", 0, 25, "Expert talk", "Community building · Talk 1"],
  ["community-2", 0, 25, "Expert talk", "Community building · Talk 2"],
  [
    "sustainability",
    0,
    45,
    "Panel discussion",
    "What Makes a Community Truly Sustainable?",
  ],
  ["community-3", 0, 25, "Expert talk", "Community building · Talk 3"],
  [
    "meet",
    0,
    15,
    "Networking",
    "Beyond the Screen: Meet Your Fellow Builders",
    0,
  ],
  ["devrel-1", 1, 25, "Expert talk", "Developer relations · Talk 1"],
  ["devrel-2", 1, 25, "Expert talk", "Developer relations · Talk 2"],
  [
    "ai",
    1,
    45,
    "Panel discussion",
    "The Future of DevRel in an AI-First World",
  ],
  ["devrel-3", 1, 25, "Expert talk", "Developer relations · Talk 3"],
  [
    "exchange",
    1,
    15,
    "Interactive networking",
    "The Community Exchange: Give Something, Ask Something",
    1,
  ],
  ["growth-1", 2, 25, "Expert talk", "GTM & growth · Talk 1"],
  ["growth-2", 2, 25, "Expert talk", "GTM & growth · Talk 2"],
  [
    "intersection",
    2,
    45,
    "Panel discussion",
    "Community, DevRel & GTM: Where Do They Intersect?",
  ],
  ["keynote", 2, 25, "Closing keynote", "The future of communities"],
  [
    "closing",
    2,
    15,
    "Closing ceremony",
    "Beyond CommunityConf: Where Do We Go From Here?",
  ],
];
export function schedule(start: number) {
  let cursor = start;
  return slots.map(([id, track, minutes, format, title, experience]) => {
    const from = cursor;
    cursor += minutes * 60000;
    return { id, track, minutes, format, title, experience, from, to: cursor };
  });
}
