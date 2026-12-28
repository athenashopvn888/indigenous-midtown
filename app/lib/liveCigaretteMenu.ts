import { getCigaretteSnapshot, reconcileSurfaceItems, toPublicCigaretteState } from "./cigaretteFeed";
import { fetchLiveProducts, type ItemProduct } from "./products";
import { isHiddenCigaretteItem, SHOW_CIGARETTES } from "./showCigarettes";

/** Same live CIGARETTES shelf as `/items/cigarettes`: tv-data/menu loader, then category filter. */
export async function loadLiveCigaretteMenuItems(): Promise<ItemProduct[]> {
  const { items: liveItems } = await fetchLiveProducts();
  const { web: showCigarettes } = toPublicCigaretteState(await getCigaretteSnapshot());
  let items = reconcileSurfaceItems(liveItems, [], showCigarettes).filter(
    (item) => item.category.toUpperCase() === "CIGARETTES",
  );
  if (!SHOW_CIGARETTES) items = items.filter((item) => !isHiddenCigaretteItem(item));
  return items;
}
