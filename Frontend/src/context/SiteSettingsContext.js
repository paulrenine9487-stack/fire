import { createContext, useContext } from "react";

export const DEFAULT_PUBLIC_SETTINGS = {
  seo: {
    siteTitle: "Deeksha Crackers — Sivakasi Fireworks Store",
    metaDescription:
      "Shop authentic Sivakasi green crackers, Diwali gift boxes, sparklers, flower pots, and rockets at direct wholesale prices.",
    metaKeywords: "crackers, fireworks, sivakasi crackers, diwali gift box, sparklers",
    ogImage: "/images/hero2.png",
    canonicalUrl: import.meta.env.PROD
      ? "https://fire-delta-lime.vercel.app/"
      : "http://localhost:5173/",
    robotsIndex: true
  },
  payment: {
    upiId: "8807406815@axisbank",
    merchantName: "SARATHKUMAR R",
    enableUpi: true,
    enableCod: true,
    enableRazorpay: true,
    razorpayMode: "test",
    razorpayKeyId: "",
    razorpayThemeColor: "#be123c",
    currency: "INR"
  },
  appearance: {
    brandName: "DEEKSHA",
    brandTagline: "SIVAKASI CRACKERS",
    announcementText: "Direct Sivakasi Wholesale Prices",
    phone: "+91 8807406815",
    heroBadge: "DIRECT FROM SIVAKASI • 2026 FESTIVE EDITION",
    heroTitlePrefix: "Celebrate Brighter With",
    heroTitleHighlight: "Authentic Sivakasi",
    heroTitleSuffix: "Fireworks",
    heroSubtitle:
      "Factory-direct pricing on certified green crackers, family gift boxes, sparklers, and aerial sky rockets packed safely for every celebration.",
    newsletterEyebrow: "FESTIVE ALERTS",
    newsletterTitle: "Stay Up to Date About Our Latest Diwali Offers",
    footerDescription:
      "Direct Sivakasi wholesale and retail store for certified green fireworks, festive gift boxes, sparklers, and aerial celebration packs.",
    footerAddress: "Deeksha Crackers – Madathupatti, Sivakasi, Tamil Nadu",
    primaryColor: "#111827",
    accentColor: "#be123c",
    goldColor: "#f59e0b",
    pageBgColor: "#fafafa",
    heroBgTint: "#fff1f2",
    cardRadius: 20,
    cardShadow: "medium",
    cardBorderColor: "#e2e8f0",
    showDiscountBadge: true,
    showSizePill: true
  }
};

export const SiteSettingsContext = createContext({
  settings: DEFAULT_PUBLIC_SETTINGS,
  reloadSettings: async () => {},
  applySectionUpdate: () => {}
});

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
