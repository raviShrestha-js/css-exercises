#!/usr/bin/env node
/* Updates every page from js/site.js, js/pricing.js and tools/routes.js:
     node tools/build.js
   It rewrites only the parts between <!-- build:x --> and <!-- /build:x -->, and the
   airport-to-*.html pages. Everything else in your .html files is yours to edit. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const { SITE: S, PRICING: P, Quote: Q, Render } = Object.assign(require("./load.js")());
const routes = require("./routes.js"), map = require("./map.js"), slug = map.slug;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const site = S.url.replace(/\/$/, "");

const icons = {
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"/>',
  mail: '<path d="M3 5h18v14H3zM3 7l9 6 9-6"/>',
  swap: '<path d="M7 4v16M7 4 3 8M7 4l4 4M17 20V4M17 20l4-4M17 20l-4-4"/>',
  arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
};
const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`;

const nav = [["airport-transfers.html", "Airports"], ["cruise-transfers.html", "Cruise"], ["service-areas.html", "Areas and prices"], ["fleet.html", "Vehicles"], ["faq.html", "FAQs"], ["contact.html", "Contact"]];
const mark = `<img src="images/favicon.svg" alt="" width="36" height="36">`;

const header = (file) => `
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="index.html">${mark}<span data-site="name"></span></a>
    <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main">
      ${nav.map(([h, t]) => `<a href="${h}"${h === file ? ' aria-current="page"' : ""}>${t}</a>`).join("\n      ")}
      <a class="tel" data-link="tel" href="#">${icon("phone")}<span data-site="phoneDisplay"></span></a>
      <a class="btn" href="book.html"${file === "book.html" ? ' aria-current="page"' : ""}>Book</a>
    </nav>
  </div>
</header>`;

const footer = (file) => `
<footer class="foot">
  <div class="wrap">
    <div class="foot-main">
      <a class="brand" href="index.html">${mark}<span data-site="name"></span></a>
      <p>Booked cars between Sydney's airports, its cruise ships and wherever you are staying.</p>
      <p><a data-link="tel" href="#"><span data-site="phoneDisplay"></span></a><br><a data-link="mail" href="#"><span data-site="email"></span></a><br><span data-site="hours"></span></p>
    </div>
    <nav aria-label="Popular trips">
      <h2>From the airport to</h2>
      <ul class="foot-routes">${routes.map((r) => `<li><a href="${slug(r.to)}">${r.label || r.to}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="More pages">
      <h2>More</h2>
      <ul>${[...nav, ["terms.html", "Terms"], ["privacy.html", "Privacy"]].map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <p class="wrap legal">© <span data-year>${new Date().getFullYear()}</span> <span data-site="name"></span><span data-legal="abn"></span><span data-legal="authorisation"></span></p>
</footer>${file === "book.html" ? "" : `
<nav class="quick" aria-label="Quick contact">
  <a data-link="tel" href="#">${icon("phone")}Call</a>
  <a data-link="whatsapp" href="#">${icon("chat")}WhatsApp</a>
  <a class="btn" href="book.html">Book</a>
</nav>`}`;

const finder = (preset = "") => `
<form class="finder" action="book.html" method="get" data-finder>
  <fieldset class="seg">
    <legend class="sr">Direction</legend>
    <label><input type="radio" name="dir" value="from" checked><span>From airport or ship</span></label>
    <label><input type="radio" name="dir" value="to"><span>To airport or ship</span></label>
  </fieldset>
  <div class="finder-row">
    <p class="f"><label for="f-terminal">Airport or ship</label>
      <select id="f-terminal" name="terminal">${P.terminals.map((t) => `<option value="${t.id}">${t.name}</option>`).join("")}</select></p>
    <p class="f"><label for="f-suburb">Suburb or town</label>
      <input id="f-suburb" name="suburb" type="text" data-suburb autocomplete="off" placeholder="Try Richmond or Newcastle" value="${preset}"></p>
    <p class="f f-small"><label for="f-people">People</label>
      <select id="f-people" name="people">${Array.from({ length: Math.max(...P.vehicles.map((v) => v.seats)) }, (_, i) => `<option${i === 1 ? " selected" : ""}>${i + 1}</option>`).join("")}</select></p>
    <button class="btn" type="submit">See price</button>
  </div>
  <p class="finder-out" role="status">Choose a suburb and your fixed price appears here.</p>
</form>`;

const head = (file, title, desc) => {
  const url = site && `${site}/${file === "index.html" ? "" : file}`;
  const noindex = ["thank-you.html", "404.html"].includes(file);
  const org = { "@context": "https://schema.org", "@type": "TaxiService", name: S.name, url: site, telephone: S.phoneLink, email: S.email, image: `${site}/images/share.png`, priceRange: "$$", areaServed: ["Sydney", ...P.zones.slice(5).map((z) => z.name)], openingHours: "Mo-Su 00:00-23:59" };
  return `
<link rel="icon" href="images/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="images/touch-icon.png">
<meta name="theme-color" content="#bfe6f2">
<link rel="preload" href="fonts/overpass.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/styles.css">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">${noindex ? `
<meta name="robots" content="noindex">` : ""}${url && !noindex ? `
<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}/images/share.png">
<meta name="twitter:card" content="summary_large_image">` : ""}${site && file === "index.html" ? `
<script type="application/ld+json">${JSON.stringify(org).replace(/</g, "\\u003c")}</script>` : ""}
${["site", "pricing", "quote", "render", "main", ...(file === "book.html" ? ["booking"] : [])].map((s) => `<script src="js/${s}.js" defer></script>`).join("\n")}`;
};

/* ---------- a route page ---------- */
function routePage(r) {
  const name = r.label || r.to, s = Q.suburb(r.to), z = s.zone, link = (t) => (routes.some((x) => x.to === t) ? `<a href="${slug(t)}">${t}</a>` : t);
  const others = routes.filter((x) => x !== r).map((x) => [Math.abs(x.km - r.km), x]).sort((a, b) => a[0] - b[0]).slice(0, 4).map((x) => x[1]);
  return `<!DOCTYPE html>
<html lang="en-AU">
<!-- Made by tools/build.js from tools/routes.js. Edit it there, not here. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sydney Airport to ${name}, fixed price | ${esc(S.name)}</title>
<meta name="description" content="Private car from Sydney Airport to ${name}, door to door, from ${Q.money(z.prices.sedan)}. About ${r.km} km and ${r.time}. See the price for your group and book online.">
<!-- build:head --><!-- /build:head -->
</head>
<body>
<!-- build:header --><!-- /build:header -->
<main id="main">
<section class="lead lead-route">
  <div class="wrap">
    <div>
      <h1>Sydney Airport to ${name}</h1>
      <p>${r.intro}</p>
    </div>
    <dl class="sign">
      <div class="sign-to"><dt>${name}</dt><dd>${r.km} km</dd></div>
      <div><dt>Usual drive</dt><dd>${r.time}</dd></div>
      <div><dt>Sedan, one way</dt><dd>${Q.money(z.prices.sedan)}</dd></div>
    </dl>
  </div>
</section>
<div class="wrap finder-slot">${finder(r.to)}</div>
<section class="band">
  <div class="wrap two">
    <div>
      <h2>What it costs</h2>
      <p>One way, for the whole vehicle. The same price applies in both directions.</p>
      <div class="scroll"><table>
        <thead><tr><th scope="col">Vehicle</th><th scope="col">Sydney Airport or ship</th><th scope="col">Western Sydney Airport</th></tr></thead>
        <tbody>${P.vehicles.map((v) => `<tr><th scope="row">${v.name}<small>up to ${v.seats}</small></th><td>${Q.money(z.prices[v.id])}</td><td>${Q.money(z.wsiPrices[v.id])}</td></tr>`).join("")}</tbody>
      </table></div>
    </div>
    <div>
      <h2>Good to know</h2>
      <p>${r.tip}</p>
      <p>The usual way is ${r.road}. Your driver checks traffic before leaving and picks the quicker road on the day. Your price does not change.</p>
      <h3>Nearby, too</h3>
      <p>We also drive to ${r.near.slice(0, -1).map(link).join(", ")} and ${link(r.near[r.near.length - 1])}. <a href="service-areas.html#${z.id}">See every suburb</a>.</p>
    </div>
  </div>
</section>
<section class="band sand">
  <div class="wrap">
    <h2>Other trips from the airport</h2>
    <ul class="signs">${others.map((x) => `<li><a class="sign-link" href="${slug(x.to)}"><b>${x.label || x.to}</b><span>${x.km} km</span><span>from ${Q.money(Q.suburb(x.to).zone.prices.sedan)}</span></a></li>`).join("")}</ul>
  </div>
</section>
</main>
<!-- build:footer --><!-- /build:footer -->
</body>
</html>
`;
}

