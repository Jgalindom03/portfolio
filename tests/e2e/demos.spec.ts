import { expect, test, type Page } from "@playwright/test";
import JSZip from "jszip";

const demoIds = [
  "azure-agents",
  "voice-agents",
  "whatsapp",
  "sales-agents",
  "ticket-triage",
  "interviewer",
  "knowledge-rag",
  "marine-cnn",
  "bank-delivery",
  "cloud-interview",
];

const allowedHosts = new Set(["images.credly.com"]);

function watchNetwork(page: Page, baseURL: string | undefined): string[] {
  const siteHost = new URL(baseURL ?? "").host;
  const offenders: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.protocol === "data:" || url.protocol === "blob:") return;
    if (url.host !== siteHost && !allowedHosts.has(url.host)) offenders.push(request.url());
  });
  return offenders;
}

function pdfWithText(text: string): Buffer {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 144] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${`BT /F1 18 Tf 20 100 Td (${text}) Tj ET`.length} >>\nstream\nBT /F1 18 Tf 20 100 Td (${text}) Tj ET\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((body, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

async function docxWithText(text: string): Promise<Buffer> {
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
  );
  zip.file(
    "_rels/.rels",
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  );
  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`,
  );
  return zip.generateAsync({ type: "nodebuffer" });
}

for (const id of demoIds) {
  test(`${id} opens, switches screens and returns focus when closed`, async ({ page, baseURL }) => {
    const offenders = watchNetwork(page, baseURL);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("./");
    const launcher = page.locator(`[data-open-poc="${id}"]`);
    await launcher.click();
    const dialog = page.locator("dialog[open]");
    await expect(dialog.locator("#poc-title")).toBeVisible();

    const breadcrumb = dialog.locator(".wb-breadcrumb strong");
    const firstScreen = (await breadcrumb.textContent()) ?? "";
    await dialog.locator(".wb-nav button").nth(1).click();
    await expect(breadcrumb).not.toHaveText(firstScreen);

    await dialog.locator(".poc-close").click();
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await expect(launcher).toBeFocused();
    expect(offenders).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("Escape closes an open demo", async ({ page }) => {
  await page.goto("./");
  await page.locator('[data-open-poc="bank-delivery"]').click();
  await expect(page.locator("dialog[open]")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("the demo shell speaks Spanish on the Spanish page", async ({ page }) => {
  await page.goto("es/");
  await page.locator('[data-open-poc="knowledge-rag"]').click();
  await expect(page.locator("#poc-title")).toHaveText("Asistente documental");
  await expect(page.locator(".wb-nav button").first()).toContainText("Consulta y fuentes");
  await expect(page.locator(".poc-footer")).toContainText("Reiniciar sesión");
});

test.describe("document ingestion reads files locally", () => {
  const files = [
    {
      name: "horario.pdf",
      mimeType: "application/pdf",
      build: () => pdfWithText("Horario de verano"),
    },
    {
      name: "horario.docx",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      build: () => docxWithText("Horario de invierno"),
    },
    {
      name: "comedor.txt",
      mimeType: "text/plain",
      build: () => Buffer.from("## Comedor\nEl comedor abre a las 13:00."),
    },
  ];

  for (const file of files) {
    test(`ingests ${file.name}`, async ({ page, baseURL }) => {
      const offenders = watchNetwork(page, baseURL);
      await page.goto("./");
      await page.locator('[data-open-poc="knowledge-rag"]').click();
      const dialog = page.locator("dialog[open]");
      await dialog.locator('[data-action="tab:admin"]').click();

      await dialog
        .locator('input[name="document"]')
        .setInputFiles({ name: file.name, mimeType: file.mimeType, buffer: await file.build() });
      await dialog.locator('[data-action="upload"]').click();

      await expect(dialog.locator(".wb-status")).toContainText("new passages indexed.");
      await expect(dialog.locator(".wb-table-wrap")).toContainText(file.name);
      expect(offenders).toEqual([]);
    });
  }
});

test("ticket triage embeds the standalone support workspace", async ({ page }) => {
  await page.goto("./");
  await page.locator('[data-open-poc="ticket-triage"]').click();
  const frame = page.frameLocator("iframe.wb-ticket-frame");
  await expect(frame.locator(".nav-item").first()).toContainText("Bandeja inteligente");
  await expect(frame.locator(".ticket-item")).toHaveCount(5);
});

test("every demo dialog fits a 375px wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("./");
  for (const id of demoIds) {
    await page.locator(`[data-open-poc="${id}"]`).click();
    const box = await page.locator("dialog[open]").boundingBox();
    expect(box, `${id} dialog is not rendered`).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
    await page.keyboard.press("Escape");
  }
});
