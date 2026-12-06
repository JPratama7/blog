import { existsSync } from "node:fs";
import lume from "@lumeland/lume";
import jsx from "@lumeland/plugin-jsx";
import mdx from "@lumeland/plugin-mdx";
import date from "@lumeland/plugin-date";
import slugifyUrls from "@lumeland/plugin-slugify-urls";
import nav from "@lumeland/plugin-nav";
import prism from "@lumeland/plugin-prism";
import "prismjs/components/prism-typescript.js";
import sitemap from "@lumeland/plugin-sitemap";
import feed from "@lumeland/plugin-feed";
import robots from "@lumeland/plugin-robots";
import basePath from "@lumeland/plugin-base-path";
import picture from "@lumeland/plugin-picture";
import transformImages from "@lumeland/plugin-transform-images";
import { feedTitle, siteDescription, siteTitle } from "./constants.ts";
import checkUrls from "@lumeland/plugin-check-urls";
import metas from "@lumeland/plugin-metas";
import inline from "@lumeland/plugin-inline";
import terser from "@lumeland/plugin-terser";
import lightningCSS from "@lumeland/plugin-lightningcss";
import minifyHTML from "@lumeland/plugin-minify-html";
import ogImages from "@lumeland/plugin-og-images";

import { sharedWebiconWebp } from "./assetPaths.ts";

if (existsSync(".env")) process.loadEnvFile(".env");

const baseUrl = process.env.BASE_URL ?? "https://example.com/";

const site = lume(
  {
    location: new URL(baseUrl),
    caseSensitiveUrls: false,
  },
  {
    markdown: {
      options: {
        linkify: true,
      },
    },
  },
);

site.data("metas", {
  site: siteTitle,
  title: `=title || ${siteTitle}`,
  description: `=description || ${siteDescription}`,
  icon: sharedWebiconWebp,
  lang: "en",
  generator: true,
});

site.data("layout", "layouts/page.tsx");
site.data("type", "page");

site.data("layout", "layouts/post.tsx", "/content/posts");
site.data("type", "post", "/content/posts");

site.data("title", "License", "/LICENSE.md");
site.data(
  "description",
  "License and usage terms for the content of this blog.",
  "/LICENSE.md",
);

site.add("styles");
site.add("scripts/main.js");
site.add("assets");

site.ignore("README.md");

site.use(jsx());
site.use(mdx());
site.use(
  prism({
    theme: [
      {
        name: "tomorrow",
        cssFile: "/styles/main.css",
        placeholder: "/* prism-dark */",
      },
      {
        name: "okaidia",
        cssFile: "/styles/main.css",
        placeholder: "/* prism-light */",
      },
    ],
  }),
);
site.use(date());
site.use(slugifyUrls());
site.use(nav());
site.use(sitemap());
site.use(robots());
site.use(picture());
site.use(transformImages());
site.use(
  feed({
    output: ["/feed.rss", "/feed.json"],
    query: "type=post",
    info: {
      title: feedTitle,
      description: siteDescription,
      published: new Date(),
      lang: "en",
      generator: true,
    },
    items: {
      title: "=title",
      description: "=description",
      published: "=date",
      updated: "=date",
      content: "=content",
      lang: "en",
    },
  }),
);
site.use(ogImages());
site.use(lightningCSS());
site.use(terser());
site.use(metas());
site.use(inline());
site.use(
  checkUrls({
    strict: true,
  }),
);
site.use(basePath());

interface TocItem {
  text: string;
  id: string;
  level: number;
}

function slugifyId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function buildSidebarHtml(toc: TocItem[]): string {
  if (toc.length === 0) return "";

  const items = toc
    .map(
      (item) =>
        `<li class="toc-item toc-level-${item.level}"><a href="#${item.id}">${escapeHtml(item.text)}</a></li>`,
    )
    .join("");

  return `
    <button
      type="button"
      class="sidebar-toggle"
      aria-controls="toc-list"
      aria-expanded="true"
      aria-label="Toggle table of contents"
    >
      <span class="toggle-icon" aria-hidden="true">←</span>
      <span class="toggle-text">Hide</span>
    </button>
    <h2 id="toc-heading" class="sidebar-title">Sections</h2>
    <nav id="toc-list" class="toc-nav" aria-label="Table of contents">
      <ul class="toc-list">${items}</ul>
    </nav>
  `;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

site.process([".html"], (pages) => {
  for (const page of pages) {
    if (page.data.type !== "post") continue;

    const document = page.document;
    if (!document) continue;

    const toc: TocItem[] = [];
    const headings = document.querySelectorAll("h2, h3");
    for (const heading of headings) {
      const text = heading.textContent?.trim() ?? "";
      if (!text) continue;

      let id = heading.getAttribute("id");
      if (!id) {
        id = slugifyId(text);
        heading.setAttribute("id", id);
      }

      toc.push({
        text,
        id,
        level: heading.tagName === "H2" ? 2 : 3,
      });
    }

    page.data.toc = toc;

    const article = document.querySelector(".post-article");
    if (!article || toc.length === 0) continue;

    const sidebarHtml = buildSidebarHtml(toc);
    const sidebar = document.createElement("aside");
    sidebar.className = "post-sidebar";
    sidebar.setAttribute("aria-labelledby", "toc-heading");
    sidebar.innerHTML = sidebarHtml;

    article.parentNode?.insertBefore(sidebar, article);
  }
});
site.use(minifyHTML());

export default site;