/* ---------- write everything ---------- */
const blocks = {
  header, footer, finder: () => finder(), map: () => map(routes),
  terminals: () => `<option value="address">Home, hotel or other address</option>` + [["airport", "Airports"], ["cruise", "Cruise terminals"]].map(([k, l]) => `<optgroup label="${l}">${P.terminals.filter((t) => t.type === k).map((t) => `<option value="${t.id}">${t.name}</option>`).join("")}</optgroup>`).join(""),
  ...Render,
};
for (const f of fs.readdirSync(root)) if (/^airport-to-.*\.html$/.test(f)) fs.unlinkSync(path.join(root, f));
for (const r of routes) fs.writeFileSync(path.join(root, slug(r.to)), routePage(r));

const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html")).sort();
const legal = { abn: S.abn && ` · ABN ${S.abn}`, authorisation: S.authorisation && ` · NSW booking service provider ${S.authorisation}` };
const links = { tel: "tel:" + S.phoneLink, mail: "mailto:" + S.email, whatsapp: "https://wa.me/" + S.whatsapp };
for (const f of pages) {
  const p = path.join(root, f);
  let h = fs.readFileSync(p, "utf8");
  h = h.replace(/(<title>[^<|]*)(\|[^<]*)?<\/title>/, (_, t) => `${t.trim()} | ${esc(S.name)}</title>`);
  const title = h.match(/<title>([^<]*)/)[1], desc = (h.match(/name="description" content="([^"]*)"/) || [])[1] || "";
  h = h.replace(/(<!-- build:(\w+) -->)[\s\S]*?(<!-- \/build:\2 -->)/g, (_, a, n, b) => {
    if (n !== "head" && !blocks[n]) throw new Error(`${f}: nothing called "${n}" to build`);
    return a + (n === "head" ? head(f, title, desc) : blocks[n](f)) + "\n" + b;
  });
  // Fill in details and prices, so they are there even before scripts run
  const fill = (attr, value) => { h = h.replace(new RegExp(`(<(\\w+)[^>]*\\s${attr}="(\\w+)"[^>]*>)[^<]*(</\\2>)`, "g"), (_, open, t, k, close) => { const v = value(k); if (v === undefined) throw new Error(`${f}: unknown ${attr}="${k}"`); return open + esc(v) + close; }); };
  fill("data-site", (k) => S[k]); fill("data-legal", (k) => legal[k]); fill("data-extra", (k) => Q.money(P.extras[k]));
  fill("data-price", (k) => ({ night: P.nightSurcharge.percent, back: P.returnDiscountPercent, notice: P.minNoticeHours })[k]);
  fill("data-from", (k) => Q.money(Q.zone(k).prices.sedan)); fill("data-wsi", (k) => Q.money(Q.zone(k).wsiPrices.sedan));
  h = h.replace(/data-link="(\w+)" href="[^"]*"/g, (_, k) => `data-link="${k}" href="${links[k]}"`);
  fs.writeFileSync(p, h);
}

