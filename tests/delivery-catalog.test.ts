import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { DELIVERY_STORE_ID, resolveDeliveryCatalog, type DeliveryMenuSnapshot } from "../app/delivery/deliveryCatalog.ts";

const STORE = "IM";

function product(id: string) {
  return {
    publicProductId: id,
    name: `Strain ${id}`,
    tier: "Exotics",
    category: "Indica",
    strain: "Indica",
    thc: "30%",
    effects: ["Calm"],
    description: null,
    images: ["https://athena-cannabis-images.vercel.app/products/delivery/v1/example.webp"],
    priceOptions: [{ key: "weight_28g", label: "28g", price: 100 }],
  };
}

function catalog(count: number, extra: Record<string, unknown> = {}) {
  return {
    ok: true,
    storeId: STORE,
    versionId: "fl-20261125000032-203af103",
    importedAt: "2026-11-25T00:00:13.239Z",
    products: Array.from({ length: count }, (_, index) => product(String(index + 1))),
    ...extra,
  };
}

const snapshot: DeliveryMenuSnapshot<ReturnType<typeof product>> = {
  products: [product("shipped")],
  importedAt: "2026-07-28T06:16:25.622Z",
};

test("a 49-product same-store catalog is the live menu", () => {
  const decided = resolveDeliveryCatalog({
    status: 200,
    data: catalog(49),
    storeId: DELIVERY_STORE_ID,
    saved: null,
    snapshot,
  });
  assert.equal(decided.source, "live");
  assert.equal(decided.products.length, 49);
  assert.equal(decided.importedAt, "2026-11-25T00:00:13.239Z");
  assert.equal(DELIVERY_STORE_ID, "IM");
});

test("a failed fetch serves the last good menu, then the shipped snapshot", () => {
  const live = resolveDeliveryCatalog({ status: 200, data: catalog(49), storeId: STORE, saved: null, snapshot });
  const saved = { products: live.products, importedAt: live.importedAt };
  const failed = resolveDeliveryCatalog({
    status: 500,
    data: { ok: false, storeId: STORE },
    storeId: STORE,
    saved,
    snapshot,
  });
  assert.equal(failed.source, "last-good");
  assert.equal(failed.products.length, 49);
  assert.equal(failed.products[0]?.publicProductId, "1");
  assert.equal(failed.importedAt, live.importedAt);

  const cold = resolveDeliveryCatalog({ status: 0, data: null, storeId: STORE, saved: null, snapshot });
  assert.equal(cold.source, "snapshot");
  assert.equal(cold.products.length, 1);
  assert.equal(cold.products[0]?.publicProductId, "shipped");
});

test("another store, an empty list, and unpriced rows do not replace the menu", () => {
  const saved = { products: catalog(49).products, importedAt: "2026-11-25T00:00:13.239Z" };
  const other = resolveDeliveryCatalog({
    status: 200,
    data: { ok: true, storeId: "ZZZ99", products: [product("other-store")] },
    storeId: STORE,
    saved,
    snapshot,
  });
  assert.equal(other.source, "last-good");
  assert.equal(other.products.length, 49);
  assert.ok(other.products.every((item) => item.publicProductId !== "other-store"));

  const coldOther = resolveDeliveryCatalog({
    status: 200,
    data: { ok: true, storeId: "ZZZ99", products: [product("other-store")] },
    storeId: STORE,
    saved: null,
    snapshot,
  });
  assert.equal(coldOther.source, "snapshot");

  const empty = resolveDeliveryCatalog({
    status: 200,
    data: { ok: true, storeId: STORE, products: [] },
    storeId: STORE,
    saved,
    snapshot,
  });
  assert.equal(empty.source, "last-good");
  assert.equal(empty.products.length, 49);

  const unpriced = resolveDeliveryCatalog({
    status: 200,
    data: {
      ok: true,
      storeId: STORE,
      products: [{ publicProductId: "bare", name: "No price", tier: "Exotics", images: [] }],
    },
    storeId: STORE,
    saved: null,
    snapshot,
  });
  assert.equal(unpriced.source, "snapshot");
});

test("the delivery loader no longer requires 50 products", () => {
  const src = [
    readFileSync("app/delivery/DeliveryContent.tsx", "utf8"),
    readFileSync("app/delivery/deliveryCatalog.ts", "utf8"),
    readFileSync("app/delivery/loadDeliveryCatalog.ts", "utf8"),
  ].join("\n");
  assert.doesNotMatch(src, />=\s*50|MIN_PRODUCTS/);
  assert.match(src, /lastGood/);
  assert.match(src, /resolveDeliveryCatalog/);
  assert.match(readFileSync("app/delivery/loadDeliveryCatalog.ts", "utf8"), /serving the last good menu/);
  assert.match(readFileSync("app/delivery/loadDeliveryCatalog.ts", "utf8"), /serving the shipped menu/);
});
