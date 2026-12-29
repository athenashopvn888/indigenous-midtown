import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  HIDDEN_SRL_BANNER_CONFIG,
  resolveSixRedLeafBannerConfig,
  SRL_STORE_IDS,
} from "../app/components/useSixRedLeafBannerConfig.ts";

const banner = readFileSync("app/components/SixRedLeafTopBanner.tsx", "utf8");
const hook = readFileSync("app/components/useSixRedLeafBannerConfig.ts", "utf8");
const navbar = readFileSync("app/components/Navbar.tsx", "utf8");
const owner = readFileSync("app/components/WeedOwnerPage.tsx", "utf8");

test("banner stays hidden until config explicitly enables it", () => {
  assert.equal(HIDDEN_SRL_BANNER_CONFIG.visible, false);
  assert.match(hook, /useState<SixRedLeafBannerConfig>\(HIDDEN_SRL_BANNER_CONFIG\)/);
  assert.match(banner, /if \(hidden\) return null;/);
  assert.match(navbar, /<SixRedLeafTopBanner \/>/);
  assert.match(owner, /<SixRedLeafTopBanner reserveNavSpace=\{false\} \/>/);
});

test("enabled true shows the banner for this store", () => {
  const config = resolveSixRedLeafBannerConfig(
    [{ enabled: true, disabled_stores: [], href: null, desktop_image: null, mobile_image: null }],
    SRL_STORE_IDS,
  );
  assert.equal(config.visible, true);
  assert.equal(config.href, "https://sixredleaf.com/delivery");
  assert.equal(config.desktopImage, null);
  assert.equal(config.mobileImage, null);
});

test("href and image overrides are kept when the switch is on", () => {
  const config = resolveSixRedLeafBannerConfig(
    [
      {
        enabled: true,
        disabled_stores: [],
        href: " https://sixredleaf.com/custom ",
        desktop_image: " https://cdn.example/desktop.webp ",
        mobile_image: "https://cdn.example/mobile.webp",
      },
    ],
    SRL_STORE_IDS,
  );
  assert.equal(config.visible, true);
  assert.equal(config.href, "https://sixredleaf.com/custom");
  assert.equal(config.desktopImage, "https://cdn.example/desktop.webp");
  assert.equal(config.mobileImage, "https://cdn.example/mobile.webp");
});

test("switch off, store disable, missing row, and malformed config stay hidden", () => {
  const hiddenCases: unknown[] = [
    [{ enabled: false, disabled_stores: [] }],
    [{ enabled: true, disabled_stores: ["IMC"] }],
    [{ enabled: true, disabled_stores: ["imc01"] }],
    [{ enabled: true, disabled_stores: ["indigenous-midtown"] }],
    [{ enabled: "true", disabled_stores: [] }],
    [{ disabled_stores: [] }],
    [{ enabled: true, disabled_stores: "IMC" }],
    [],
    null,
    { enabled: true },
    [{}],
  ];

  for (const rows of hiddenCases) {
    assert.equal(resolveSixRedLeafBannerConfig(rows, SRL_STORE_IDS).visible, false, JSON.stringify(rows));
  }
});
