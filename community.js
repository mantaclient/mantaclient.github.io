const LIVE_API = "";

const DRILLS = [
  { id: "combo", name: "Sword combos", unit: "hits", tip: "Longest combo: hits under 1.25 s apart, getting hit ends it." },
  { id: "stunslam", name: "Stun-slam", unit: "slams", tip: "Shield broken and mace landed before touching the ground." },
  { id: "xbowcart", name: "Crossbow carting", unit: "damage", tip: "Most damage from one crossbow cart." },
  { id: "bowcart", name: "Bow carting", unit: "damage", tip: "Most damage from one Flame bow cart." },
  { id: "swap", name: "Attribute swapping", unit: "swaps", tip: "Most swap hits landed in a row." },
  { id: "lungeswap", name: "Lunge swaps", unit: "blocks", tip: "Furthest gap crossed with a spear lunge into a mace hit." }
];

const BADGES = {
  beta: { name: "Beta tester", desc: "Played Manta during the beta." },
  ach_100_kills: { name: "Century", desc: "Their first 100 kills." },
  ach_10_days: { name: "Ten Days", desc: "Played on 10 different days." },
  ach_100_hours: { name: "Hundred Hours", desc: "Played for 100 hours." },
  ach_pass: { name: "Pass Master", desc: "Reached tier 30 of a season pass." },
  ach_secret: { name: "Night Owl", desc: "Played 30 days in a row." }
};

const CAPES = { manta: "Manta", galaxy: "Galaxy", royal: "Royal", sunset: "Sunset", carbon: "Carbon" };

const SAMPLE_NAMES = ["Steve", "Alex", "Sunny", "Kai", "Noor", "Zuri", "Ravi", "Mila", "Jonas", "Yuki", "Omar", "Ella", "Tane", "Luca", "Ines", "Dev", "Hana", "Finn", "Aroha", "Sami"];
const SAMPLE_COUNTRIES = ["AU", "US", "GB", "AU", "NZ", "DE", "IN", "BR", "SE", "JP", "EG", "CA", "NZ", "IT", "ES", "IN", "KR", "IE", "NZ", "FI"];
const SAMPLE_HEADS = ["steve", "alex", "sunny", "kai", "noor", "zuri"];
const SAMPLE_MAX = { combo: 38, stunslam: 24, xbowcart: 96, bowcart: 84, swap: 30, lungeswap: 19 };

function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function samplePlayer(i) {
  const name = SAMPLE_NAMES[i];
  const r = seeded(i * 97 + 13);
  const drills = {};
  for (const d of DRILLS) drills[d.id] = Math.max(1, Math.round(SAMPLE_MAX[d.id] * (0.35 + r() * 0.65)));
  const capeIds = Object.keys(CAPES);
  const badgeIds = Object.keys(BADGES).filter((_, k) => k === 0 || r() > 0.45);
  return {
    name,
    uuid: "sample-" + name.toLowerCase(),
    head: "skins/" + SAMPLE_HEADS[i % SAMPLE_HEADS.length] + ".png",
    skin: i % 2 ? "MHF_Alex" : "MHF_Steve",
    slim: i % 2 === 1,
    country: SAMPLE_COUNTRIES[i],
    since: "2026-" + String(9 + (i % 3)).padStart(2, "0"),
    server: i % 3 === 0 ? "Manta Practice" : i % 3 === 1 ? "MCPVP" : null,
    cape: capeIds[i % capeIds.length],
    badges: badgeIds,
    drills
  };
}

const SAMPLE_PLAYERS = SAMPLE_NAMES.map((_, i) => samplePlayer(i));

