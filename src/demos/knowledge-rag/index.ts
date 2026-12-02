import type { DemoFactory, DemoState } from "../core/types";
import { ui } from "../core/ui";

interface Chunk {
  source: string;
  text: string;
}

interface RankedChunk extends Chunk {
  score: number;
}

interface State extends DemoState {
  chunks: Chunk[];
  documents: { name: string; count: number }[];
  history: { question: string; answer: string; sources: string[] }[];
  query: string;
  reply: { answer: string; sources: RankedChunk[] } | null;
}

const demo: DemoFactory<State> = () => {
  const { t } = ui;
  const fixture =
    "## Atención al público\nLa secretaría de la institución de muestra atiende de lunes a viernes, de 09:00 a 14:00.\n\n## Solicitudes de acceso\nPara solicitar acceso, indica el recurso, la justificación y la persona que lo aprueba.\n\n## Comunicación de incidencias\nUna incidencia debe incluir los síntomas, la hora y el servicio afectado.\n\n## Inscripción\nLa solicitud de inscripción requiere el formulario y una identificación. La confirmación se comunica después de la revisión.";
  const chunk = (text: string, source: string): Chunk[] =>
    text.split(/(?=^##? )/m).flatMap((section) => {
      const clean = section.trim();
      if (!clean) return [];
      const chunks: Chunk[] = [];
      for (let i = 0; i < clean.length; i += 700)
        chunks.push({ source, text: clean.slice(i, i + 850) });
      return chunks;
    });
  const initial = (): State => ({
    tab: "ask",
    chunks: chunk(fixture, "manual-demo.md"),
    documents: [{ name: "manual-demo.md", count: 4 }],
    history: [],
    query: "¿Qué necesito para solicitar acceso?",
    reply: null,
    message: "",
  });
  return {
    title: () => t("Document assistant", "Asistente documental"),
    basis: "source",
    init: initial,
    tabs: () => [
      ["ask", t("Ask & sources", "Consulta y fuentes")],
      ["admin", t("Documents & ingestion", "Documentos e ingesta")],
      ["index", t("Indexed passages", "Fragmentos indexados")],
      ["history", t("Conversation history", "Historial de consultas")],
    ],
    render(s, u) {
      const { e, field: f, area: a, input: i, button: b, notice: n, metric, panel, icon } = u;
      const stats =
        '<div class="wb-metrics">' +
        metric(t("Documents", "Documentos"), s.documents.length, "file", "blue") +
        metric(t("Indexed passages", "Fragmentos indexados"), s.chunks.length, "layers", "teal") +
        metric(
          t("Questions asked", "Consultas realizadas"),
          s.history.length,
          "message",
          "accent",
        ) +
        "</div>";
      if (s.tab === "admin") {
        const ingestBody =
          f(
            t("Upload document", "Subir documento"),
            '<input type="file" name="document" accept=".pdf,.docx,.txt,.md">',
          ) +
          b(t("Ingest file", "Indexar archivo"), "upload") +
          f(t("Or paste a document", "O pega un documento"), a("documentText", fixture, 8)) +
          f(t("Source name", "Nombre de fuente"), i("source", "manual-demo.md")) +
          b(t("Index pasted content", "Indexar texto"), "ingest");
        const collection = s.documents.length
          ? u.table(
              [t("Document", "Documento"), t("Passages", "Fragmentos")],
              s.documents.map((d) => [d.name, d.count]),
            )
          : '<div class="wb-empty">' +
            icon("book") +
            "<h3>" +
            t("The collection is empty", "La colección está vacía") +
            "</h3><p>" +
            t(
              "Add a document to make it available for questions.",
              "Añade un documento para poder consultarlo.",
            ) +
            "</p></div>";
        return (
          stats +
          '<div class="wb-grid">' +
          panel(
            t("Add knowledge", "Añade conocimiento"),
            t(
              "Upload a file or index a text document.",
              "Sube un archivo o indexa un documento de texto.",
            ),
            ingestBody,
            "upload",
            "blue",
          ) +
          panel(
            t("Knowledge collection", "Colección de conocimiento"),
            t("The sources available to this session.", "Las fuentes disponibles en esta sesión."),
            collection +
              n(
                s.chunks.length +
                  " " +
                  t("passages ready for retrieval", "fragmentos listos para recuperar"),
              ) +
              b(t("Clear collection", "Vaciar colección"), "clear", "poc-secondary") +
              b(t("Restore sample", "Restaurar muestra"), "restore", "poc-secondary"),
            "book",
            "teal",
          ) +
          "</div>" +
          n(
            t(
              "PDF, DOCX, TXT and Markdown are read locally. Retrieval uses lexical similarity instead of paid embeddings.",
              "PDF, DOCX, TXT y Markdown se leen localmente. La recuperación usa similitud léxica en lugar de embeddings de pago.",
            ),
          )
        );
      }
      if (s.tab === "index")
        return (
          stats +
          panel(
            t("Inside the retrieval index", "Dentro del índice de recuperación"),
            t(
              "Inspect exactly what is available to support an answer.",
              "Inspecciona qué contenido está disponible para fundamentar una respuesta.",
            ),
            s.chunks.length
              ? '<div class="wb-grid">' +
                  s.chunks
                    .map(
                      (c, index) =>
                        '<article class="wb-card wb-tone-teal"><div class="wb-split-title"><span class="wb-inline-status">' +
                        icon("file") +
                        e(c.source) +
                        '</span><span class="poc-tag">' +
                        t("Passage ", "Fragmento ") +
                        (index + 1) +
                        '</span></div><p class="wb-pre">' +
                        e(c.text) +
                        "</p></article>",
                    )
                    .join("") +
                  "</div>"
              : '<div class="wb-empty">' +
                  icon("layers") +
                  "<h3>" +
                  t("No indexed passages yet", "Todavía no hay fragmentos indexados") +
                  "</h3><p>" +
                  t(
                    "Upload a source in Documents & ingestion or restore the sample collection.",
                    "Sube una fuente en Documentos e ingesta o restaura la colección de muestra.",
                  ) +
                  "</p>" +
                  b(t("Restore sample", "Restaurar muestra"), "restore", "poc-secondary") +
                  "</div>",
            "layers",
            "teal",
          )
        );
      if (s.tab === "history")
        return (
          stats +
          panel(
            t("Question history", "Historial de consultas"),
            t(
              "Review each question together with its answer and source references.",
              "Revisa cada pregunta junto con su respuesta y sus fuentes.",
            ),
            b(t("Export history", "Exportar historial"), "export", "poc-secondary"),
            "clock",
            "blue",
          ) +
          (s.history.length
            ? s.history
                .map(
                  (x, index) =>
                    '<article class="wb-card wb-tone-' +
                    (x.sources.length ? "teal" : "amber") +
                    '"><div class="wb-split-title"><span class="wb-kicker">' +
                    t("Question ", "Consulta ") +
                    (index + 1) +
                    '</span><span class="wb-inline-status">' +
                    icon(x.sources.length ? "check" : "search") +
                    t(
                      x.sources.length ? "Sources found" : "No source found",
                      x.sources.length ? "Fuentes encontradas" : "Sin fuentes",
                    ) +
                    "</span></div><h4>" +
                    e(x.question) +
                    "</h4><p>" +
                    e(x.answer) +
                    "</p><small>" +
                    e(x.sources.join(" · ")) +
                    "</small></article>",
                )
                .join("")
            : '<div class="wb-empty">' +
              icon("message") +
              "<h3>" +
              t("Your questions will appear here", "Tus preguntas aparecerán aquí") +
              "</h3><p>" +
              t(
                "Ask a question to create a traceable history.",
                "Haz una consulta para crear un historial con trazabilidad.",
              ) +
              "</p></div>")
        );
      const queryBody =
        f(t("Question", "Pregunta"), a("question", s.query, 4)) +
        b(t("Ask", "Consultar"), "ask") +
        '<div class="wb-chips">' +
        [
          ["¿Cuál es el horario de secretaría?", "hours"],
          ["¿Cómo comunico una incidencia?", "incident"],
          ["¿Cuál es el precio del comedor?", "missing"],
        ]
          .map(([label, id]) => b(label, "example:" + id, "poc-secondary"))
          .join("") +
        "</div>";
      let result;
      if (!s.reply)
        result =
          '<div class="wb-empty">' +
          icon("search") +
          "<h3>" +
          t("Find the answer in your sources", "Encuentra la respuesta en tus fuentes") +
          "</h3><p>" +
          t(
            "Ask a question to see the answer and the passages that support it.",
            "Haz una consulta para ver la respuesta y los fragmentos que la sustentan.",
          ) +
          "</p></div>";
      else
        result =
          '<div class="wb-result-banner wb-tone-' +
          (s.reply.sources.length ? "teal" : "amber") +
          '">' +
          icon(s.reply.sources.length ? "check" : "search") +
          "<div><strong>" +
          t(
            s.reply.sources.length ? "Answer with evidence" : "No matching evidence",
            s.reply.sources.length ? "Respuesta con evidencias" : "Sin evidencias suficientes",
          ) +
          "</strong><p>" +
          s.reply.sources.length +
          " " +
          t("source passages retrieved", "fragmentos fuente recuperados") +
          '</p></div></div><article class="wb-card"><p class="wb-pre">' +
          e(s.reply.answer) +
          "</p></article>" +
          s.reply.sources
            .map(
              (c) =>
                '<details class="poc-source"><summary>' +
                icon("file") +
                e(c.source) +
                " · " +
                Math.round(c.score * 100) +
                "% " +
                t("lexical match", "coincidencia léxica") +
                "</summary><blockquote>" +
                e(c.text) +
                "</blockquote></details>",
            )
            .join("");
      return (
        stats +
        '<div class="wb-grid">' +
        panel(
          t("Ask your documents", "Pregunta a tus documentos"),
          t(
            "Choose a sample question or write your own.",
            "Elige un ejemplo o escribe tu pregunta.",
          ),
          queryBody,
          "message",
          "blue",
        ) +
        panel(
          t("Answer & evidence", "Respuesta y evidencias"),
          t(
            "Every retrieved passage remains visible for review.",
            "Cada fragmento recuperado queda visible para revisar.",
          ),
          result,
          "book",
          "teal",
        ) +
        "</div>"
      );
    },
    async action(s, action, v, u, form) {
      const add = (text: string, source: string) => {
        if (!text.trim()) throw Error(t("Document is empty.", "El documento está vacío."));
        const chunks = chunk(text, source);
        s.chunks.push(...chunks);
        s.documents.push({ name: source, count: chunks.length });
        s.message =
          chunks.length + " " + t("new passages indexed.", "fragmentos nuevos indexados.");
      };
      if (action === "upload") {
        const file = form?.querySelector<HTMLInputElement>("[name=document]")?.files?.[0];
        const text = await u.readFile(file);
        add(text, file!.name);
        return;
      }
      if (action === "ingest") {
        add(v.documentText, v.source.trim() || "document.txt");
        return;
      }
      if (action === "clear") {
        s.chunks = [];
        s.documents = [];
        s.reply = null;
        s.message = t("Collection cleared.", "Colección vaciada.");
        return;
      }
      if (action === "restore") {
        Object.assign(s, initial(), { tab: "admin" });
        return;
      }
      if (action === "export") {
        u.download("document-history.json", JSON.stringify(s.history, null, 2), "application/json");
        return;
      }
      if (action.startsWith("example:")) {
        const examples: Record<string, string> = {
          hours: "¿Cuál es el horario de secretaría?",
          incident: "¿Cómo comunico una incidencia?",
          missing: "¿Cuál es el precio del comedor?",
        };
        s.query = examples[action.slice(8)] ?? s.query;
        return;
      }
      if (action === "ask") {
        if (!v.question.trim()) throw Error(t("Write a question.", "Escribe una pregunta."));
        s.query = v.question;
        const ranked = s.chunks
          .map((c) => ({ ...c, score: u.score(v.question, c.text) }))
          .filter((c) => c.score >= 0.3)
          .sort((a, b) => b.score - a.score)
          .slice(0, 3);
        const answer = ranked.length
          ? ranked.map((c) => c.text.replace(/^#+[^\n]*\n/, "")).join("\n\n")
          : t(
              "The indexed documents do not contain enough information. Please contact the institution's office.",
              "Los documentos indexados no contienen información suficiente. Contacta con secretaría.",
            );
        s.reply = { answer: "", sources: ranked };
        s.message = t("Presenting the retrieved answer…", "Presentando la respuesta recuperada…");
        const pieces = answer.match(/.{1,45}(?:\s|$)|.{1,45}/gs) || [answer];
        for (const piece of pieces) {
          s.reply.answer += piece;
          if (!u.repaint(s)) break;
          await new Promise((resolve) => setTimeout(resolve, 25));
        }
        s.reply.answer = answer;
        s.history.push({ question: s.query, answer, sources: ranked.map((c) => c.source) });
        s.message = t(
          "Retrieval completed using only indexed passages.",
          "Recuperación completada usando sólo los fragmentos indexados.",
        );
      }
    },
  };
};

export default demo;
