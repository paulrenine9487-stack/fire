import { useCallback, useEffect, useState } from "react";
import { DEFAULT_PUBLIC_SETTINGS, SiteSettingsContext } from "./SiteSettingsContext";
import { API_BASE_URL } from "../config/api";

const SHADOW_PRESETS = {
  subtle: "0 1px 4px rgba(15, 23, 42, 0.04)",
  medium: "0 4px 16px rgba(15, 23, 42, 0.06)",
  elevated: "0 14px 32px rgba(15, 23, 42, 0.12)"
};

function applyThemeToDocument(settings) {
  const { seo, appearance } = settings;

  if (seo?.siteTitle) {
    document.title = seo.siteTitle;
  }

  const ensureMeta = (name, content) => {
    if (!content) return;
    let tag = document.querySelector(`meta[name="${name}"]`);
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute("name", name);
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", content);
  };

  ensureMeta("description", seo?.metaDescription);
  ensureMeta("keywords", seo?.metaKeywords);
  ensureMeta("robots", seo?.robotsIndex === false ? "noindex, nofollow" : "index, follow");

  if (seo?.canonicalUrl) {
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", seo.canonicalUrl);
  }

  const root = document.documentElement.style;
  root.setProperty("--primary", appearance.primaryColor || "#111827");
  root.setProperty("--accent", appearance.accentColor || "#be123c");
  root.setProperty("--gold", appearance.goldColor || "#f59e0b");
  root.setProperty("--bg", appearance.pageBgColor || "#fafafa");
  root.setProperty("--hero-tint", appearance.heroBgTint || "#fff1f2");
  root.setProperty("--card-radius", `${Number(appearance.cardRadius) || 20}px`);
  root.setProperty("--card-border", appearance.cardBorderColor || "#e2e8f0");
  root.setProperty(
    "--shadow-sm",
    SHADOW_PRESETS[appearance.cardShadow] || SHADOW_PRESETS.medium
  );
}

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_PUBLIC_SETTINGS);

  const applySectionUpdate = useCallback((section, sectionData) => {
    if (!section || !sectionData) return;
    setSettings((prev) => {
      const next = {
        ...prev,
        [section]: { ...(prev[section] || {}), ...sectionData }
      };
      applyThemeToDocument(next);
      return next;
    });
  }, []);

  const reloadSettings = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/settings/public`, {
        cache: "no-store"
      });
      if (!res.ok) return;
      const data = await res.json();
      const merged = {
        seo: { ...DEFAULT_PUBLIC_SETTINGS.seo, ...(data.seo || {}) },
        payment: { ...DEFAULT_PUBLIC_SETTINGS.payment, ...(data.payment || {}) },
        appearance: { ...DEFAULT_PUBLIC_SETTINGS.appearance, ...(data.appearance || {}) }
      };
      setSettings(merged);
      applyThemeToDocument(merged);
    } catch {
      applyThemeToDocument(DEFAULT_PUBLIC_SETTINGS);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reloadSettings();
  }, [reloadSettings]);

  return (
    <SiteSettingsContext.Provider value={{ settings, reloadSettings, applySectionUpdate }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}
