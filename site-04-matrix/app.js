/* ==========================================================================
   NOIR-OS · site-04-matrix
   Terminal parser (index.html) + client dashboard logic (clients/*.html)
   ========================================================================== */

/* --------------------------------------------------------------------------
   Shared: client roster. Mirrors _shared/clients.json. Kept inline so the
   site works when opened via file:// (no fetch/CORS).
   -------------------------------------------------------------------------- */

const AGENCY = {
  name: "NOIR & CO.",
  tagline: "Digital Agency · Bangalore",
  location: "Bangalore, India",
  services: [
    "AI Automation",
    "Software Development",
    "Web Development",
    "Social Media Management",
    "Brand Strategy",
    "Digital Marketing"
  ]
};

const CLIENTS = [
  {id:"01",slug:"vertex-dynamics",name:"Vertex Dynamics",industry:"Enterprise Tech",location:"New York, USA",region:"North America",tagline:"Infrastructure at scale.",color:"#D4AF37",year:"2023"},
  {id:"02",slug:"meridian-capital",name:"Meridian Capital",industry:"Finance",location:"San Francisco, USA",region:"North America",tagline:"Capital with conviction.",color:"#B8860B",year:"2024"},
  {id:"03",slug:"coastal-ventures",name:"Coastal Ventures",industry:"Real Estate",location:"Los Angeles, USA",region:"North America",tagline:"Waterfront, reimagined.",color:"#C0C0C0",year:"2023"},
  {id:"04",slug:"stellar-brands",name:"Stellar Brands",industry:"Lifestyle",location:"Miami, USA",region:"North America",tagline:"Always in season.",color:"#E5E4E2",year:"2025"},
  {id:"05",slug:"al-mansour-holdings",name:"Al-Mansour Holdings",industry:"Diversified",location:"Kuwait City, Kuwait",region:"Middle East",tagline:"A legacy, forward.",color:"#D4AF37",year:"2024"},
  {id:"06",slug:"gulf-pearl-trading",name:"Gulf Pearl Trading",industry:"Commodities",location:"Kuwait City, Kuwait",region:"Middle East",tagline:"Trade, distilled.",color:"#E6BE8A",year:"2023"},
  {id:"07",slug:"kuwait-falcon-logistics",name:"Kuwait Falcon Logistics",industry:"Logistics",location:"Kuwait City, Kuwait",region:"Middle East",tagline:"Move with precision.",color:"#B87333",year:"2024"},
  {id:"08",slug:"desert-rose-luxury",name:"Desert Rose Luxury",industry:"Hospitality",location:"Kuwait City, Kuwait",region:"Middle East",tagline:"Rarity, ritualized.",color:"#C8A882",year:"2025"},
  {id:"09",slug:"burj-azure-real-estate",name:"Burj Azure Real Estate",industry:"Real Estate",location:"Dubai, UAE",region:"Middle East",tagline:"Verticality as a lifestyle.",color:"#4A90E2",year:"2024"},
  {id:"10",slug:"dune-capital-partners",name:"Dune Capital Partners",industry:"Private Equity",location:"Dubai, UAE",region:"Middle East",tagline:"Patient capital. Sharp edges.",color:"#CD853F",year:"2023"},
  {id:"11",slug:"emirates-gold-traders",name:"Emirates Gold Traders",industry:"Precious Metals",location:"Dubai, UAE",region:"Middle East",tagline:"Weight in every gram.",color:"#D4AF37",year:"2024"},
  {id:"12",slug:"palm-horizon-hotels",name:"Palm Horizon Hotels",industry:"Hospitality",location:"Dubai, UAE",region:"Middle East",tagline:"Horizon, always included.",color:"#F4E4BC",year:"2025"},
  {id:"13",slug:"dubai-tech-ventures",name:"Dubai Tech Ventures",industry:"Venture Capital",location:"Dubai, UAE",region:"Middle East",tagline:"Founders, first.",color:"#4169E1",year:"2024"},
  {id:"14",slug:"outback-digital",name:"Outback Digital",industry:"Media",location:"Perth, Australia",region:"Oceania",tagline:"Stories from the edge.",color:"#CC5500",year:"2023"},
  {id:"15",slug:"sydney-harbour-group",name:"Sydney Harbour Group",industry:"Luxury Real Estate",location:"Sydney, Australia",region:"Oceania",tagline:"Above the water line.",color:"#5F9EA0",year:"2024"},
  {id:"16",slug:"kangaroo-creative",name:"Kangaroo Creative",industry:"Creative Agency",location:"Melbourne, Australia",region:"Oceania",tagline:"Leap-first thinking.",color:"#FF6B35",year:"2025"},
  {id:"17",slug:"melbourne-industries",name:"Melbourne Industries",industry:"Manufacturing",location:"Melbourne, Australia",region:"Oceania",tagline:"Built, not bought.",color:"#708090",year:"2023"},
  {id:"18",slug:"bengaluru-biotech",name:"Bengaluru Biotech",industry:"Biotech",location:"Bangalore, India",region:"South Asia",tagline:"Where cells meet code.",color:"#10B981",year:"2024"},
  {id:"19",slug:"royal-mysore-spices",name:"Royal Mysore Spices",industry:"FMCG",location:"Mysore, India",region:"South Asia",tagline:"Heat with lineage.",color:"#DC143C",year:"2023"},
  {id:"20",slug:"karnataka-textiles",name:"Karnataka Textiles",industry:"Textiles",location:"Bangalore, India",region:"South Asia",tagline:"Woven, not printed.",color:"#800020",year:"2024"},
  {id:"21",slug:"indiranagar-eats",name:"Indiranagar Eats",industry:"F&B",location:"Bangalore, India",region:"South Asia",tagline:"Neighborhood as menu.",color:"#F97316",year:"2025"},
  {id:"22",slug:"koramangala-tech-hub",name:"Koramangala Tech Hub",industry:"Coworking",location:"Bangalore, India",region:"South Asia",tagline:"Where Bangalore ships.",color:"#6366F1",year:"2023"},
  {id:"23",slug:"mg-road-fashion",name:"MG Road Fashion",industry:"Fashion",location:"Bangalore, India",region:"South Asia",tagline:"Dressed for the city.",color:"#EC4899",year:"2024"},
  {id:"24",slug:"whitefield-it-solutions",name:"Whitefield IT Solutions",industry:"IT Services",location:"Bangalore, India",region:"South Asia",tagline:"Quiet infrastructure.",color:"#0EA5E9",year:"2023"},
  {id:"25",slug:"jayanagar-jewels",name:"Jayanagar Jewels",industry:"Jewelry",location:"Bangalore, India",region:"South Asia",tagline:"Heirlooms in progress.",color:"#FBBF24",year:"2024"},
  {id:"26",slug:"electronic-city-systems",name:"Electronic City Systems",industry:"Enterprise Software",location:"Bangalore, India",region:"South Asia",tagline:"The ops layer.",color:"#14B8A6",year:"2025"},
  {id:"27",slug:"hsr-innovations",name:"HSR Innovations",industry:"Consumer Tech",location:"Bangalore, India",region:"South Asia",tagline:"Hardware, softened.",color:"#A855F7",year:"2024"},
  {id:"28",slug:"mumbai-mercantile",name:"Mumbai Mercantile",industry:"Trading House",location:"Mumbai, India",region:"South Asia",tagline:"The market, mediated.",color:"#EF4444",year:"2023"},
  {id:"29",slug:"delhi-dynamic-media",name:"Delhi Dynamic Media",industry:"Media",location:"New Delhi, India",region:"South Asia",tagline:"Capital attention.",color:"#F59E0B",year:"2024"},
  {id:"30",slug:"chennai-chronicles",name:"Chennai Chronicles",industry:"Publishing",location:"Chennai, India",region:"South Asia",tagline:"Long form, still loved.",color:"#7C3AED",year:"2025"},
  {id:"31",slug:"hyderabad-hype",name:"Hyderabad Hype",industry:"Events",location:"Hyderabad, India",region:"South Asia",tagline:"The night, on tempo.",color:"#EC4899",year:"2024"},
  {id:"32",slug:"goa-getaways",name:"Goa Getaways",industry:"Travel",location:"Goa, India",region:"South Asia",tagline:"Slow, with Wi-Fi.",color:"#06B6D4",year:"2025"}
];

