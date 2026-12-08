/** Catalog store id. The fleet code is IMC01; this menu is published as IM. */
export const DELIVERY_STORE_ID = "IM";

export const DELIVERY_CATALOG_URL = `https://milestone-1-demo.vercel.app/api/catalog?store=${encodeURIComponent(DELIVERY_STORE_ID)}`;

export type DeliveryMenuSnapshot<T> = {
  products: T[];
  importedAt: string;
};

export type DeliveryMenuSource = "live" | "last-good" | "snapshot";

export type DeliveryMenuDecision<T> = DeliveryMenuSnapshot<T> & {
  source: DeliveryMenuSource;
};

function isPricedProduct(entry: unknown): entry is {
  publicProductId: string;
  name: string;
  tier: string;
  images: unknown[];
  priceOptions: unknown[];
} {
  if (!entry || typeof entry !== "object") return false;
  const product = entry as {
    publicProductId?: unknown;
    name?: unknown;
    tier?: unknown;
    images?: unknown;
    priceOptions?: unknown;
  };
  return typeof product.publicProductId === "string"
    && product.publicProductId.length > 0
    && typeof product.name === "string"
    && product.name.trim().length > 0
    && typeof product.tier === "string"
    && product.tier.length > 0
    && Array.isArray(product.images)
    && Array.isArray(product.priceOptions)
    && product.priceOptions.length > 0;
}

/** Priced, well-formed rows only. A short catalog is still a menu. */
export function pricedDeliveryProducts<T>(raw: unknown): T[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isPricedProduct) as T[];
}

/**
 * A non-empty, well-formed, same-store priced catalog is the menu.
 * Version and import time are not store signals.
 * A count floor of 50 rejected the live 49-product catalog.
 * A failed or unusable payload keeps the last good menu, then the shipped snapshot.
 */
export function resolveDeliveryCatalog<T>(input: {
  status: number;
  data: Record<string, unknown> | null;
  storeId: string;
  saved: DeliveryMenuSnapshot<T> | null;
  snapshot: DeliveryMenuSnapshot<T>;
}): DeliveryMenuDecision<T> {
  const { status, data, storeId, saved, snapshot } = input;
  const fallback = (): DeliveryMenuDecision<T> => {
    if (saved && saved.products.length > 0) {
      return { products: saved.products, importedAt: saved.importedAt, source: "last-good" };
    }
    return { products: snapshot.products, importedAt: snapshot.importedAt, source: "snapshot" };
  };
  if (!data || status < 200 || status >= 300 || data.ok === false || data.code === "STORE_NOT_FOUND" || data.storeId !== storeId) {
    return fallback();
  }
  const products = pricedDeliveryProducts<T>(data.products);
  if (products.length === 0) return fallback();
  return { products, importedAt: String(data.importedAt || ""), source: "live" };
}
