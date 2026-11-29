import yaml from "js-yaml";

export default function (eleventyConfig) {
  // Allow data files such as src/_data/manifesto.yaml
  eleventyConfig.addDataExtension("yaml,yml", (contents) => yaml.load(contents));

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