/* --------------------------------------------------------------------------
   Tiny utilities
   -------------------------------------------------------------------------- */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function padRight(str, n) {
  str = String(str);
  if (str.length >= n) return str.slice(0, n - 1) + "\u2026";
  return str + " ".repeat(n - str.length);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function nowTs(offsetSec = 0) {
  const d = new Date(Date.now() - offsetSec * 1000);
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function clockStr() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}:${String(d.getSeconds()).padStart(2,"0")}`;
}

function dateStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

/* --------------------------------------------------------------------------
   Status bar — shared across all pages
   -------------------------------------------------------------------------- */

function mountStatusbar(opts = {}) {
  const el = $(".statusbar");
  if (!el) return;
  const {
    mode = "NORMAL",
    left = "~/noir-os",
    middle = "",
    clients = CLIENTS.length
  } = opts;
  el.innerHTML = `
    <span class="seg bg">${mode}</span>
    <span class="seg">${left}</span>
    <span class="spacer"></span>
    <span class="seg dim">${middle}</span>
    <span class="seg dim" id="sb-clock"></span>
    <span class="seg bg">${clients} clients</span>
  `;
  const tick = () => {
    const c = $("#sb-clock");
    if (c) c.textContent = `${dateStr()}  ${clockStr()}`;
  };
  tick();
  setInterval(tick, 1000);
}

/* ==========================================================================
   TERMINAL (index.html)
   ========================================================================== */

function initTerminal() {
  const term = $("#terminal");
  if (!term) return; // not on home page

  mountStatusbar({ mode: "TERM", left: "~/noir-os", middle: "insert `help` to begin" });

  /* State */
  const state = {
    busy: true,
    history: [],
    histIdx: -1,
    buffer: "",
    activeInputEl: null,
    activeCursorEl: null,
    lastFilter: null, // remember filter state for `ls` follow-ups
    filter: null,
    typingQueue: Promise.resolve()
  };

  /* Helpers to write to the terminal */
  function appendRaw(html) {
    const el = document.createElement("div");
    el.className = "term-line";
    el.innerHTML = html;
    term.appendChild(el);
    scrollToBottom();
    return el;
  }

  function appendLine(text = "", cls = "") {
    const el = document.createElement("div");
    el.className = "term-line" + (cls ? " " + cls : "");
    el.textContent = text;
    term.appendChild(el);
    scrollToBottom();
    return el;
  }

  function blank() { return appendLine(""); }

  function scrollToBottom() {
    requestAnimationFrame(() => { term.scrollTop = term.scrollHeight; });
  }

  /* Typewriter — queue so everything is orderly */
  function typeLine(text, cls = "", speed = 14) {
    state.typingQueue = state.typingQueue.then(() => new Promise(resolve => {
      const el = document.createElement("div");
      el.className = "term-line" + (cls ? " " + cls : "");
      term.appendChild(el);
      let i = 0;
      const t = setInterval(() => {
        if (i >= text.length) {
          clearInterval(t);
          scrollToBottom();
          resolve();
          return;
        }
        el.textContent += text[i++];
        scrollToBottom();
      }, speed);
    }));
    return state.typingQueue;
  }

  function instantLine(text = "", cls = "") {
    state.typingQueue = state.typingQueue.then(() => {
      appendLine(text, cls);
    });
    return state.typingQueue;
  }

  function instantHtml(html) {
    state.typingQueue = state.typingQueue.then(() => {
      appendRaw(html);
    });
    return state.typingQueue;
  }

  function sleep(ms) {
    state.typingQueue = state.typingQueue.then(() => new Promise(r => setTimeout(r, ms)));
    return state.typingQueue;
  }

  /* ----------------- Boot sequence ----------------- */

  const BOOT_BANNER = [
    "  _ _       _                        ",
    " | \\ | | ___ (_)_ __       ___  ___    ",
    " |  \\| |/ _ \\| | '__|____ / _ \\/ __|   ",
    " | |\\  | (_) | | | |_____| (_) \\__ \\   ",
    " |_| \\_|\\___/|_|_|        \\___/|___/   "
  ].join("\n");

  async function boot() {
    instantLine(BOOT_BANNER, "ascii");
    instantLine("NOIR & CO. · terminal portfolio · bangalore, IN", "dim");
    blank();
    await typeLine("noir-os v4.7 \u00b7 authenticated", "bright", 18);
    await typeLine("booting portfolio session...", "dim", 12);
    await sleep(160);
    await typeLine("[OK] 32 client records loaded", "ok", 8);
    await sleep(80);
    await typeLine("[OK] rendering canvas", "ok", 8);
    await sleep(80);
    await typeLine("[OK] keymap attached  (tab: autocomplete, \u2191/\u2193: history)", "ok", 6);
    await sleep(120);
    instantLine("");
    instantLine("type `help` or `ls` to begin.", "amber");
    instantLine("");
    state.typingQueue.then(() => {
      state.busy = false;
      newPromptLine();
    });
  }

  /* ----------------- Prompt / input ----------------- */

  function newPromptLine() {
    // finalize the previous input line (if any)
    if (state.activeInputEl) {
      state.activeInputEl.classList.remove("is-active");
    }
    const row = document.createElement("div");
    row.className = "term-line prompt-line";
    row.innerHTML = `
      <span class="prompt-sigil">noir@portfolio:~$</span>
      <span class="prompt-input is-active"></span>
      <span class="cursor"></span>
    `;
    term.appendChild(row);
    state.activeInputEl = $(".prompt-input", row);
    state.activeCursorEl = $(".cursor", row);
    state.buffer = "";
    scrollToBottom();
  }

  function renderBuffer() {
    if (!state.activeInputEl) return;
    state.activeInputEl.textContent = state.buffer;
  }

  /* ----------------- Commands ----------------- */

  function cmdHelp() {
    const rows = [
      ["help",                "list available commands"],
      ["ls",                  "list all 32 clients in a table"],
      ["open <id|slug>",      "open a client (e.g. `open 07` or `open goa-getaways`)"],
      ["filter <query>",      "filter by region or industry (try `filter bangalore`)"],
      ["random",              "jump to a random client"],
      ["about",               "about NOIR & CO."],
      ["services",            "list what we do"],
      ["whoami",              "session identity"],
      ["clear",               "clear the terminal"]
    ];
    instantLine("COMMANDS", "header");
    rows.forEach(([cmd, desc]) => {
      instantHtml(
        `<span class="amber" style="color:var(--amber);text-shadow:0 0 6px var(--amber-glow);">  ${padRight(cmd, 22)}</span>` +
        `<span class="dim">${escapeHtml(desc)}</span>`
      );
    });
    instantLine("");
    instantLine("tip  tab to autocomplete client slugs after `open`.", "dim");
  }

  function cmdLs(filter = null) {
    const list = filter ? filterClients(filter) : CLIENTS;
    instantHtml(
      `<div class="table header">
        <span>ID</span><span>CLIENT</span><span>INDUSTRY</span><span>LOCATION</span><span>YR</span>
      </div>`
    );
    list.forEach(c => {
      const slug = c.slug;
      instantHtml(
        `<div class="table-row" data-slug="${slug}" data-id="${c.id}">
          <span class="t-id">${c.id}</span>
          <span class="t-name">${escapeHtml(c.name)}</span>
          <span class="t-industry">${escapeHtml(c.industry)}</span>
          <span class="t-loc">${escapeHtml(c.location)}</span>
          <span class="t-year">${c.year}</span>
        </div>`
      );
    });
    instantLine("");
    instantLine(`${list.length} record${list.length === 1 ? "" : "s"}. run \`open <id>\` to view a client.`, "dim");
  }

  function cmdAbout() {
    const lines = [
      ["NOIR & CO.",                       "header"],
      ["bangalore \u2022 est. 2020",       "dim"],
      ["",                                  ""],
      ["a digital agency run by engineers, writers, and designers who", ""],
      ["would rather ship than pitch. we split our time between web,",  ""],
      ["software, AI automation, social, brand, and paid media \u2014",  ""],
      ["because a single discipline rarely solves a real problem.",     ""],
      ["",                                  ""],
      ["32 clients \u2022 4 regions \u2022 5 years",            "amber"]
    ];
    lines.forEach(([t, cls]) => instantLine(t, cls));
  }

  function cmdServices() {
    instantLine("SERVICES", "header");
    AGENCY.services.forEach(s => instantLine("  \u2022 " + s));
  }

  function cmdWhoami() {
    instantLine("noir@portfolio \u00b7 visitor@" + dateStr() + " " + clockStr(), "amber");
    instantLine("session: portfolio-v4.7  role: guest  tty: /dev/ttyN0", "dim");
  }

  function cmdClear() {
    term.innerHTML = "";
  }

  function filterClients(q) {
    const needle = q.toLowerCase().trim();
    if (!needle) return CLIENTS;
    return CLIENTS.filter(c =>
      c.region.toLowerCase().includes(needle) ||
      c.industry.toLowerCase().includes(needle) ||
      c.location.toLowerCase().includes(needle) ||
      c.name.toLowerCase().includes(needle)
    );
  }

  function cmdFilter(arg) {
    if (!arg) {
      instantLine("usage: filter <region|industry|location|name>", "dim");
      return;
    }
    const list = filterClients(arg);
    if (!list.length) {
      instantLine(`no matches for "${arg}"`, "err");
      return;
    }
    instantLine(`filter: ${arg}  (${list.length} match${list.length === 1 ? "" : "es"})`, "amber");
    cmdLs(arg);
  }

  function findClient(needle) {
    const n = needle.toLowerCase().trim();
    if (!n) return null;
    return CLIENTS.find(c =>
      c.id === n || c.slug === n || c.slug.startsWith(n) || c.name.toLowerCase() === n
    );
  }

  function cmdOpen(arg) {
    if (!arg) {
      instantLine("usage: open <id|slug>   e.g.  open 07   or   open goa-getaways", "dim");
      return;
    }
    const client = findClient(arg);
    if (!client) {
      instantLine(`open: no such client "${arg}"`, "err");
      return;
    }
    instantLine(`opening ${client.name}...`, "amber");
    state.typingQueue.then(() => {
      runLoadingSequence(client);
    });
  }

  function cmdRandom() {
    const client = CLIENTS[Math.floor(Math.random() * CLIENTS.length)];
    instantLine(`random \u2192 ${client.name} (${client.slug})`, "amber");
    state.typingQueue.then(() => runLoadingSequence(client));
  }

  /* ----------------- Loading overlay transition ----------------- */

  function runLoadingSequence(client) {
    const overlay = $("#loading-overlay");
    const bar = $(".loading-bar-fill");
    const pct = $(".loading-pct");
    const log = $(".loading-log");
    const clientLbl = $(".loading-client");
    const ascii = $(".loading-ascii");

    overlay.classList.add("active");
    clientLbl.textContent = `>\u00a0${client.id}\u00a0\u00b7\u00a0${client.name}`;
    ascii.style.color = client.color;
    ascii.style.textShadow = `0 0 14px ${client.color}44`;
    ascii.textContent = makeAsciiLogo(client.name, "large");

    const steps = [
      "resolving route...",
      "fetching profile.txt...",
      "unpacking work/",
      "indexing deliverables",
      "warming metrics.log",
      "ready"
    ];
    let p = 0;
    let stepIdx = 0;

    const iv = setInterval(() => {
      p += 2 + Math.random() * 4;
      if (p > 100) p = 100;
      bar.style.width = p + "%";
      pct.textContent = `[ ${Math.floor(p).toString().padStart(3)}% ]`;
      const nextStep = Math.min(steps.length - 1, Math.floor((p / 100) * steps.length));
      if (nextStep !== stepIdx) {
        stepIdx = nextStep;
        log.textContent = `> ${steps[stepIdx]}`;
      }
      if (p >= 100) {
        clearInterval(iv);
        setTimeout(() => {
          location.href = `clients/${client.slug}.html`;
        }, 340);
      }
    }, 32);
  }

  /* ----------------- Command dispatch ----------------- */

  function execute(raw) {
    const line = raw.trim();
    // echo
    const el = state.activeInputEl;
    if (el) el.textContent = raw;
    // freeze the previous cursor
    if (state.activeCursorEl) {
      state.activeCursorEl.remove();
      state.activeCursorEl = null;
    }

    if (!line) {
      newPromptLine();
      return;
    }

    state.history.push(line);
    state.histIdx = state.history.length;

    const [cmd, ...rest] = line.split(/\s+/);
    const arg = rest.join(" ");

    state.busy = true;

    switch (cmd.toLowerCase()) {
      case "help":     cmdHelp(); break;
      case "?":        cmdHelp(); break;
      case "ls":       cmdLs(); break;
      case "dir":      cmdLs(); break;
      case "open":     cmdOpen(arg); break;
      case "cd":       cmdOpen(arg); break;
      case "filter":   cmdFilter(arg); break;
      case "grep":     cmdFilter(arg); break;
      case "random":   cmdRandom(); break;
      case "about":    cmdAbout(); break;
      case "services": cmdServices(); break;
      case "whoami":   cmdWhoami(); break;
      case "clear":    cmdClear(); break;
      case "exit":     instantLine("logout", "dim"); instantLine("connection closed.", "err"); break;
      default:
        instantLine(`${cmd}: command not found. try \`help\`.`, "err");
    }

    // once all queued output is flushed, draw a fresh prompt
    state.typingQueue.then(() => {
      state.busy = false;
      newPromptLine();
    });
  }

  /* ----------------- Tab autocomplete ----------------- */

  function autocomplete(buf) {
    const m = buf.match(/^(open|cd)\s+(.*)$/i);
    if (!m) {
      // no arg context — try completing the command itself
      const cmds = ["help", "ls", "open", "filter", "random", "about", "services", "whoami", "clear"];
      const prefix = buf.toLowerCase();
      const hits = cmds.filter(c => c.startsWith(prefix));
      if (hits.length === 1) return hits[0];
      return null;
    }
    const [, verb, rest] = m;
    const prefix = rest.toLowerCase();
    const hits = CLIENTS.filter(c => c.slug.startsWith(prefix) || c.id.startsWith(prefix));
    if (hits.length === 1) return `${verb} ${hits[0].slug}`;
    if (hits.length > 1) {
      instantLine(hits.map(h => h.slug).join("   "), "dim");
      // fresh prompt after suggestions
      state.typingQueue.then(() => {
        newPromptLine();
        // restore buffer
        state.buffer = buf;
        renderBuffer();
      });
      return buf; // no single-hit completion
    }
    return null;
  }

  /* ----------------- Keyboard ----------------- */

  function onKey(e) {
    if (state.busy) {
      // allow scroll keys but block typing during boot or busy output
      if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      cmdClear();
      newPromptLine();
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      if (state.activeCursorEl) {
        state.activeCursorEl.remove();
        state.activeCursorEl = null;
      }
      if (state.activeInputEl) {
        state.activeInputEl.textContent = state.buffer + "^C";
      }
      state.buffer = "";
      newPromptLine();
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      execute(state.buffer);
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      state.buffer = state.buffer.slice(0, -1);
      renderBuffer();
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const result = autocomplete(state.buffer);
      if (result) {
        state.buffer = result;
        renderBuffer();
      }
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!state.history.length) return;
      state.histIdx = Math.max(0, state.histIdx - 1);
      state.buffer = state.history[state.histIdx] || "";
      renderBuffer();
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!state.history.length) return;
      state.histIdx = Math.min(state.history.length, state.histIdx + 1);
      state.buffer = state.history[state.histIdx] || "";
      renderBuffer();
      return;
    }

    // printable characters only
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      state.buffer += e.key;
      renderBuffer();
    }
  }

  window.addEventListener("keydown", onKey);

  // Click inside a table-row in ls output opens that client
  term.addEventListener("click", e => {
    const row = e.target.closest(".table-row");
    if (row) {
      const slug = row.getAttribute("data-slug");
      const client = CLIENTS.find(c => c.slug === slug);
      if (client) {
        instantLine(`> open ${slug}`, "amber");
        runLoadingSequence(client);
      }
      return;
    }
    // re-focus: keeps cursor visible when the user clicks anywhere
    window.focus();
  });

  // Kick off
  boot();
}

