import type { MetadataRoute } from "next";
import {
  TIER_CONFIG,
  CATEGORY_CONFIG,
  allFlowers,
  allItems,
} from "./lib/products";
import { SEO_PAGES } from "./lib/seoPages";
import { RESOURCE_PAGES } from "./resources/resourceData";
import { GUIDE_REGISTRY } from "./lib/guideRegistry";
import { isHiddenCigaretteUrl } from "./lib/cigaretteRedirects";
import { SHOW_CIGARETTES } from "./lib/showCigarettes";
import { loadFleetArticles } from "./lib/fleet/articles";

const BASE = "https://www.indigenousmidtowncannabis.ca";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date().toISOString();

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/weed-dispensary-toronto`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${BASE}/careers/budtender`, lastModified: now, changeFrequency: "monthly", priority: 0.65 },
    {
      url: `${BASE}/visit`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE}/faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE}/delivery`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: `${BASE}/weed-dispensary-yonge-eglinton`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/24-hour-yonge-eglinton-dispensary`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/native-cigarettes-yonge-eglinton`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE}/nicotine-vape-yonge-eglinton`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE}/vape-shop-toronto`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
  ];

  /* Tier pages */
  const tierPages: MetadataRoute.Sitemap = Object.values(TIER_CONFIG).map(
    (t) => ({
      url: `${BASE}/${t.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    }),
  );

  /* Item category pages */
  const itemPages: MetadataRoute.Sitemap = Object.values(CATEGORY_CONFIG).map(
    (c) => ({
      url: `${BASE}/items/${c.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    }),
  );

  /* Flower detail pages */
  const flowerPages: MetadataRoute.Sitemap = allFlowers.map((f) => ({
    url: `${BASE}/flower/${f.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  /* Item detail pages */
  const itemDetailPages: MetadataRoute.Sitemap = allItems.map((i) => ({
    url: `${BASE}/item/${i.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  /* SEO landing pages */
  const seoPages: MetadataRoute.Sitemap = SEO_PAGES.map((p) => ({
    url: `${BASE}/info/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  /* Resource pages */
  const resourcePages: MetadataRoute.Sitemap = RESOURCE_PAGES.map((page) => ({
    url: page.slug ? `${BASE}/resources/${page.slug}` : `${BASE}/resources`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: page.slug ? 0.6 : 0.7,
  }));

  const capsuleLabelGuide: MetadataRoute.Sitemap = [
    {
      url: `${BASE}/resources/cannabis-capsules-softgels-label-guide`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const cannabutterRecipe: MetadataRoute.Sitemap = [
    {
      url: `${BASE}/resources/cannabutter-recipe-stovetop`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const chronicMeaningWeed: MetadataRoute.Sitemap = [
    {
      url: `${BASE}/resources/what-does-chronic-mean-weed`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const guidePages: MetadataRoute.Sitemap = GUIDE_REGISTRY.map((guide) => ({
    url: `${BASE}/guides/${guide.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.65,
  }));
  const guideIndex: MetadataRoute.Sitemap = [
    { url: `${BASE}/guides`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];

  let fleetArticlePages: MetadataRoute.Sitemap = [];
  try {
    const loaded = await loadFleetArticles();
    if (loaded.ok) {
      const codedSlugs = new Set(RESOURCE_PAGES.map((page) => page.slug));
      fleetArticlePages = loaded.articles.filter((article) => !codedSlugs.has(article.slug)).map((article) => ({
        url: `${BASE}/articles/${article.slug}`,
        lastModified: article.publishedAt,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      }));
    }
  } catch {
    fleetArticlePages = [];
  }

  const entries = [
    ...staticPages,
    ...tierPages,
    ...itemPages,
    ...flowerPages,
    ...itemDetailPages,
    ...resourcePages,
    ...capsuleLabelGuide,
    ...cannabutterRecipe,
    ...chronicMeaningWeed,
    ...seoPages,
    ...guideIndex,
    ...guidePages,
    ...fleetArticlePages,
  ];
  if (SHOW_CIGARETTES) return entries;
  return entries.filter((entry) => !isHiddenCigaretteUrl(entry.url));
}
