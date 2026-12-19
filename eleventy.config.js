import { HtmlBasePlugin } from "@11ty/eleventy";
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
  eleventyConfig.addFilter("aVenir", (liste) => (liste || []).filter((e) => new Date((e.fin || e.date) + "T23:59:59") >= new Date()));
  // Affichage d'une date en français : partie "jour" (ven.), "num" (16), "mois" (avr.) ou "complet" (vendredi 16 avril 2027).
  eleventyConfig.addFilter("dateFr", (iso, partie) => {
    const d = new Date(iso + "T12:00:00");
    const f = (o) => new Intl.DateTimeFormat("fr-BE", o).format(d);
    return { jour: f({ weekday: "short" }), num: f({ day: "numeric" }), mois: f({ month: "short" }), complet: f({ weekday: "long", day: "numeric", month: "long", year: "numeric" }) }[partie];
  });
  // Regroupe des dates par mois, du premier au dernier mois (les mois sans date sont gardés, vides).
  eleventyConfig.addFilter("parMois", (liste) => {
    if (!liste || !liste.length) return [];
    const cle = (iso) => iso.slice(0, 7);
    const mois = [];
    let [a, m] = liste[0].date.slice(0, 7).split("-").map(Number);
    const fin = cle(liste[liste.length - 1].date);
    while (true) {
      const k = a + "-" + String(m).padStart(2, "0");
      mois.push({ cle: k, nom: new Intl.DateTimeFormat("fr-BE", { month: "long" }).format(new Date(a, m - 1, 15)), dates: liste.filter((e) => cle(e.date) === k) });
      if (k === fin) break;
      m++; if (m > 12) { m = 1; a++; }
    }
    return mois;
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
