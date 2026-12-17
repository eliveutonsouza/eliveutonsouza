// Gera os SVGs de profile/ a partir de profile/data.json. Uso: node scripts/build-profile.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (f) => join(root, "profile", f);
const data = JSON.parse(readFileSync(out("data.json"), "utf8"));

const C = { bg: "#0d1117", card: "#161b22", line: "#30363d", text: "#e6edf3", mute: "#8b949e", accent: "#58a6ff", accent2: "#3fb950" };
const FONT = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function wrap(text, max) {
  const lines = [];
  let cur = "";
  for (const w of text.split(" ")) {
    if ((cur + " " + w).trim().length > max) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}
const svg = (w, h, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${body}</svg>\n`;
const write = (f, s) => writeFileSync(out(f), s);

// Header
write("header.svg", svg(880, 240, `${data.name} — ${data.role}`, `
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d1117"/><stop offset="1" stop-color="#111c2e"/></linearGradient>
<pattern id="d" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="${C.accent}" opacity=".18"/></pattern></defs>
<rect width="880" height="240" rx="14" fill="url(#g)" stroke="${C.line}"/>
<rect x="520" y="20" width="340" height="200" fill="url(#d)"/>
<circle cx="760" cy="120" r="70" fill="${C.accent}" opacity=".08"/><circle cx="800" cy="150" r="38" fill="${C.accent2}" opacity=".10"/>
<text x="48" y="64" font-family="${MONO}" font-size="14" fill="${C.accent2}">&gt; hello, world</text>
<text x="48" y="124" font-family="${FONT}" font-size="54" font-weight="700" fill="${C.text}" letter-spacing="-1">${esc(data.name)}</text>
<rect x="48" y="140" width="96" height="4" rx="2" fill="${C.accent}"/>
<text x="48" y="182" font-family="${FONT}" font-size="22" fill="${C.accent}">${esc(data.role)}</text>
<text x="48" y="210" font-family="${FONT}" font-size="15" fill="${C.mute}">${esc(data.location)} · ${esc(data.site)}</text>`));

// Títulos de seção
[["about", "01 / Sobre"], ["projects", "02 / Projetos em destaque"], ["stack", "03 / Tecnologias"], ["contact", "04 / Contato"]].forEach(([id, label]) => {
  const [n, t] = label.split(" / ");
  write(`title-${id}.svg`, svg(880, 56, label, `
<text x="0" y="36" font-family="${MONO}" font-size="16" fill="${C.accent2}">${n}</text>
<text x="34" y="36" font-family="${FONT}" font-size="26" font-weight="700" fill="${C.text}">${esc(t)}</text>
<line x1="0" y1="52" x2="880" y2="52" stroke="${C.line}"/>`));
});

// Sobre
const aboutLines = wrap(data.about, 104);
write("about-card.svg", svg(880, 40 + aboutLines.length * 26, data.about, `
<rect width="880" height="${40 + aboutLines.length * 26}" rx="12" fill="${C.card}" stroke="${C.line}"/>
<rect width="4" height="${40 + aboutLines.length * 26}" rx="2" fill="${C.accent}"/>
${aboutLines.map((l, i) => `<text x="28" y="${36 + i * 26}" font-family="${FONT}" font-size="16" fill="${C.text}">${esc(l)}</text>`).join("")}`));

// Cards de projeto
for (const p of data.projects) {
  const d = wrap(p.desc, 52).slice(0, 3);
  const chip = (t, x) => { const w = t.length * 7 + 18; return [`<rect x="${x}" y="150" width="${w}" height="24" rx="12" fill="${C.bg}" stroke="${C.line}"/><text x="${x + w / 2}" y="166" text-anchor="middle" font-family="${MONO}" font-size="12" fill="${C.accent}">${esc(t)}</text>`, x + w + 8]; };
  let x = 24; const chips = p.tags.map((t) => { const [s, nx] = chip(t, x); x = nx; return s; }).join("");
  const sc = p.private ? C.mute : C.accent2;
  write(`project-${p.id}.svg`, svg(432, 196, `${p.title}: ${p.desc}`, `
<rect x=".5" y=".5" width="431" height="195" rx="12" fill="${C.card}" stroke="${C.line}"/>
<text x="24" y="42" font-family="${FONT}" font-size="22" font-weight="700" fill="${C.text}">${esc(p.title)}</text>
<circle cx="${408 - (p.private ? "privado" : "público").length * 7.2 - 10}" cy="36" r="4" fill="${sc}"/>
<text x="408" y="41" text-anchor="end" font-family="${MONO}" font-size="12" fill="${sc}">${p.private ? "privado" : "público"}</text>
${d.map((l, i) => `<text x="24" y="${76 + i * 22}" font-family="${FONT}" font-size="14" fill="${C.mute}">${esc(l)}</text>`).join("")}
${chips}`));
}

// Stack
let y = 8; const parts = [];
for (const g of data.stack) {
  parts.push(`<text x="0" y="${y + 14}" font-family="${MONO}" font-size="13" fill="${C.accent2}">◆ ${esc(g.group.toUpperCase())}</text>`);
  let x = 0; y += 30;
  for (const it of g.items) {
    const w = it.length * 8 + 28;
    if (x + w > 880) { x = 0; y += 38; }
    parts.push(`<rect x="${x}" y="${y}" width="${w}" height="30" rx="8" fill="${C.card}" stroke="${C.line}"/><text x="${x + w / 2}" y="${y + 20}" text-anchor="middle" font-family="${FONT}" font-size="14" fill="${C.text}">${esc(it)}</text>`);
    x += w + 10;
  }
  y += 52;
}
write("stack.svg", svg(880, y, "Tecnologias: " + data.stack.flatMap((g) => g.items).join(", "), parts.join("")));

// Footer
write("footer.svg", svg(880, 90, "Obrigado pela visita", `
<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#0d1117"/><stop offset="1" stop-color="#111c2e"/></linearGradient></defs>
<rect width="880" height="90" rx="14" fill="url(#g)" stroke="${C.line}"/>
<text x="440" y="48" text-anchor="middle" font-family="${FONT}" font-size="18" fill="${C.text}">Construindo na interseção entre software, IA e automação.</text>
<text x="440" y="70" text-anchor="middle" font-family="${MONO}" font-size="13" fill="${C.accent2}">// obrigado pela visita</text>`));
console.log("SVGs gerados em profile/");
