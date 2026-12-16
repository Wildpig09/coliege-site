import { HtmlBasePlugin } from "@11ty/eleventy";
// Fabrique le site : les pages sont dans site/, le résultat dans _site/.
export default function (eleventyConfig) {
  // Ajoute le préfixe d'adresse (ex. /coliege-site/ sur GitHub Pages) à tous les liens.
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addPassthroughCopy("site/img");
  eleventyConfig.addPassthroughCopy("site/css");
  eleventyConfig.addPassthroughCopy("site/js");
  // Numéro de téléphone cliquable : "0497 65 67 10" -> "+32497656710"
  eleventyConfig.addFilter("tel", (n) => "+32" + String(n).replace(/\D/g, "").replace(/^0/, ""));
}
export const config = {
  dir: { input: "site", output: "_site" },
  markdownTemplateEngine: "njk",
  htmlTemplateEngine: "njk",
};