/* ==========================================================================
   CLIENT PAGE
   ========================================================================== */

/* ---- ASCII logo generation --------------------------------------------- */

// A bitmap font of uppercase A-Z, 0-9, space, &, -, .  (5 columns x 5 rows)
// "#" = filled, "." = empty
const FIG_FONT = {
  "A": ["#####","#...#","#####","#...#","#...#"],
  "B": ["####.","#...#","####.","#...#","####."],
  "C": ["#####","#....","#....","#....","#####"],
  "D": ["####.","#...#","#...#","#...#","####."],
  "E": ["#####","#....","####.","#....","#####"],
  "F": ["#####","#....","####.","#....","#...."],
  "G": ["#####","#....","#.###","#...#","#####"],
  "H": ["#...#","#...#","#####","#...#","#...#"],
  "I": ["#####","..#..","..#..","..#..","#####"],
  "J": ["#####","....#","....#","#...#","#####"],
  "K": ["#...#","#..#.","###..","#..#.","#...#"],
  "L": ["#....","#....","#....","#....","#####"],
  "M": ["#...#","##.##","#.#.#","#...#","#...#"],
  "N": ["#...#","##..#","#.#.#","#..##","#...#"],
  "O": ["#####","#...#","#...#","#...#","#####"],
  "P": ["#####","#...#","#####","#....","#...."],
  "Q": ["#####","#...#","#.#.#","#..##","#####"],
  "R": ["#####","#...#","####.","#.#..","#..##"],
  "S": ["#####","#....","#####","....#","#####"],
  "T": ["#####","..#..","..#..","..#..","..#.."],
  "U": ["#...#","#...#","#...#","#...#","#####"],
  "V": ["#...#","#...#","#...#",".#.#.","..#.."],
  "W": ["#...#","#...#","#.#.#","##.##","#...#"],
  "X": ["#...#",".#.#.","..#..",".#.#.","#...#"],
  "Y": ["#...#",".#.#.","..#..","..#..","..#.."],
  "Z": ["#####","...#.","..#..",".#...","#####"],
  "0": ["#####","#..##","#.#.#","##..#","#####"],
  "1": ["..#..",".##..","..#..","..#..","#####"],
  "2": ["#####","....#","#####","#....","#####"],
  "3": ["#####","....#","#####","....#","#####"],
  "4": ["#...#","#...#","#####","....#","....#"],
  "5": ["#####","#....","#####","....#","#####"],
  "6": ["#####","#....","#####","#...#","#####"],
  "7": ["#####","....#","...#.","..#..","..#.."],
  "8": ["#####","#...#","#####","#...#","#####"],
  "9": ["#####","#...#","#####","....#","#####"],
  " ": [".....",".....",".....",".....","....."],
  ".": [".....",".....",".....",".....","..#.."],
  "&": [".##..","#..#.",".##.#","#..#.",".##.#"],
  "-": [".....",".....","#####",".....","....."],
  "'": ["..#..","..#..",".....",".....","....."]
};

