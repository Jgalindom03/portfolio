import type { DemoFactory, DemoState } from "../core/types";
import { ui } from "../core/ui";
import { chat, type ChatMessage } from "../shared/chat";

const { t } = ui;

interface Answer {
  question: string;
  answer: string;
}

interface State extends DemoState {
  messages: ChatMessage[];
  memory: Answer[];
  trace: { query: string; route: string; score: string }[];
  draft: string;
  lastQuery: string;
  handoff: boolean;
}

const examples: Record<string, string> = {
  "example:password": "No puedo acceder a mi cuenta, necesito recuperar contraseña",
  "example:geo": "¿Cómo puedo crear una geocerca?",
  "example:outside": "Quiero una receta de cocina",
};

const demo: DemoFactory<State> = () => {
  const memory = [
    {
      question: "No puedo acceder a mi cuenta contraseña",
      answer: "Utiliza la opción de recuperar contraseña y el correo asociado a la cuenta.",
    },
  ];
  const docs = [
    {
      question: "crear geocerca avisos entrada salida",
      answer:
        "En Geocercas, crea un perímetro, asocia el vehículo y activa los avisos de entrada o salida.",
    },
    {
      question: "alertas velocidad vehículo notificaciones",
      answer: "Comprueba que la alerta de velocidad y el canal de notificación están habilitados.",
    },
  ];
  return {
    basis: "source",
    title: () => t("Messaging service desk", "Bandeja de soporte por mensajería"),
    init: () => ({
      tab: "inbox",
      messages: [],
      memory: memory.map((x) => ({ ...x })),
      trace: [],
      draft: "",
      lastQuery: "",
      handoff: false,
      message: "",
    }),
    tabs: () => [
      ["inbox", t("Conversation", "Conversación")],
      ["knowledge", t("DB & RAG knowledge", "Conocimiento DB y RAG")],
      ["trace", t("Routing & handoff", "Enrutamiento y derivación")],
    ],
    render(s, u) {
      const { field: f, area: a, button: b, notice: n } = u;
      const metrics =
        '<div class="wb-metrics">' +
        u.metric(
          t("Incoming messages", "Mensajes recibidos"),
          s.messages.filter((x) => x.role === "user").length,
          "message",
          "teal",
        ) +
        u.metric(
          t("Memory entries", "Respuestas en memoria"),
          s.memory.length,
          "database",
          "blue",
        ) +
        u.metric(
          t("Support mode", "Modo de atención"),
          s.handoff ? t("Human review", "Revisión humana") : t("Automated", "Automático"),
          "users",
          s.handoff ? "amber" : "teal",
        ) +
        "</div>";
      if (s.tab === "knowledge")
        return (
          metrics +
          '<div class="wb-grid">' +
          u.panel(
            t("Resolved cases", "Casos resueltos"),
            t(
              "DB: reusable answers from this session",
              "DB: respuestas reutilizables de esta sesión",
            ),
            u.table(
              [t("Question", "Consulta"), t("Response", "Respuesta")],
              s.memory.map((x) => [x.question, x.answer]),
            ),
            "database",
            "blue",
          ) +
          u.panel(
            t("Document knowledge", "Conocimiento documental"),
            t(
              "RAG: passages available to the assistant",
              "RAG: fragmentos disponibles para el asistente",
            ),
            u.table(
              [t("Topic", "Tema"), t("Passage", "Fragmento")],
              docs.map((x) => [x.question, x.answer]),
            ),
            "book",
            "accent",
          ) +
          "</div>"
        );
      if (s.tab === "trace")
        return (
          metrics +
          u.panel(
            t("Why this route was chosen", "Por qué se eligió esta ruta"),
            t(
              "Inspect each message and its retrieval path",
              "Inspecciona cada mensaje y su recorrido de recuperación",
            ),
            n(
              t(
                "Source behavior: DB similarity ≥ 0.30 → stored solution; otherwise RAG. User-visible answers have internal tags removed. Lexical similarity substitutes embeddings here.",
                "Comportamiento del código: similitud DB ≥ 0,30 → solución almacenada; si no, RAG. Se eliminan las etiquetas internas. Aquí la similitud léxica sustituye a los embeddings.",
              ),
            ) +
              u.table(
                [t("Message", "Mensaje"), t("Route", "Ruta"), t("Match", "Coincidencia")],
                s.trace.map((x) => [x.query, x.route, x.score]),
              ) +
              b(t("Export conversation", "Exportar conversación"), "export", "poc-secondary"),
            "route",
            "blue",
          )
        );
      const thread =
        (s.messages.length
          ? chat(s.messages)
          : '<div class="wb-empty">' +
            u.icon("message") +
            "<strong>" +
            t("Start a support conversation", "Inicia una conversación de soporte") +
            "</strong><p>" +
            t(
              "Ask a question or choose a prepared example below.",
              "Escribe una consulta o elige uno de los ejemplos preparados.",
            ) +
            "</p></div>") +
        f(t("Message", "Mensaje"), a("message", "", 3)) +
        b(t("Send message", "Enviar mensaje"), "send") +
        '<div class="wb-chips">' +
        b(t("Password recovery", "Recuperar contraseña"), "example:password", "poc-secondary") +
        b(t("Create geofence", "Crear geocerca"), "example:geo", "poc-secondary") +
        b(t("Out of scope", "Fuera de dominio"), "example:outside", "poc-secondary") +
        "</div>";
      const review =
        '<span class="wb-inline-status wb-tone-' +
        (s.handoff ? "amber" : "teal") +
        '">' +
        u.icon(s.handoff ? "users" : "check") +
        " " +
        (s.handoff
          ? t("Assigned to a person", "Asignado a una persona")
          : t("Automation active", "Automatización activa")) +
        "</span>" +
        f(
          t("Team reply / reviewed solution", "Respuesta del equipo / solución revisada"),
          a("review", s.draft, 5),
        ) +
        b(
          t(
            "Send reviewed reply & store in memory",
            "Enviar respuesta revisada y guardar en memoria",
          ),
          "approve",
        ) +
        b(t("Hand off to the team", "Derivar al equipo"), "handoff", "poc-secondary") +
        b(t("Resume automation", "Reanudar automatización"), "resume", "poc-secondary");
      return (
        metrics +
        '<div class="wb-grid">' +
        u.panel(
          t("Customer conversation", "Conversación de soporte"),
          t(
            "The full context stays with the conversation",
            "El contexto completo acompaña a la conversación",
          ),
          thread,
          "message",
          "teal",
        ) +
        u.panel(
          t("Human review desk", "Mesa de revisión humana"),
          t(
            "Edit, approve or take over the conversation",
            "Edita, aprueba o asume la conversación",
          ),
          review,
          "users",
          "amber",
        ) +
        "</div>"
      );
    },

    action(s, a, v, u) {
      if (a === "handoff") {
        s.handoff = true;
        s.message = t("Conversation assigned to the team.", "Conversación asignada al equipo.");
        return;
      }
      if (a === "resume") {
        s.handoff = false;
        return;
      }
      if (a === "export") {
        u.download("messaging-session.json", JSON.stringify(s, null, 2), "application/json");
        return;
      }
      if (a === "approve") {
        if (!v.review.trim() || !s.lastQuery)
          throw Error(
            t(
              "Select a conversation and write a reply.",
              "Inicia una conversación y escribe una respuesta.",
            ),
          );
        s.memory.push({ question: s.lastQuery, answer: v.review });
        s.messages.push({ role: "assistant", text: v.review });
        s.draft = v.review;
        s.message = t(
          "Reviewed solution stored in local memory.",
          "Solución revisada guardada en memoria local.",
        );
        return;
      }
      if (a === "send" || a.startsWith("example:")) {
        const q = a === "send" ? v.message : examples[a];
        if (!q?.trim()) throw Error(t("Write a message first.", "Escribe primero un mensaje."));
        s.lastQuery = q;
        s.messages.push({ role: "user", text: q });
        if (s.handoff) {
          s.message = t("Message queued for the team.", "Mensaje en cola para el equipo.");
          return;
        }
        const ranked = s.memory
          .map((x) => ({ ...x, score: u.score(q, x.question) }))
          .sort((a, b) => b.score - a.score);
        const doc = docs
          .map((x) => ({ ...x, score: u.score(q, x.question) }))
          .sort((a, b) => b.score - a.score)[0];
        const best = ranked[0]?.score ?? 0;
        const hit = best >= 0.3 ? ranked[0] : (doc?.score ?? 0) >= 0.2 ? doc : null,
          route = best >= 0.3 ? "DB" : hit ? "RAG" : "Domain guard";
        const response = hit
          ? hit.answer
          : t(
              "I can help with technical support questions about the sample platform. Please contact the team for other topics.",
              "Puedo ayudarte con soporte técnico de la plataforma de muestra. Para otros temas, contacta con el equipo.",
            );
        s.messages.push({ role: "assistant", text: response.replace(/\{[^}]*\}/g, "").trim() });
        s.draft = response;
        s.trace.push({ query: q, route, score: Math.round((hit?.score || 0) * 100) + "% lexical" });
        return;
      }
    },
  };
};

export default demo;
