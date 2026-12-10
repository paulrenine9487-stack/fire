/**
 * Computes a live 0-100 SEO health score and checklist from site SEO settings and product catalog.
 */
export function analyzeSeo(seo = {}, products = []) {
  const titleLen = String(seo.siteTitle || "").trim().length;
  const descLen = String(seo.metaDescription || "").trim().length;
  const keywords = String(seo.metaKeywords || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  const hasOgImage = Boolean(String(seo.ogImage || "").trim());
  const hasCanonical = Boolean(String(seo.canonicalUrl || "").trim());
  const indexable = seo.robotsIndex !== false;

  const productsWithDesc = products.filter((p) => String(p.description || "").trim().length >= 15).length;
  const productsWithImg = products.filter((p) => Boolean(String(p.image || "").trim())).length;
  const catalogRatio =
    products.length > 0
      ? (productsWithDesc + productsWithImg) / (products.length * 2)
      : 1;

  const checks = [
    {
      id: "title",
      label: "Meta Title Length (30–60 chars optimal)",
      detail: titleLen === 0 ? "Missing title" : `${titleLen} characters`,
      points: titleLen >= 30 && titleLen <= 65 ? 20 : titleLen > 0 ? 12 : 0,
      max: 20,
      passed: titleLen >= 30 && titleLen <= 65
    },
    {
      id: "description",
      label: "Meta Description (110–160 chars optimal)",
      detail: descLen === 0 ? "Missing description" : `${descLen} characters`,
      points: descLen >= 100 && descLen <= 165 ? 20 : descLen > 0 ? 12 : 0,
      max: 20,
      passed: descLen >= 100 && descLen <= 165
    },
    {
      id: "keywords",
      label: "Target Keywords (at least 4 terms)",
      detail: `${keywords.length} keyword(s)`,
      points: keywords.length >= 4 ? 15 : keywords.length >= 2 ? 9 : 0,
      max: 15,
      passed: keywords.length >= 4
    },
    {
      id: "ogImage",
      label: "Social / Open Graph Image",
      detail: hasOgImage ? seo.ogImage : "Not configured",
      points: hasOgImage ? 15 : 0,
      max: 15,
      passed: hasOgImage
    },
    {
      id: "indexing",
      label: "Canonical URL & Search Engine Indexing",
      detail: indexable && hasCanonical ? "Indexable with canonical URL" : "Check robots or canonical URL",
      points: indexable && hasCanonical ? 15 : indexable || hasCanonical ? 8 : 0,
      max: 15,
      passed: indexable && hasCanonical
    },
    {
      id: "catalog",
      label: "Product Catalog Richness (Descriptions & Images)",
      detail: `${productsWithImg}/${products.length} images, ${productsWithDesc}/${products.length} descriptions`,
      points: Math.round(catalogRatio * 15),
      max: 15,
      passed: catalogRatio >= 0.85
    }
  ];

  const score = Math.min(
    100,
    checks.reduce((sum, item) => sum + item.points, 0)
  );

  const grade =
    score >= 85 ? "Excellent" : score >= 65 ? "Good" : score >= 45 ? "Needs Work" : "Poor";
  const color =
    score >= 85 ? "#059669" : score >= 65 ? "#d97706" : "#dc2626";

  return { score, grade, color, checks };
}