const BLOCK_ON = "\u2588\u2588"; // full-width heavy block, two chars for aspect
const BLOCK_OFF = "  ";

function makeAsciiLogo(text, size = "dashboard") {
  const clean = text.toUpperCase().replace(/[^A-Z0-9 \.&\-']/g, "");
  let lines = [];
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    let row = "";
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const glyph = FIG_FONT[ch] || FIG_FONT[" "];
      const rowStr = glyph[r];
      for (let c = 0; c < rowStr.length; c++) {
        row += rowStr[c] === "#" ? BLOCK_ON : BLOCK_OFF;
      }
      row += "  "; // letter spacing
    }
    lines.push(row);
  }
  return lines.join("\n");
}

function makeAsciiBoxed(name) {
  // Compact box-drawing rendering for names >12 chars — keeps logo pane clean
  const top    = "\u256D" + "\u2500".repeat(name.length + 4) + "\u256E";
  const mid    = "\u2502  " + name + "  \u2502";
  const bot    = "\u2570" + "\u2500".repeat(name.length + 4) + "\u256F";
  const accent = "\u2574\u2500\u2500" + "\u25AC".repeat(Math.max(0, name.length - 4)) + "\u2500\u2500\u2576";
  return [top, mid, bot, "", accent].join("\n");
}

