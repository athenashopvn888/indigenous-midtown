"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import styles from "./SixRedLeafTopBanner.module.css";
import { useSixRedLeafBannerConfig } from "./useSixRedLeafBannerConfig";

const DESKTOP_SRC = "/images/sixredleaf-delivery-desktop.webp";
const MOBILE_SRC = "/images/sixredleaf-delivery-mobile.webp";
const IMAGE_ALT = "Native cigarette carton delivery Toronto - Six Red Leaf (Sponsored)";
const LINK_LABEL = "SixRedLeaf Smoke Shop - Native Smoke Delivery (Sponsored)";
const NAV_CLEARANCE_THRESHOLD_PX = 72;
const FOLLOW_ON_GAP_PX = 24;

function isTvBoardPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname === "/tv" ||
    pathname === "/tv2" ||
    pathname.startsWith("/tv/") ||
    pathname.startsWith("/tv2/")
  );
}

function isSkippableSibling(el: HTMLElement): boolean {
  const tag = el.tagName;
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "LINK") return true;
  const cs = window.getComputedStyle(el);
  return cs.display === "none" || cs.position === "fixed" || cs.position === "absolute";
}

export default function SixRedLeafTopBanner({
  reserveNavSpace = true,
}: {
  reserveNavSpace?: boolean;
}) {
  const pathname = usePathname();
  const bannerRef = useRef<HTMLElement>(null);
  const srl = useSixRedLeafBannerConfig();
  const hiddenOnTv = isTvBoardPath(pathname);
  const hidden = hiddenOnTv || !srl.visible;

  useLayoutEffect(() => {
    if (hidden) return;
    const banner = bannerRef.current;
    if (!banner) return;

    const restored: Array<{
      el: HTMLElement;
      paddingTop: string;
      marginTop: string;
      paddingPriority: string;
      marginPriority: string;
    }> = [];

    const collapseFollowOnClearance = () => {
      let sibling = banner.nextElementSibling as HTMLElement | null;
      while (sibling) {
        if (!isSkippableSibling(sibling) && !sibling.hasAttribute("data-cigarette-seasonal-wrap")) {
          const cs = window.getComputedStyle(sibling);
          const paddingTop = Number.parseFloat(cs.paddingTop) || 0;
          const marginTop = Number.parseFloat(cs.marginTop) || 0;
          if (paddingTop >= NAV_CLEARANCE_THRESHOLD_PX || marginTop >= NAV_CLEARANCE_THRESHOLD_PX) {
            restored.push({
              el: sibling,
              paddingTop: sibling.style.getPropertyValue("padding-top"),
              marginTop: sibling.style.getPropertyValue("margin-top"),
              paddingPriority: sibling.style.getPropertyPriority("padding-top"),
              marginPriority: sibling.style.getPropertyPriority("margin-top"),
            });
            if (paddingTop >= NAV_CLEARANCE_THRESHOLD_PX) {
              sibling.style.setProperty("padding-top", `${FOLLOW_ON_GAP_PX}px`, "important");
            }
            if (marginTop >= NAV_CLEARANCE_THRESHOLD_PX) {
              sibling.style.setProperty("margin-top", "0px", "important");
            }
          }
        }
        sibling = sibling.nextElementSibling as HTMLElement | null;
      }
    };

    const applyClearance = () => {
      const nav = document.getElementById("main-nav");
      if (nav) {
        const current = Number.parseFloat(window.getComputedStyle(banner).marginTop) || 0;
        const flowTopDoc = banner.getBoundingClientRect().top + window.scrollY - current;
        const need = Math.max(0, Math.ceil(nav.getBoundingClientRect().bottom - flowTopDoc));
        banner.style.marginTop = `${need}px`;
        return;
      }
      const bar = document.querySelector<HTMLElement>(".deliveryAnnouncement");
      if (bar) {
        const current = Number.parseFloat(window.getComputedStyle(banner).marginTop) || 0;
        const flowTopDoc = banner.getBoundingClientRect().top + window.scrollY - current;
        const need = Math.max(0, Math.ceil(bar.getBoundingClientRect().bottom - flowTopDoc));
        banner.style.marginTop = `${need}px`;
      }
    };

    collapseFollowOnClearance();
    applyClearance();

    const nav = document.getElementById("main-nav");
    const ro = new ResizeObserver(() => {
      applyClearance();
    });
    if (nav) ro.observe(nav);
    window.addEventListener("resize", applyClearance);
    window.addEventListener("load", applyClearance);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", applyClearance);
      window.removeEventListener("load", applyClearance);
      banner.style.marginTop = "";
      for (const entry of restored) {
        if (entry.paddingTop) entry.el.style.setProperty("padding-top", entry.paddingTop, entry.paddingPriority);
        else entry.el.style.removeProperty("padding-top");
        if (entry.marginTop) entry.el.style.setProperty("margin-top", entry.marginTop, entry.marginPriority);
        else entry.el.style.removeProperty("margin-top");
      }
    };
  }, [hidden, pathname, reserveNavSpace]);

  if (hidden) return null;

  return (
    <aside
      ref={bannerRef}
      className={`${styles.banner} ${reserveNavSpace ? styles.bannerNavClearance : styles.bannerBarClearance}`}
      data-sixredleaf-top-banner=""
      data-nav-clearance-self=""
      aria-label="Sponsored delivery banner"
    >
      <div className={styles.inner}>
        <a
          className={styles.link}
          href={srl.href}
          target="_blank"
          rel="sponsored noopener noreferrer"
          aria-label={LINK_LABEL}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={`${styles.image} ${styles.desktopImage}`}
            src={srl.desktopImage ?? DESKTOP_SRC}
            alt={IMAGE_ALT}
            width={1440}
            height={480}
            decoding="async"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={`${styles.image} ${styles.mobileImage}`}
            src={srl.mobileImage ?? MOBILE_SRC}
            alt={IMAGE_ALT}
            width={800}
            height={800}
            decoding="async"
          />
        </a>
      </div>
    </aside>
  );
}
