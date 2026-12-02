import { expect, test } from "@playwright/test";

const site = "https://jgalindom03.github.io/portfolio/";

const pages = [
  { path: "./", lang: "en", canonical: site, ogLocale: "en_US", alternateLocale: "es_ES" },
  { path: "es/", lang: "es", canonical: `${site}es/`, ogLocale: "es_ES", alternateLocale: "en_US" },
];

for (const entry of pages) {
  test(`${entry.lang} page declares canonical, alternates and social metadata`, async ({
    page,
  }) => {
    await page.goto(entry.path);
    const head = page.locator("head");
    await expect(head.locator('link[rel="canonical"]')).toHaveAttribute("href", entry.canonical);
    await expect(head.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      site,
    );
    await expect(head.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute(
      "href",
      `${site}es/`,
    );
    await expect(head.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      "href",
      site,
    );
    await expect(head.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      entry.canonical,
    );
    await expect(head.locator('meta[property="og:locale"]')).toHaveAttribute(
      "content",
      entry.ogLocale,
    );
    await expect(head.locator('meta[property="og:locale:alternate"]')).toHaveAttribute(
      "content",
      entry.alternateLocale,
    );
    await expect(head.locator('link[rel="sitemap"]')).toHaveAttribute(
      "href",
      "/portfolio/sitemap-index.xml",
    );
  });
}

test("the embedded tickets workspace is excluded from search engines", async ({ page }) => {
  await page.goto("demos/tickets/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
});

test("the sitemap lists both home pages and no embedded demos", async ({ request }) => {
  const index = await request.get("sitemap-index.xml");
  expect(index.ok()).toBe(true);
  const sitemap = await (await request.get("sitemap-0.xml")).text();
  expect(sitemap).toContain(`<loc>${site}</loc>`);
  expect(sitemap).toContain(`<loc>${site}es/</loc>`);
  expect(sitemap).not.toContain("/demos/");
  expect(sitemap).not.toContain("404");
});

test("unknown routes answer 404 with a way back home", async ({ page }) => {
  const response = await page.goto("does-not-exist/");
  expect(response?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.locator(`a[href="/portfolio/"]`).first()).toBeVisible();
  await expect(page.locator(`a[href="/portfolio/es/"]`).first()).toBeVisible();
});
