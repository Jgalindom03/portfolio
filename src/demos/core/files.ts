import { t } from "./locale";

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_PDF_PAGES = 60;

async function readPdf(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  const { default: workerSrc } = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
  const loading = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const doc = await loading.promise;
  try {
    if (doc.numPages > MAX_PDF_PAGES) {
      throw Error(
        t("This demo accepts PDFs up to 60 pages.", "Esta demo admite PDF de hasta 60 páginas."),
      );
    }
    let text = "";
    for (let index = 1; index <= doc.numPages; index++) {
      const page = await doc.getPage(index);
      const content = await page.getTextContent();
      text += content.items.map((item) => ("str" in item ? item.str : "")).join(" ") + "\n";
    }
    if (!text.trim()) {
      throw Error(
        t(
          "This PDF has no extractable text. Use a text PDF.",
          "Este PDF no tiene texto extraíble. Usa un PDF con texto.",
        ),
      );
    }
    return text;
  } finally {
    await loading.destroy();
  }
}

async function readDocx(file: File): Promise<string> {
  const { default: mammoth } = await import("mammoth/mammoth.browser.min.js");
  return (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value;
}

export async function readFile(file: File | undefined): Promise<string> {
  if (!file) throw Error(t("Choose a file first.", "Selecciona un archivo."));
  if (file.size > MAX_BYTES)
    throw Error(t("Maximum file size: 10 MB.", "El tamaño máximo es 10 MB."));
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (extension === "pdf") return readPdf(file);
  if (extension === "docx") return readDocx(file);
  if (!["txt", "md", "csv", "json"].includes(extension)) {
    throw Error(t("Use PDF, DOCX, TXT or Markdown.", "Usa PDF, DOCX, TXT o Markdown."));
  }
  return file.text();
}
