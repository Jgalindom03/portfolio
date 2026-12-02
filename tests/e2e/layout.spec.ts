import { expect, test } from "@playwright/test";

for (const path of ["./", "es/"]) {
  test(`loads ${path} without failed requests or console errors`, async ({ page, baseURL }) => {
    const siteHost = new URL(baseURL ?? "").host;
    const problems: string[] = [];
    page.on("response", (response) => {
      if (new URL(response.url()).host === siteHost && response.status() >= 400) {
        problems.push(`${response.status()} ${response.url()}`);
      }
    });
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(`console: ${message.text()}`);
    });
    page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));

    await page.goto(path, { waitUntil: "networkidle" });

    expect(problems).toEqual([]);
  });

  test(`has no horizontal overflow at 375px on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