function pickAsciiForClient(client) {
  const name = client.name;
  // Use the blocky figlet-like font for short names; a box-drawn frame for long.
  if (name.replace(/\s+/g, "").length <= 13) {
    return makeAsciiLogo(name);
  }
  // fall back to a multi-line render: first word on top, rest on bottom
  const parts = name.split(" ");
  const cap = 13;
  if (parts[0].length <= cap && name.length - parts[0].length - 1 <= cap) {
    const top = parts[0];
    const bot = parts.slice(1).join(" ");
    return makeAsciiLogo(top) + "\n" + makeAsciiLogo(bot);
  }
  return makeAsciiBoxed(name);
}

/* ---- Client dashboard init -------------------------------------------- */

function initClientPage() {
  const wrap = $("#client");
  if (!wrap) return;

  const slug = wrap.getAttribute("data-slug");
  const client = CLIENTS.find(c => c.slug === slug);
  if (!client) return;

  // Accent color
  document.documentElement.style.setProperty("--client-accent", client.color);

  // Prev / next in list order (wrap-around)
  const idx = CLIENTS.findIndex(c => c.slug === slug);
  const prev = CLIENTS[(idx - 1 + CLIENTS.length) % CLIENTS.length];
  const next = CLIENTS[(idx + 1) % CLIENTS.length];

  // Status bar
  mountStatusbar({
    mode: "CLIENT",
    left: `~/clients/${client.slug}`,
    middle: `${client.industry} \u00b7 ${client.year}`
  });

  // ASCII logo
  const logoEl = $(".client-logo");
  if (logoEl) {
    const art = pickAsciiForClient(client);
    logoEl.textContent = art;
    // for very long names, shrink
    if (client.name.length > 18) logoEl.classList.add("small");
  }

  // Set hint-bar prev/next
  $("#hint-prev").textContent = prev.slug;
  $("#hint-next").textContent = next.slug;
  $("#hint-prev").setAttribute("href", `${prev.slug}.html`);
  $("#hint-next").setAttribute("href", `${next.slug}.html`);

  // Keyboard nav
  window.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    const k = e.key.toLowerCase();
    if (k === "h") { e.preventDefault(); window.location.href = `${prev.slug}.html`; }
    else if (k === "l") { e.preventDefault(); window.location.href = `${next.slug}.html`; }
    else if (k === "q" || k === "escape") { e.preventDefault(); window.location.href = "../index.html"; }
    else if (k === "r") { e.preventDefault(); const r = CLIENTS[Math.floor(Math.random()*CLIENTS.length)]; window.location.href = `${r.slug}.html`; }
  });

  // File tree behavior
  initFileTree(client);

  // Metrics log
  initMetricsLog(client);
}

