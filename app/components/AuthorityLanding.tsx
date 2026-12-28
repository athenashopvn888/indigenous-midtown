import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";
import SafeImage from "./SafeImage";
import type { AuthorityPage } from "../lib/authorityPages";
import { STORE } from "../lib/storeIdentity";
import type { ItemProduct } from "../lib/products";
import { getItemPriceDisplay } from "../lib/itemPricing";
import styles from "./AuthorityLanding.module.css";
import VapeActionPanel from "./VapeActionPanel";
import CigaretteSeasonalNotice from "./CigaretteSeasonalNotice";
import { SHOW_CIGARETTES } from "../lib/showCigarettes";

export default function AuthorityLanding({
  page,
  cigaretteItems,
}: {
  page: AuthorityPage;
  cigaretteItems?: ItemProduct[];
}) {
  const url = `${STORE.url}${page.path}`;
  const showCigaretteShelf = Array.isArray(cigaretteItems);
  const schemaGraph: Record<string, unknown>[] = [
    { "@type": "WebPage", "@id": `${url}#webpage`, url, name: page.h1, description: page.summary, isPartOf: { "@id": `${STORE.url}/#website` }, about: { "@id": `${STORE.url}/#cannabis-store` } },
    { "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: page.faqs.map((faq) => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })) },
  ];
  if (showCigaretteShelf && cigaretteItems.length > 0) {
    schemaGraph.push({
      "@type": "ItemList",
      "@id": `${url}#cigarette-menu`,
      name: "Live cigarette packs and cartons at 93 Broadway Ave",
      numberOfItems: cigaretteItems.length,
      itemListElement: cigaretteItems.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${STORE.url}/item/${item.slug}`,
        name: item.name,
      })),
    });
  }
  const schema = { "@context": "https://schema.org", "@graph": schemaGraph };

  return (
    <main className={styles.main}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <Navbar />{SHOW_CIGARETTES && page.path.includes("native-cigarettes") && <CigaretteSeasonalNotice sticky />}
      <section className={styles.hero}>
        <div className={styles.wrap}>
          <span>{page.eyebrow}</span>
          <h1>{page.h1}</h1>
          <p>{page.summary}</p>
          <div className={styles.actions}>
            <Link href={page.menuHref}>{page.menuLabel}</Link>
            <a href={STORE.mapLinkUrl} target="_blank" rel="noopener noreferrer">Open Google Maps</a>
          </div>
        </div>
      </section>
      {page.path === "/nicotine-vape-yonge-eglinton" && <VapeActionPanel />}
      {showCigaretteShelf && (
        <section className={styles.cigShelf} aria-labelledby="live-cigarette-grid-heading">
          <div className={styles.wrap}>
            <aside className={styles.packsNote}>
              <h2>Packs &amp; Cartons Only</h2>
              <p>This Broadway Avenue shelf is packs and cartons only. Adults 19+ need valid photo ID. Live in-store stock and posted pricing are listed on the cards below and can change during the day.</p>
            </aside>
            <div className={styles.cigGridHead}>
              <h2 id="live-cigarette-grid-heading">Live cigarette packs and cartons</h2>
              <p>Current Indigenous Midtown Cannabis cigarette listings for the 93 Broadway Ave walk-in. Open a card for the item page, or use the full category if you want the complete board.</p>
            </div>
            {cigaretteItems.length > 0 ? (
              <div className={styles.cigGrid}>
                {cigaretteItems.map((item) => {
                  const itemPrice = getItemPriceDisplay(item.price, item.sku);
                  return (
                    <Link key={item.sku} href={`/item/${item.slug}`} className={styles.cigCard}>
                      <span className={styles.cigCardMedia}>
                        {item.image ? (
                          <SafeImage src={item.image} alt={item.name} loading="lazy" className={styles.cigCardImg} />
                        ) : (
                          <span className={styles.cigCardPlaceholder}>{item.name[0]}</span>
                        )}
                      </span>
                      <span className={styles.cigCardBody}>
                        <strong>{item.name}</strong>
                        {item.price ? <small>{itemPrice.display}</small> : null}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className={styles.cigEmpty}>
                Live cigarette listings are updating. Open the <Link href="/items/cigarettes">cigarette category</Link> for the current Broadway Avenue menu.
              </p>
            )}
          </div>
        </section>
      )}
      <section className={styles.content}>
        <div className={styles.layout}>
          <article>
            <h2>At Broadway Avenue and Yonge–Eglinton</h2>
            {page.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </article>
          <aside>
            <h2>Plan your visit</h2>
            <p><strong>{STORE.name}</strong><br />{STORE.addressLine}<br /><a href={`tel:${STORE.phoneE164}`}>{STORE.phoneDisplay}</a><br />{STORE.hoursDetail}</p>
            <p>Adults 19+ with government photo ID.</p>
            <Link href="/visit">Subway, parking and arrival details</Link>
          </aside>
          <section className={styles.faq}>
            <h2>Frequently asked questions</h2>
            {page.faqs.map((faq) => <details key={faq.q}><summary>{faq.q}</summary><p>{faq.a}</p></details>)}
          </section>
        </div>
      </section>
      <Footer />
    </main>
  );
}
