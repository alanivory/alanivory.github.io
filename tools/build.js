/* Copies the text of content.js into index.html, so search engines see it without running scripts.
   GitHub runs this after every change (see .github/workflows/build.yml). To run it yourself: node tools/build.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(root, f), "utf8");
const HOME = "https://alanivory.org/";

/* ---------- read content.js and the page's own drawing function ---------- */
const box = { window: {} };
vm.runInNewContext(read("content.js"), box, { filename: "content.js" });
const C = box.window.SITE, old = read("index.html");
if (!C || !C.name) throw new Error("content.js did not set window.SITE");
const code = old.split("/*PAGE*/")[1].split("/*END*/")[0];
const V = vm.runInNewContext(code + ";PAGE", {}, { filename: "index.html" })(C);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/* ---------- write the text into the page ---------- */
let html = old;
const swap = (re, fn, what) => { let n = 0; html = html.replace(re, (...m) => (n++, fn(...m))); if (n !== 1) throw new Error(`index.html: expected one ${what}, found ${n}`); };
const slot = (id, text) => swap(new RegExp(`(<[a-z0-9]+\\b[^>]*\\bid="${id}"[^>]*>)[\\s\\S]*?(<!--/${id}-->)`, "g"), (m, a, b) => a + text + b, id);
for (const id in V.html) slot(id, V.html[id]);
for (const id in V.attr) for (const k in V.attr[id])
  swap(new RegExp(`<[a-z0-9]+\\b[^>]*\\bid="${id}"[^>]*>`, "g"), tag =>
    new RegExp(` ${k}="[^"]*"`).test(tag) ? tag.replace(new RegExp(` ${k}="[^"]*"`), () => ` ${k}="${esc(V.attr[id][k])}"`) : tag.replace(/>$/, () => ` ${k}="${esc(V.attr[id][k])}">`), id);
swap(/<title>[^<]*<\/title>/g, () => `<title>${esc(V.title)}</title>`, "title");
for (const [k, v] of [['name="description"', V.description], ['property="og:title"', V.title], ['property="og:description"', V.description]])
  swap(new RegExp(`<meta ${k} content="[^"]*">`, "g"), () => `<meta ${k} content="${esc(v)}">`, k);

/* ---------- profile details for Google (schema.org ProfilePage) ---------- */
const S = C.search || {}, uf = { "@type": "CollegeOrUniversity", name: "University of Florida", url: "https://www.ufl.edu/" };
const profile = day => swap(/(<script [^>]*id="profile">)[^<]*(<\/script>)/g, (m, a, b) => a + JSON.stringify({
  "@context": "https://schema.org", "@type": "ProfilePage", url: HOME, dateModified: day,
  mainEntity: { "@type": "Person", "@id": HOME + "#person", name: C.name, alternateName: S.otherNames, jobTitle: S.jobTitle, description: V.description,
    url: HOME, image: HOME + S.photo, worksFor: uf, alumniOf: uf, knowsAbout: S.topics, sameAs: (C.contact.social || []).map(s => s.url) },
}).replace(/</g, "\\u003c") + b, "profile");

/* ---------- dates change only when something else on the page did ---------- */
const was = (old.match(/"dateModified":"([\d-]+)"/) || [])[1];
profile(was || "");
const day = was && html === old ? was : new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
profile(day);
fs.writeFileSync(path.join(root, "index.html"), html);
fs.writeFileSync(path.join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${HOME}</loc><lastmod>${day}</lastmod></url>\n  <url><loc>${HOME}cogongrass/</loc></url>\n</urlset>\n`);
console.log(html === old ? "Already up to date" : "Page text updated");
