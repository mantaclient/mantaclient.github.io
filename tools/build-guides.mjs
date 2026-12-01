import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://mantaclient.github.io";
const read = p => readFileSync(join(root, p), "utf8");
const head = read("_includes/head.html"), top = read("_includes/top.html"), foot = read("_includes/foot.html");
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`);
}

function markdown(src) {
  const out = [];
  const lines = src.replace(/\r/g, "").split("\n");
  let para = [], list = null;
  const flush = () => {
    if (para.length) out.push(`<p>${inline(para.join(" "))}</p>`), (para = []);
    if (list) out.push(`<${list.tag}>${list.items.map(i => `<li>${inline(i)}</li>`).join("")}</${list.tag}>`), (list = null);
  };
  for (const line of lines) {
    let m;
    if (!line.trim()) { flush(); continue; }
    if ((m = line.match(/^(#{2,3}) (.+)/))) { flush(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); continue; }
    if ((m = line.match(/^> (.+)/))) { flush(); out.push(`<aside class="tip">${inline(m[1])}</aside>`); continue; }
    if ((m = line.match(/^(-|\d+\.) (.+)/))) {
      const tag = m[1] === "-" ? "ul" : "ol";
      if (para.length || (list && list.tag !== tag)) flush();
      list ??= { tag, items: [] };
      list.items.push(m[2]);
      continue;
    }
    if (list && /^\s+\S/.test(line)) { list.items[list.items.length - 1] += " " + line.trim(); continue; }
    if (list) flush();
    para.push(line.trim());
  }
  flush();
  return out.join("\n");
}

function parse(file) {
  const raw = read("_guides/" + file).replace(/\r/g, "");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(file + ": missing front matter");
  const meta = Object.fromEntries(m[1].split("\n").filter(Boolean).map(l => {
    const i = l.indexOf(":");
    return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"(.*)"$/, "$1")];
  }));
  for (const k of ["title", "description", "date", "cover"]) if (!meta[k]) throw new Error(`${file}: missing ${k}`);
  return { ...meta, slug: file.replace(/\.md$/, ""), body: markdown(m[2]) };
}

const date = d => new Date(d + "T00:00:00").toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });

function page({ title, description, url, image, type, body }) {
  return `<!doctype html>
<html lang="en">
<head>
${head}<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:type" content="${type}">
<meta name="twitter:card" content="summary_large_image">
</head>
<body>
${top}${body}
${foot}</body>
</html>
`;
}

const cta = `<div class="get fin">
  <div><h2>Practise it in Manta</h2><p>Free launcher and PvP client with built-in drills, a movable HUD and performance mods.</p></div>
  <a class="btn primary" href="/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/></svg>Download Manta</a>
</div>`;

const guides = readdirSync(join(root, "_guides")).filter(f => f.endsWith(".md")).map(parse).sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
mkdirSync(join(root, "guides"), { recursive: true });

for (const g of guides) {
  const url = `${SITE}/guides/${g.slug}.html`;
  writeFileSync(join(root, "guides", g.slug + ".html"), page({
    title: g.title + " - Manta Client",
    description: g.description,
    url,
    image: SITE + "/" + g.cover,
    type: "article",
    body: `<main class="wrap guide">
<article>
<nav class="crumbs" aria-label="Breadcrumb"><a href="/guides/">Guides</a> / ${esc(g.title)}</nav>
<h1>${esc(g.title)}</h1>
<p class="lead">${esc(g.description)}</p>
<p class="byline"><time datetime="${g.date}">${date(g.date)}</time> · Minecraft 1.21</p>
<figure class="frame"><img src="/${g.cover}" alt="" loading="lazy"></figure>
<div class="prose">
${g.body}
</div>
${cta}
</article>
</main>`
  }));
}

writeFileSync(join(root, "guides", "index.html"), page({
  title: "PvP guides - Manta Client",
  description: "Plain-English Minecraft PvP guides for 1.21: W-tapping, the best settings, more FPS, texture packs and practising with bots.",
  url: SITE + "/guides/",
  image: SITE + "/logo.png",
  type: "website",
  body: `<main class="wrap">
<div class="page-head">
  <h1>PvP guides</h1>
  <p class="lead">Short, plain-English guides to get better at Minecraft PvP on 1.21, and to get the most out of Manta.</p>
</div>
<ul class="guide-list">
${guides.map(g => `  <li><a href="/guides/${g.slug}.html"><img src="/${g.cover}" alt="" loading="lazy"><span><b>${esc(g.title)}</b><small>${esc(g.description)}</small><time datetime="${g.date}">${date(g.date)}</time></span></a></li>`).join("\n")}
</ul>
</main>`
}));

const pages = ["", "guides/", ...guides.map(g => `guides/${g.slug}.html`), "leaderboards.html", "suggestions.html", "privacy.html", "terms.html"];
writeFileSync(join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${SITE}/${p}</loc></url>`).join("\n")}
</urlset>
`);

console.log(`Built ${guides.length} guides, the guides page and sitemap.xml.`);