function sampleBoard(drill, country) {
  return SAMPLE_PLAYERS
    .filter(p => !country || p.country === country)
    .map(p => ({ name: p.name, uuid: p.uuid, head: p.head, country: p.country, score: p.drills[drill] }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .map((e, i) => ({ ...e, rank: i + 1 }));
}

function sampleProfile(name) {
  const p = SAMPLE_PLAYERS.find(x => x.name.toLowerCase() === name.toLowerCase());
  if (!p) return null;
  const ranks = {};
  for (const d of DRILLS) ranks[d.id] = sampleBoard(d.id).find(e => e.name === p.name).rank;
  return { ...p, ranks };
}

const SAMPLE_SUGGESTIONS = [
  { id: 1, title: "Keystrokes and CPS on the HUD", body: "Show WASD, mouse buttons and clicks per second as a movable HUD element.", category: "Client mods", status: "added", votes: 142, date: "2026-10-02" },
  { id: 2, title: "Ranked practice queue", body: "Queue into 1v1s against other Manta players at a similar skill level.", category: "PvP practice", status: "planned", votes: 118, date: "2026-10-11" },
  { id: 3, title: "Replay a fight from a clip", body: "Open a saved clip as a 3D replay so I can watch it from any angle.", category: "Client mods", status: "open", votes: 87, date: "2026-10-19" },
  { id: 4, title: "Cape preview on the website", body: "Let me see every cape on a 3D player before unlocking it.", category: "Cosmetics", status: "in-progress", votes: 64, date: "2026-11-01" },
  { id: 5, title: "Import settings from another client", body: "Bring over keybinds, HUD layout and FOV from the client I used before.", category: "Launcher", status: "planned", votes: 59, date: "2026-11-04" },
  { id: 6, title: "Block hitting drill", body: "A drill for shield timing against a bot that swaps between sword and axe.", category: "PvP practice", status: "open", votes: 41, date: "2026-11-12" },
  { id: 7, title: "Dark and light launcher themes", body: "A light theme for daytime and a pure black one for OLED screens.", category: "Launcher", status: "open", votes: 33, date: "2026-11-20" },
  { id: 8, title: "Paid cape bundles", body: "Sell exclusive capes in packs.", category: "Cosmetics", status: "not-planned", votes: 12, date: "2026-11-22" },
  { id: 9, title: "Country flag on leaderboards", body: "Pick a country in settings and show it next to my name on the boards.", category: "Website", status: "added", votes: 27, date: "2026-11-25" }
];

const STATUS = { open: "Open", planned: "Planned", "in-progress": "In progress", added: "Added", "not-planned": "Not planned" };
const CATEGORIES = ["Launcher", "Client mods", "PvP practice", "Cosmetics", "Friends & parties", "Website", "Other"];

async function api(path, fallback) {
  if (!LIVE_API) return fallback();
  const r = await fetch(LIVE_API + path);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const countryName = code => { try { return new Intl.DisplayNames(["en"], { type: "region" }).of(code); } catch { return code; } };
const headUrl = p => p.head || "https://mc-heads.net/avatar/" + encodeURIComponent(p.uuid) + "/40";
const profileUrl = name => "profile.html?u=" + encodeURIComponent(name);
const monthYear = ym => new Date(ym + "-01T00:00:00").toLocaleDateString("en", { month: "long", year: "numeric" });

function sampleNote() {
  if (LIVE_API) return;
  const n = $("[data-sample]");
  if (n) n.hidden = false;
}

async function initProfile() {
  const name = (new URLSearchParams(location.search).get("u") || "").trim();
  const root = $("#profile");
  const valid = /^[A-Za-z0-9_]{1,16}$/.test(name);
  let p = null;
  try { p = valid ? await api("/profile/" + encodeURIComponent(name), () => sampleProfile(name)) : null; }
  catch { root.innerHTML = `<div class="empty"><h2>Profiles are offline</h2><p>We couldn't reach the Manta server. Try again in a minute.</p></div>`; return; }
  if (!p || p.private) {
    const what = !valid ? "That isn't a Minecraft name." : p && p.private ? esc(name) + " keeps their profile private." : "No Manta player called " + esc(name) + " has a public profile yet.";
    root.innerHTML = `<div class="empty"><h2>No profile to show</h2><p>${what}</p><a class="btn ghost" href="leaderboards.html">Browse the leaderboards</a></div>`;
    return;
  }
  document.title = p.name + " - Manta Client";
  const best = DRILLS.filter(d => p.drills && p.drills[d.id] != null);
  root.innerHTML = `
    <div class="pf-view">
      <canvas id="skin" aria-label="3D view of ${esc(p.name)}'s skin"></canvas>
      <p class="pf-cape">${p.cape && CAPES[p.cape] ? "Wearing the " + esc(CAPES[p.cape]) + " cape" : "No cape equipped"}<span>Drag to turn</span></p>
    </div>
    <div class="pf-info">
      <div class="pf-card fin">
        <img class="av" src="${esc(headUrl(p))}" alt="" width="64" height="64">
        <div>
          <h1>${esc(p.name)}</h1>
          <p>${p.country ? `<span class="cc" title="${esc(countryName(p.country))}">${esc(p.country)}</span>` : ""}Manta player since ${esc(monthYear(p.since))}</p>
        </div>
      </div>
      <dl class="pf-facts">
        <div><dt>Main server</dt><dd>${p.server ? esc(p.server) : "Hidden"}</dd></div>
        <div><dt>Badges</dt><dd>${(p.badges || []).length}</dd></div>
        <div><dt>Drills played</dt><dd>${best.length} of ${DRILLS.length}</dd></div>
      </dl>
      <h2>Badges</h2>
      <ul class="badges">${(p.badges || []).filter(b => BADGES[b]).map(b => `<li><b>${esc(BADGES[b].name)}</b><span>${esc(BADGES[b].desc)}</span></li>`).join("") || `<li class="none">No badges yet.</li>`}</ul>
      <h2>Best drill scores</h2>
      <ul class="pbs">${best.map(d => `<li><span>${esc(d.name)}</span><b>${p.drills[d.id]} <small>${d.unit}</small></b>${p.ranks && p.ranks[d.id] ? `<a href="leaderboards.html#${d.id}">#${p.ranks[d.id]}</a>` : ""}</li>`).join("")}</ul>
      <div class="cta">
        <button class="btn ghost" id="copy" type="button">Copy profile link</button>
        <a class="btn primary" href="index.html">Get Manta</a>
      </div>
    </div>`;
  $("#copy").onclick = async e => {
    const link = location.origin + "/u/" + encodeURIComponent(p.name);
    try { await navigator.clipboard.writeText(link); e.target.textContent = "Link copied"; }
    catch { prompt("Copy this link", link); }
  };
  loadSkin(p);
}

function loadSkin(p) {
  const canvas = $("#skin");
  const s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/npm/skinview3d@3.1.0/bundles/skinview3d.bundle.js";
  s.onload = () => {
    const box = canvas.parentElement.getBoundingClientRect();
    const viewer = new skinview3d.SkinViewer({ canvas, width: box.width, height: Math.round(box.width * 1.25) });
    viewer.loadSkin("https://mc-heads.net/skin/" + encodeURIComponent(p.uuid.startsWith("sample-") ? p.skin : p.uuid), { model: p.slim ? "slim" : "default" });
    if (p.cape && CAPES[p.cape]) viewer.loadCape("capes/tex/" + p.cape + ".png");
    viewer.zoom = 0.68;
    viewer.background = null;
    viewer.playerWrapper.rotation.y = 2.6;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      viewer.animation = new skinview3d.IdleAnimation();
      viewer.autoRotate = true;
      viewer.autoRotateSpeed = 0.5;
    }
    addEventListener("resize", () => {
      const w = canvas.parentElement.getBoundingClientRect().width;
      viewer.setSize(w, Math.round(w * 1.25));
    });
  };
  s.onerror = () => canvas.replaceWith(Object.assign(document.createElement("p"), { className: "pf-nogl", textContent: "The 3D viewer couldn't load." }));
  document.head.append(s);
}

async function initBoards() {
  const tabs = $("#drills"), table = $("#board"), sel = $("#country"), info = $("#drill-info");
  tabs.innerHTML = DRILLS.map(d => `<button type="button" role="tab" data-id="${d.id}">${esc(d.name)}</button>`).join("");
  const codes = [...new Set(SAMPLE_COUNTRIES)].sort((a, b) => countryName(a).localeCompare(countryName(b)));
  sel.innerHTML = `<option value="">Global</option>` + codes.map(c => `<option value="${c}">${esc(countryName(c))}</option>`).join("");
  let drill = DRILLS.some(d => d.id === location.hash.slice(1)) ? location.hash.slice(1) : DRILLS[0].id;
  async function draw() {
    const d = DRILLS.find(x => x.id === drill);
    for (const b of tabs.children) b.setAttribute("aria-selected", b.dataset.id === drill);
    info.textContent = d.tip;
    let rows;
    try { rows = await api(`/leaderboard?drill=${drill}&country=${sel.value}`, () => sampleBoard(drill, sel.value)); }
    catch { table.innerHTML = `<tr><td class="none" colspan="4">Leaderboards are offline right now.</td></tr>`; return; }
    table.innerHTML = (rows || []).length ? rows.map(e => `
      <tr class="${e.rank <= 3 ? "top" + e.rank : ""}">
        <td class="rk">${e.rank}</td>
        <td><a class="who" href="${profileUrl(e.name)}"><img class="av" src="${esc(headUrl(e))}" alt="" width="32" height="32" loading="lazy">${esc(e.name)}</a></td>
        <td><span class="cc" title="${esc(countryName(e.country))}">${esc(e.country)}</span></td>
        <td class="sc">${e.score} <small>${d.unit}</small></td>
      </tr>`).join("") : `<tr><td class="none" colspan="4">No scores from ${esc(countryName(sel.value))} yet.</td></tr>`;
  }
  tabs.onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;
    drill = b.dataset.id;
    history.replaceState(null, "", "#" + drill);
    draw();
  };
  sel.onchange = draw;
  draw();
}

async function initSuggestions() {
  const list = $("#list"), q = $("#q"), status = $("#status"), sort = $("#sort"), form = $("#suggest"), similar = $("#similar");
  status.innerHTML = `<option value="">Any status</option>` + Object.entries(STATUS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  $("#category").innerHTML = CATEGORIES.map(c => `<option>${esc(c)}</option>`).join("");
  let all = [];
  try { all = await api("/suggestions", () => SAMPLE_SUGGESTIONS) || []; }
  catch { list.innerHTML = `<li class="none">Suggestions are offline right now.</li>`; return; }
  const words = s => s.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
  const match = (s, text) => { const w = words(text); return w.length === 0 ? 0 : w.filter(x => (s.title + " " + s.body).toLowerCase().includes(x)).length / w.length; };
  const card = s => `<li class="sg">
      <div class="votes" title="Votes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg><b>${s.votes}</b></div>
      <div><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p><span class="meta">${esc(s.category)} · ${new Date(s.date).toLocaleDateString("en", { day: "numeric", month: "short" })}</span></div>
      <span class="tag ${s.status}">${STATUS[s.status]}</span>
    </li>`;
  function draw() {
    let rows = all.filter(s => !status.value || s.status === status.value);
    if (q.value.trim()) rows = rows.filter(s => match(s, q.value) > 0);
    rows.sort(sort.value === "new" ? (a, b) => b.date.localeCompare(a.date) : (a, b) => b.votes - a.votes);
    list.innerHTML = rows.map(card).join("") || `<li class="none">Nothing matches. Maybe it's a new idea?</li>`;
  }
  q.oninput = status.onchange = sort.onchange = draw;
  $("#title").oninput = e => {
    const hits = all.map(s => [s, match(s, e.target.value)]).filter(([, m]) => m >= 0.5).sort((a, b) => b[1] - a[1]).slice(0, 3);
    similar.hidden = hits.length === 0;
    similar.innerHTML = `<b>Already suggested?</b><ul>${hits.map(([s]) => `<li>${esc(s.title)} <span class="tag ${s.status}">${STATUS[s.status]}</span></li>`).join("")}</ul>`;
  };
  form.onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(form);
    const text = `**${f.get("title")}** (${f.get("category")})\n${f.get("body")}`;
    const done = $("#sent");
    try { await navigator.clipboard.writeText(text); done.textContent = "Copied. Paste it in #suggestions on our Discord and we'll add it to the board."; }
    catch { done.textContent = "Copy your idea and post it in #suggestions on our Discord."; }
    done.hidden = false;
  };
  draw();
}

sampleNote();
({ profile: initProfile, boards: initBoards, suggestions: initSuggestions })[document.body.dataset.page]?.();
