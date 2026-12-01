import { load } from "js-yaml";

export default function (eleventyConfig) {
  // Allow data files such as src/_data/manifesto.yaml
  // Escape every {{ }} output by default; trusted HTML must opt in with | raw (SEC-04)
  eleventyConfig.setLiquidOptions({ outputEscape: "escape" });
  // Raw HTML in Markdown is shown as text, not rendered (SEC-04)
  eleventyConfig.amendLibrary("md", (md) => md.set({ html: false }));
  // Security headers for Cloudflare static assets (SEC-01)
  eleventyConfig.addPassthroughCopy({ "src/_headers": "_headers" });
  // Google Search Console ownership check, served unchanged at the site root
  eleventyConfig.addPassthroughCopy("src/googlec6954c5874db1446.html");
  eleventyConfig.ignores.add("src/googlec6954c5874db1446.html");
  // Lets search engines find the sitemap
  eleventyConfig.addPassthroughCopy("src/robots.txt");

  eleventyConfig.addDataExtension("yaml,yml", (contents) => load(contents));

  // Copy styles and web images only, never zips or original photos
  eleventyConfig.addPassthroughCopy("src/assets/**/*.{css,jpg,jpeg,png,webp,svg}");

  // Conference impressions: every Markdown file in src/impressions, newest first
  eleventyConfig.addCollection("impressions", (api) =>
    api.getFilteredByGlob("src/impressions/*.md").sort((a, b) => b.date - a.date)
  );

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: "liquid",
    htmlTemplateEngine: "liquid",
  };
}
