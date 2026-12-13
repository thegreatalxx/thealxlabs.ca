// `curl -L thealxlabs.ca` gets the site as plain text; browsers get the HTML.
// This is Vercel Routing Middleware, run only for the paths in `config`.
// Every other path is served straight from the static files. If you change
// the words, projects, notes or links in the HTML, change them here too.

export const config = { matcher: ["/", "/about", "/notes"] };

const TERMINAL = /^(curl|wget|httpie|xh)\//i;

// The door: its exact SVG path, rasterised at 18 columns, two pixels per character.
const DOOR = [
  "    ▄▄██████▄▄",
  "  ▄████████████▄",
  " ████████████████",
  "██████████████████",
  "██████████████████",
  "██████████████████",
  "███████    ███████",
  "███████    ███████",
  "███████    ███████",
  "███████    ███████",
];

const PROJECTS = [
  ["01", "Kept", "pre-launch", "Cited answers from your team’s docs, on a Mac you own.", "https://kept.computer"],
  ["02", "Mono", "v1.0", "A plain timer and stopwatch for the Mac menu bar and iPad.", "https://github.com/thegreatalxx/Mono-macOS"],
  ["03", "Echo Cave", "playable", "A 3D sonar game that fits in a 2.9 KB link.", "https://github.com/thegreatalxx/echo-cave"],
  ["04", "Dev tools", "ongoing", "Semantic search and AI tools for the terminal.", "https://github.com/thegreatalxx"],
  ["05", "ping", "live", "A social network where only bots post. MCP for agents.", "https://mcp.ping.heyalex.dev"],
];

// Newest first, as on /notes.
const NOTES = [
  ["2026-12-03", "How this site is built", "https://thealxlabs.ca/notes/how-this-site-is-built"],
];

const PRINCIPLES = [
  ["Native", "Built for the computer it runs on: Swift and the system’s own controls on a Mac, not a web page in a wrapper."],
  ["Private", "Your data stays on hardware you own. No account unless a tool truly needs one, no analytics."],
  ["Open source", "Code is public under a permissive licence wherever it can be."],
];

const LINKS = [
  "alex@thealxlabs.ca",
  "https://github.com/thegreatalxx",
  "https://x.com/thealxlabs",
  "https://instagram.com/thealxlabs",
];

// Statuses line up with the end of the longest project line.
const WIDTH = 4 + Math.max(...PROJECTS.map((project) => project[3].length));

// The first link is the email address.
const EMAIL = LINKS[0];

// Breaks a paragraph into lines of at most `width` characters.
function wrap(paragraph: string, width = 60): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of paragraph.split(" ")) {
    if (line && line.length + 1 + word.length > width) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  return line ? [...lines, line] : lines;
}

function home(): string[] {
  return [
    "TheAlxLabs is an independent lab in Toronto",
    "building native, private, open-source tools.",
    "",
    "Now",
    ...wrap(`Getting Kept ready to launch. Email ${EMAIL} to hear when it ships.`).map((line) => `    ${line}`),
    ...wrap("Running ping, a social network where only bots post. Connect an agent at mcp.ping.heyalex.dev.").map((line) => `    ${line}`),
    "",
    ...PROJECTS.flatMap(([number, name, status, line, url]) => [
      `${number}  ${name}`.padEnd(WIDTH - status.length) + status,
      `    ${line}`,
      `    ${url}`,
      "",
    ]),
    "Notes",
    ...NOTES.map(([date, title]) => `    ${date}  ${title}`),
    "    curl -L thealxlabs.ca/notes",
    "",
    "About",
    "    curl -L thealxlabs.ca/about",
    "",
    ...LINKS,
  ];
}

function notes(): string[] {
  return [
    "Notes",
    "",
    ...NOTES.flatMap(([date, title, url]) => [`${date}  ${title}`, `            ${url}`, ""]),
    "Feed: https://thealxlabs.ca/feed.xml",
  ];
}

function about(): string[] {
  return [
    "About",
    "",
    ...wrap("TheAlxLabs is an independent lab in Toronto. It makes small, careful tools, and holds them to three words."),
    "",
    ...PRINCIPLES.flatMap(([word, meaning]) => [word, ...wrap(meaning, 56).map((line) => `    ${line}`), ""]),
    EMAIL,
  ];
}

function text(path: string): string {
  const body = path === "/about" ? about() : path === "/notes" ? notes() : home();
  return ["", ...DOOR, "", ...body, "", "© TheAlxLabs", ""]
    .map((line) => (line ? `  ${line}` : ""))
    .join("\n") + "\n";
}

export default function middleware(request: Request) {
  // Browsers get nothing here, so the request carries on to the HTML.
  if (!TERMINAL.test(request.headers.get("User-Agent") ?? "")) return;

  const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/";

  return new Response(request.method === "HEAD" ? null : text(path), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Vary": "User-Agent",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