/* ---- File-tree interactions ------------------------------------------ */

const PREVIEW_TEMPLATES = {
  "web": client => `
    <div class="preview-label"><span>preview</span><span class="path">web/index.tsx</span></div>
    <div class="preview-frame">
      <div class="mock-web">
        <div class="mock-nav">
          <span class="logo">${escapeHtml(client.name.split(" ").map(w => w[0]).join("").slice(0,3))}</span>
          <span>work</span><span>about</span><span>contact</span>
        </div>
        <div class="mock-hero">
          <div class="h">${escapeHtml(client.tagline)}</div>
          <div class="p">${escapeHtml(client.name)} — ${escapeHtml(client.industry.toLowerCase())} based in ${escapeHtml(client.location)}.</div>
          <span class="mock-cta">\u2192 get in touch</span>
        </div>
        <div class="mock-grid">
          <div>CASE 01</div><div>CASE 02</div><div>CASE 03</div>
        </div>
      </div>
    </div>`,

  "social": client => `
    <div class="preview-label"><span>preview</span><span class="path">social/Q3/post-01.png</span></div>
    <div class="preview-frame">
      <div class="mock-social">
        <div class="tile">
          <div class="hash">#${client.slug.replace(/-/g,"")}</div>
          ${escapeHtml(client.tagline)}
        </div>
        <div class="tile b">
          <span>${escapeHtml(client.name.toUpperCase())}</span>
        </div>
        <div class="tile c">
          ${escapeHtml(client.metrics || "+189%")}<br/>growth
        </div>
      </div>
    </div>`,

  "code": client => `
    <div class="preview-label"><span>preview</span><span class="path">ai-agent/router.py</span></div>
    <div class="preview-frame">
      <div class="mock-code">
<span class="com"># noir-os \u00b7 ${escapeHtml(client.slug)} \u00b7 agent router</span>
<span class="kw">from</span> noir <span class="kw">import</span> Agent, Brief, Tool

<span class="kw">class</span> <span class="fn">${escapeHtml(client.name.replace(/[^A-Za-z]/g, ""))}Router</span>(Agent):
    brand = <span class="str">"${escapeHtml(client.name)}"</span>
    tone  = <span class="str">"${escapeHtml(client.tagline)}"</span>

    <span class="kw">def</span> <span class="fn">route</span>(self, brief: Brief) -> Tool:
        <span class="kw">if</span> brief.channel == <span class="str">"social"</span>:
            <span class="kw">return</span> Tool(<span class="str">"social-copywriter"</span>)
        <span class="kw">if</span> brief.channel == <span class="str">"web"</span>:
            <span class="kw">return</span> Tool(<span class="str">"narrative-editor"</span>)
        <span class="kw">return</span> Tool(<span class="str">"generalist"</span>, temperature=<span class="num">0.7</span>)
      </div>
    </div>`,

  "pdf": client => `
    <div class="preview-label"><span>preview</span><span class="path">brand/guidelines.pdf</span></div>
    <div class="preview-frame">
      <div class="mock-pdf">
        <div class="bar h"></div>
        <div class="bar m"></div>
        <div class="bar l"></div>
        <div class="bar m"></div>
        <div class="bar s"></div>
        <div class="bar l"></div>
        <div class="swatch">
          <div style="background:${client.color};"></div>
          <div style="background:#0a0a0a;"></div>
          <div style="background:#f6b03c;"></div>
          <div style="background:#e8e8e8;"></div>
        </div>
      </div>
    </div>`,

  "ad": client => `
    <div class="preview-label"><span>preview</span><span class="path">ads/launch-q2.jpg</span></div>
    <div class="preview-frame">
      <div class="mock-ad">
        <div class="h">${escapeHtml(client.tagline)}</div>
        <div class="meta">
          <span>${escapeHtml(client.name.toUpperCase())}</span>
          <span>${client.year}</span>
        </div>
      </div>
    </div>`
};

