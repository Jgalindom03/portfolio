import { expect, test } from "@playwright/test";

test("filters projects by category and announces the count", async ({ page }) => {
  await page.goto("./");
  const visibleCards = page.locator(".project-card:visible");
  const status = page.locator(".filter-status");

  await page.getByRole("button", { name: "Professional", exact: true }).click();
  await expect(visibleCards).toHaveCount(8);
  await expect(status).toHaveText("8 projects shown");

  await page.getByRole("button", { name: "Independent & academic" }).click();
  await expect(visibleCards).toHaveCount(2);

  const all = page.getByRole("button", { name: "All work" });
  await all.click();
  await expect(visibleCards).toHaveCount(10);
  await expect(all).toHaveAttribute("aria-pressed", "true");
});

test("announces the filter count in Spanish", async ({ page }) => {
  await page.goto("es/");
  await page.getByRole("button", { name: "Personales y académicos" }).click();
  await expect(page.locator(".filter-status")).toHaveText("2 proyectos visibles");
});

test("steps through a project walkthrough", async ({ page }) => {
  await page.goto("./");
  const card = page.locator(".project-card-azure-agents");
  await card.locator("summary").click();
  const preview = card.locator("[data-workflow-preview]");

  await preview.getByRole("button", { name: "Next step" }).click();

  await expect(preview.locator("[data-workflow-stage]")).toHaveText("Route");
  await expect(preview.locator("[data-workflow-status]")).toHaveText(/^Step 2 of 3: Route\. /);
  await expect(preview.locator(".workflow-rail li").nth(1)).toHaveAttribute("aria-current", "step");
});

test("announces walkthrough steps in Spanish", async ({ page }) => {
  await page.goto("es/");
  const card = page.locator(".project-card-azure-agents");
  await card.locator("summary").click();
  const preview = card.locator("[data-workflow-preview]");

  await preview.getByRole("button", { name: "Siguiente paso" }).click();

  await expect(preview.locator("[data-workflow-status]")).toHaveText(/^Paso 2 de 3: /);
});

test("switches the voice scenario transcript", async ({ page }) => {
  await page.goto("./");
  const card = page.locator(".project-card-voice-agents");
  await card.locator("summary").click();
  const scenario = card.getByRole("button", { name: "Restaurant booking" });

  await scenario.click();

  await expect(scenario).toHaveAttribute("aria-pressed", "true");
  const transcript = card.locator(".voice-transcript:visible");
  await expect(transcript).toHaveCount(1);
  await expect(transcript.locator(".transcript-topline")).toContainText("Restaurant booking");
  await expect(transcript.locator(".transcript-turn").first()).toContainText(
    "For what day and how many people?",
  );
});
