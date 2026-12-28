import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("Yonge-Eglinton native cigarette page stays additive and keeps protected SEO fields", () => {
  const page = read("app/native-cigarettes-yonge-eglinton/page.tsx");
  const landing = read("app/components/AuthorityLanding.tsx");
  const authority = read("app/lib/authorityPages.ts");
  const loader = read("app/lib/liveCigaretteMenu.ts");
  const sitemap = read("app/sitemap.ts");
  const home = read("app/HomePageClient.tsx");
  const info = read("app/lib/seoPages.ts");

  assert.match(page, /title: \{ absolute: "Native Cigarettes at Yonge–Eglinton \| Indigenous Midtown Cannabis" \}/);
  assert.match(page, /canonical: "https:\/\/www\.indigenousmidtowncannabis\.ca\/native-cigarettes-yonge-eglinton"/);
  assert.match(authority, /h1: "Native Cigarettes at Yonge–Eglinton"/);
  assert.match(page, /loadLiveCigaretteMenuItems/);
  assert.match(loader, /fetchLiveProducts/);
  assert.match(loader, /category\.toUpperCase\(\) === "CIGARETTES"/);
  assert.match(landing, /Packs &amp; Cartons Only/);
  assert.match(landing, /href=\{`\/item\/\$\{item\.slug\}`\}/);
  assert.match(landing, /\/items\/cigarettes/);
  assert.match(authority, /93 Broadway Ave, Toronto, ON M4S 2A2/);
  assert.match(authority, /open 24 hours, seven days a week, for adult walk-in pickup/);
  assert.match(authority, /in-store pickup at 93 Broadway Ave/);
  assert.doesNotMatch(authority, /loose cigarette/i);
  assert.doesNotMatch(landing, /loose cigarette/i);
  assert.doesNotMatch(authority, /cigarette delivery/i);
  assert.match(sitemap, /\/native-cigarettes-yonge-eglinton/);
  assert.match(home, /\/native-cigarettes-yonge-eglinton/);
  assert.match(info, /slug: "native-cigarettes-toronto"/);
});