function initFileTree(client) {
  const tree = $(".work .tree");
  const preview = $(".work .preview");
  if (!tree || !preview) return;

  tree.addEventListener("mouseover", e => {
    const row = e.target.closest(".tree-line.file");
    if (!row) return;
    $$(".tree-line.file", tree).forEach(r => r.classList.remove("active"));
    row.classList.add("active");
    const kind = row.getAttribute("data-kind") || "web";
    const template = PREVIEW_TEMPLATES[kind] || PREVIEW_TEMPLATES.web;
    preview.innerHTML = template(client);
  });

  tree.addEventListener("click", e => {
    const row = e.target.closest(".tree-line.file");
    if (!row) return;
    $$(".tree-line.file", tree).forEach(r => r.classList.remove("active"));
    row.classList.add("active");
    const kind = row.getAttribute("data-kind") || "web";
    const template = PREVIEW_TEMPLATES[kind] || PREVIEW_TEMPLATES.web;
    preview.innerHTML = template(client);
  });

  // Init: show the first file
  const first = $(".tree-line.file", tree);
  if (first) {
    first.classList.add("active");
    const kind = first.getAttribute("data-kind") || "web";
    preview.innerHTML = (PREVIEW_TEMPLATES[kind] || PREVIEW_TEMPLATES.web)(client);
  }
}

