import { expect, test } from "@playwright/test";

test("renders every section statically in English", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "I build AI systems for real work.",
  );
  for (const id of ["profile", "experience", "work", "certifications", "toolkit", "contact"]) {
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
  await expect(page.locator(".project-card")).toHaveCount(10);
  await expect(page.locator(".verified-badge-card")).toHaveCount(8);
  await expect(page.locator(".certificate-item")).toHaveCount(5);
  await expect(page.locator(".toolkit-group")).toHaveCount(5);
  await expect(page.locator(".experience-item")).toHaveCount(3);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("still serves the full portfolio content", async ({ page }) => {
    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".project-card")).toHaveCount(10);
  });
});

test("renders the Spanish page without English interface labels", async ({ page }) => {
  await page.goto("es/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Construyo sistemas de IA para el trabajo real.",
  );
  await expect(page.locator(".nav-links")).toContainText("Perfil");
  await expect(page.locator(".nav-links")).toContainText("Proyectos");
  const text = (await page.locator("body").textContent()) ?? "";
  for (const label of ["Try demo", "LOCAL DEMO", "WORKFLOW", "Offline demo", "Service desk"]) {
    expect(text, `"${label}" leaked into the Spanish page`).not.toContain(label);
  }
});

test("switches between the English and Spanish pages", async ({ page }) => {
  await page.goto("./");
  await page.locator(".language-toggle").click();
  await expect(page).toHaveURL(/\/portfolio\/es\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await page.locator(".language-toggle").click();
  await expect(page).toHaveURL(/\/portfolio\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
