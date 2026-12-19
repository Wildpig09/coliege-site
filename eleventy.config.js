import { HtmlBasePlugin } from "@11ty/eleventy";
import fs from "node:fs";
// Fabrique le site : les pages sont dans site/, le résultat dans _site/.
export default function (eleventyConfig) {
  // Ajoute le préfixe d'adresse (ex. /coliege-site/ sur GitHub Pages) à tous les liens.
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addPassthroughCopy("site/img");
  eleventyConfig.addPassthroughCopy("site/css");
  eleventyConfig.addPassthroughCopy("site/js");
  eleventyConfig.addPassthroughCopy("site/fonts");
  // Numéro de téléphone cliquable : "0497 65 67 10" -> "+32497656710"
  eleventyConfig.addFilter("tel", (n) => "+32" + String(n).replace(/\D/g, "").replace(/^0/, ""));
  // Dates : ne garder que ce qui est encore à venir le jour où le site est fabriqué.
  eleventyConfig.addFilter("aVenir", (liste) => (liste || []).filter((e) => new Date(e.date + "T23:59:59") >= new Date()));
  // Affichage d'une date en français : partie "jour" (ven.), "num" (16), "mois" (avr.) ou "complet" (vendredi 16 avril 2027).
  eleventyConfig.addFilter("dateFr", (iso, partie) => {
    const d = new Date(iso + "T12:00:00");
    const f = (o) => new Intl.DateTimeFormat("fr-BE", o).format(d);
    return { jour: f({ weekday: "short" }), num: f({ day: "numeric" }), mois: f({ month: "short" }), complet: f({ weekday: "long", day: "numeric", month: "long", year: "numeric" }) }[partie];
  });
  // Carte des Vendredis : position (x, y) d'un lieu sur le dessin de la province, et cadrage autour des lieux connus.
  const carte = JSON.parse(fs.readFileSync("site/_data/carteProvince.json", "utf8"));
  const xy = (lat, lon) => [carte.marge + (lon - carte.lonMin) * carte.cos * carte.k, carte.marge + (carte.latMax - lat) * carte.k];
  eleventyConfig.addFilter("carteXY", (lieu) => xy(lieu.lat, lieu.lon).map((v) => Math.round(v * 10) / 10));
  eleventyConfig.addFilter("carteCadre", (lieux) => {
    // lieux : [{ lat, lon, nom, etiquette }]. Cadre la carte autour des lieux ET de leurs étiquettes.
    const pts = lieux.map((l) => ({ ...l, p: xy(l.lat, l.lon) }));
    let t = 14, box;
    for (let i = 0; i < 4; i++) {
      const xs = [], ys = [];
      for (const l of pts) {
        const L = l.nom.length * 0.58 * t + 1.2 * t;
        xs.push(l.p[0] - t, l.p[0] + t, l.etiquette === "gauche" ? l.p[0] - L : l.p[0] + L);
        ys.push(l.p[1] - 1.6 * t, l.p[1] + 1.6 * t);
      }
      let x1 = Math.min(...xs) - t, x2 = Math.max(...xs) + t, y1 = Math.min(...ys) - 2 * t, y2 = Math.max(...ys) + 2 * t;
      let w = Math.max(x2 - x1, 260), h = Math.max(y2 - y1, w * 0.55);
      const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
      box = [cx - w / 2, cy - h / 2, w, h];
      t = w / 32;
    }
    const [bx, by, bw, bh] = box;
    // Villes repères : seulement celles qui tombent dans le cadre et ne gênent pas un lieu.
    const villes = carte.villes.map((v) => ({ nom: v.nom, p: xy(v.lat, v.lon) }))
      .filter((v) => v.p[0] > bx + 2 * t && v.p[0] < bx + bw - 2 * t && v.p[1] > by + t && v.p[1] + 1.4 * t < by + bh)
      .filter((v) => pts.every((l) => Math.hypot(l.p[0] - v.p[0], l.p[1] - v.p[1]) > 2.6 * t))
      .map((v) => ({ nom: v.nom, x: Math.round(v.p[0] * 10) / 10, y: Math.round(v.p[1] * 10) / 10 }));
    return { vb: box.map((v) => Math.round(v)).join(" "), t: Math.round(t * 10) / 10, villes };
  });
  // Anti-spam : les e-mails et numéros ne sont jamais écrits en clair dans le code des pages.
  // Ils y sont codés, et c'est le navigateur du visiteur qui les remet en clair (js/contact.js).
  // Les robots qui aspirent les adresses lisent le code brut et ne trouvent rien d'utilisable.
  eleventyConfig.addTransform("anti-spam", function (contenu) {
    if (!(this.page.outputPath || "").endsWith(".html")) return contenu;
    const code = (t) => Buffer.from([...t].reverse().join("")).toString("base64");
    const masque = (t) => t.includes("@")
      ? `<span data-x="${code(t)}">${t.replace("@", " (arobase) ").replace(/\.(?=[^.]+$)/, " (point) ")}</span>`
      : /\d{2}/.test(t) ? `<span data-x="${code(t)}">[numéro affiché avec JavaScript]</span>` : t;
    return contenu
      .replace(/<a([^>]*?)href="mailto:([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g, (m, a, adr, b, txt) => `<a${a}href="#" data-m="${code(adr)}"${b}>${masque(txt.trim())}</a>`)
      .replace(/<a([^>]*?)href="tel:([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g, (m, a, num, b, txt) => `<a${a}href="#" data-t="${code(num)}"${b}>${masque(txt.trim())}</a>`);
  });
}
export const config = {
  dir: { input: "site", output: "_site" },
  markdownTemplateEngine: "njk",
  htmlTemplateEngine: "njk",
};