/* ---- Metrics log stream ----------------------------------------------- */

function initMetricsLog(client) {
  const log = $(".log");
  if (!log) return;

  const m = client.metricsData || {};
  const templates = [
    { lvl: "info",  msg: `boot \u00b7 session established for ${client.slug}` },
    { lvl: "OK",    msg: `handshake \u00b7 api.noir-os \u00b7 200 OK` },
    { lvl: "info",  msg: `route \u2192 ${client.slug}.html` },
    { lvl: "OK",    msg: `growth baseline \u2192 <span class="metric">${m.growth}</span>` },
    { lvl: "info",  msg: `reach aggregated \u2192 <span class="metric">${m.reach}</span>` },
    { lvl: "OK",    msg: `engagement delta \u2192 <span class="metric">${m.engagement}</span>` },
    { lvl: "info",  msg: `campaign window \u2022 ${client.year} Q2\u2192Q4` },
    { lvl: "info",  msg: `services activated \u2192 ${m.services}` },
    { lvl: "OK",    msg: `kpi review \u2022 targets exceeded (3/3)` },
    { lvl: "warn",  msg: `creative load \u2192 next slot opens 2025-06-18` },
    { lvl: "info",  msg: `crm sync \u2022 ${client.location}` },
    { lvl: "OK",    msg: `retention lift \u2022 <span class="metric">${m.growth}</span> YoY` },
    { lvl: "info",  msg: `next sprint \u2192 brand audit + paid expansion` }
  ];

  let i = 0;
  function push() {
    const t = templates[i % templates.length];
    const offset = (templates.length - i) * 7;
    const line = document.createElement("div");
    line.className = "log-line";
    const lvlClass = t.lvl === "OK" ? "info" : (t.lvl === "warn" ? "warn" : "info");
    const lvl = t.lvl === "OK" ? "OK" : (t.lvl === "warn" ? "WARN" : "INFO");
    line.innerHTML = `<span class="ts">[${nowTs(offset)}]</span>  <span class="lvl ${lvlClass}">${lvl}</span>  ${t.msg}`;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
    i++;
    if (i > 200) {
      // drop oldest
      while (log.children.length > 120) log.removeChild(log.firstChild);
    }
  }

  // Seed the log with the template set so it feels full on first paint
  for (let k = 0; k < templates.length; k++) push();

  // Keep it live with occasional additional lines
  const liveTemplates = [
    () => ({ lvl: "info", msg: `pulse \u00b7 impressions <span class="metric">+${Math.floor(Math.random()*2400+800).toLocaleString()}</span> / hr` }),
    () => ({ lvl: "info", msg: `signal \u00b7 ${["social","web","ads","crm","search"][Math.floor(Math.random()*5)]} +<span class="metric">${Math.floor(Math.random()*30+3)}%</span>` }),
    () => ({ lvl: "OK",   msg: `handoff \u00b7 asset batch ${String(Math.floor(Math.random()*900+100)).padStart(3,"0")} shipped` }),
    () => ({ lvl: "warn", msg: `queue \u00b7 ${Math.floor(Math.random()*12+1)} briefs pending review` })
  ];

  setInterval(() => {
    const t = liveTemplates[Math.floor(Math.random() * liveTemplates.length)]();
    const line = document.createElement("div");
    line.className = "log-line";
    const lvlClass = t.lvl === "OK" ? "info" : (t.lvl === "warn" ? "warn" : "info");
    const lvl = t.lvl === "OK" ? "OK" : (t.lvl === "warn" ? "WARN" : "INFO");
    line.innerHTML = `<span class="ts">[${nowTs(0)}]</span>  <span class="lvl ${lvlClass}">${lvl}</span>  ${t.msg}`;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
    while (log.children.length > 120) log.removeChild(log.firstChild);
  }, 2600);
}

/* ==========================================================================
   BOOT
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initTerminal();
  initClientPage();
});
