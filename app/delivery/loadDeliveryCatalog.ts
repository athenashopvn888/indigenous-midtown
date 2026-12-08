import { unstable_cache } from "next/cache";
import menu from "./delivery-menu.json";
import {
  DELIVERY_CATALOG_URL,
  DELIVERY_STORE_ID,
  resolveDeliveryCatalog,
  type DeliveryMenuDecision,
  type DeliveryMenuSnapshot,
} from "./deliveryCatalog";

type MenuProduct = (typeof menu.products)[number];

const shippedSnapshot: DeliveryMenuSnapshot<MenuProduct> = {
  products: menu.products,
  importedAt: menu.importedAt,
};

/**
 * Last live menu for this process. A failed revalidation serves this entry,
 * then the shipped snapshot, instead of dropping the menu.
 */
let lastGood: DeliveryMenuSnapshot<MenuProduct> | null = null;

async function readDeliveryCatalog(): Promise<DeliveryMenuSnapshot<MenuProduct>> {
  const res = await fetch(DELIVERY_CATALOG_URL, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let data: Record<string, unknown> | null = null;
  try { data = JSON.parse(text) as Record<string, unknown>; } catch { data = null; }
  const parsed = resolveDeliveryCatalog({
    status: res.status,
    data,
    storeId: DELIVERY_STORE_ID,
    saved: null,
    snapshot: shippedSnapshot,
  });
  if (parsed.source !== "live") throw new Error("delivery catalog unusable");
  return { products: parsed.products, importedAt: parsed.importedAt };
}

const readCachedDeliveryCatalog = unstable_cache(readDeliveryCatalog, ["imc-delivery-catalog"], { revalidate: 300 });

function cacheMissing(error: unknown): boolean {
  return error instanceof Error && error.message.includes("incrementalCache missing");
}

function savedMenu(): DeliveryMenuDecision<MenuProduct> {
  if (lastGood && lastGood.products.length > 0) {
    console.warn("[delivery] catalog fetch failed; serving the last good menu");
    return { products: lastGood.products, importedAt: lastGood.importedAt, source: "last-good" };
  }
  console.warn("[delivery] catalog fetch failed; serving the shipped menu");
  return { products: shippedSnapshot.products, importedAt: shippedSnapshot.importedAt, source: "snapshot" };
}

/** Server-only. Never throws: a failed read renders the last live menu, or the shipped snapshot. */
export async function getDeliveryCatalog(): Promise<DeliveryMenuDecision<MenuProduct>> {
  try {
    const live = await readCachedDeliveryCatalog();
    lastGood = live;
    return { ...live, source: "live" };
  } catch (error) {
    if (lastGood && lastGood.products.length > 0) return savedMenu();
    if (!cacheMissing(error)) return savedMenu();
    try {
      const live = await readDeliveryCatalog();
      lastGood = live;
      return { ...live, source: "live" };
    } catch {
      return savedMenu();
    }
  }
}