const listed = pages.filter((f) => !["thank-you.html", "404.html"].includes(f));
fs.writeFileSync(path.join(root, "robots.txt"), `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ""}`);
if (site) fs.writeFileSync(path.join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((f) => `  <url><loc>${site}/${f === "index.html" ? "" : f}</loc></url>`).join("\n")}\n</urlset>\n`);

/* ---------- checks ---------- */
const broken = [];
for (const f of pages) for (const [, href] of fs.readFileSync(path.join(root, f), "utf8").matchAll(/(?:href|src)="([^":#?]+)(?:[#?][^"]*)?"/g)) if (!fs.existsSync(path.join(root, href))) broken.push(`${f} → ${href}`);
console.log(`Built ${pages.length} pages, ${routes.length} of them route pages.`);
if (broken.length) { console.error("Broken links:\n  " + broken.join("\n  ")); process.exitCode = 1; }
const todo = [S.name === "Harbourline Transfers" && "business name", /491 ?570/.test(S.phoneDisplay) && "phone and WhatsApp", /example/.test(S.email) && "email", !S.url && "website address (url)", !S.abn && "ABN", !S.authorisation && "Point to Point authorisation number"].filter(Boolean);
if (todo.length) console.log("Still to fill in, in js/site.js: " + todo.join(", ") + ".");
