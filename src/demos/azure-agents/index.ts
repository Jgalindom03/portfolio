import type { DemoFactory, DemoState } from "../core/types";
import { ui } from "../core/ui";

const { t, e } = ui;

const contextRoute = (context: string) =>
  context === "Unknown" ? "Clarify" : context === "Employee" ? "Internal" : "External";

interface AgentResult {
  title: string;
  answer: string;
  source: string;
  trace: [step: string, result: string][];
}

interface State extends DemoState {
  query: string;
  context: string;
  clarified: boolean;
  result: AgentResult | null;
  history: AgentResult[];
  tests?: string[][];
}

const demo: DemoFactory<State> = () => ({
  basis: "cv",
  title: () => t("Five-agent ambiguity lab", "Laboratorio de ambigüedad de cinco agentes"),
  init: () => ({
    tab: "request",
    query: "Necesito acceso al informe",
    context: "Employee",
    clarified: false,
    result: null,
    history: [],
    message: "",
  }),
  tabs: () => [
    ["request", t("Request & clarification", "Consulta y aclaración")],
    ["trace", t("Five-agent trace", "Traza de cinco agentes")],
    ["evaluation", t("Evaluation scenarios", "Escenarios de evaluación")],
  ],
  render(s, u) {
    const { field: f, input: i, select: sel, button: b, notice: n } = u;
    const metrics =
      '<div class="wb-metrics">' +
      u.metric(t("Specialist roles", "Roles especializados"), 5, "users", "accent") +
      u.metric(
        t("Requests explored", "Consultas exploradas"),
        s.history.length,
        "message",
        "blue",
      ) +
      u.metric(
        t("Evaluation fixtures", "Casos de evaluación"),
        s.tests?.length || 0,
        "check",
        "teal",
      ) +
      "</div>";
    if (s.tab === "evaluation")
      return (
        metrics +
        u.panel(
          t(
            "Similar questions, checked systematically",
            "Consultas similares, revisadas con criterio",
          ),
          t(
            "Compare expected and actual routing",
            "Compara el enrutamiento esperado y el obtenido",
          ),
          n(
            t(
              "These test cases and five agent roles are illustrative: the CV does not disclose the original domains or prompts.",
              "Estos casos y los cinco roles son ilustrativos: el CV no especifica los dominios ni los prompts originales.",
            ),
          ) +
            b(t("Run regression examples", "Ejecutar ejemplos de regresión"), "evaluate") +
            (s.tests
              ? u.table(["Query", "Context", "Expected", "Actual", "Check"], s.tests)
              : '<div class="wb-empty">' +
                u.icon("check") +
                "<strong>" +
                t("Ready to evaluate", "Preparado para evaluar") +
                "</strong></div>"),
          "check",
          "teal",
        )
      );
    if (s.tab === "trace")
      return (
        metrics +
        u.panel(
          t("Inside the agent team", "Dentro del equipo de agentes"),
          t("From intent to evidence and review", "De la intención a la evidencia y la revisión"),
          (s.result
            ? '<div class="wb-stepper">' +
              s.result.trace
                .map(
                  ([name, result]) =>
                    '<div class="wb-step is-done"><span>' +
                    u.icon("route") +
                    "</span><div><strong>" +
                    e(name) +
                    "</strong><small>" +
                    e(result) +
                    "</small></div></div>",
                )
                .join("") +
              "</div>"
            : '<div class="wb-empty">' +
              u.icon("route") +
              "<strong>" +
              t("The trace starts with a request", "La traza comienza con una consulta") +
              "</strong><p>" +
              t(
                "Run a request to follow all five roles.",
                "Ejecuta una consulta para seguir los cinco roles.",
              ) +
              "</p></div>") + b(t("Export trace", "Exportar traza"), "export", "poc-secondary"),
          "route",
          "blue",
        )
      );
    const request =
      f(t("User request", "Consulta de usuario"), i("query", s.query)) +
      f(
        t("User context", "Contexto de usuario"),
        sel("context", ["Unknown", "Employee", "External partner"], s.context),
      ) +
      b(t("Resolve with agent team", "Resolver con el equipo"), "run");
    const result = s.result
      ? '<div class="wb-result-banner"><h4>' +
        e(s.result.title) +
        "</h4><p>" +
        e(s.result.answer) +
        "</p></div>" +
        n(s.result.source)
      : '<div class="wb-empty">' +
        u.icon("search") +
        "<strong>" +
        t("Context changes the answer", "El contexto cambia la respuesta") +
        "</strong><p>" +
        t(
          "Try the same question with different user contexts.",
          "Prueba la misma consulta con distintos contextos de usuario.",
        ) +
        "</p></div>";
    return (
      metrics +
      '<div class="wb-grid">' +
      u.panel(
        t("Incoming request", "Consulta recibida"),
        t(
          "A similar wording may need a different route",
          "Una formulación similar puede necesitar otra ruta",
        ),
        request,
        "message",
        "accent",
      ) +
      u.panel(
        t("Contextual answer", "Respuesta contextual"),
        t(
          "A response grounded in the selected context",
          "Una respuesta basada en el contexto seleccionado",
        ),
        result,
        "file",
        "teal",
      ) +
      "</div>"
    );
  },

  action(s, a, v, u) {
    if (a === "run") {
      s.query = v.query.trim();
      s.context = v.context;
      if (!s.query) throw Error(t("Write a request.", "Escribe una consulta."));
      const unknown = contextRoute(s.context) === "Clarify";
      s.result = {
        title: unknown
          ? t("Clarification required", "Se necesita aclaración")
          : s.context === "Employee"
            ? t("Internal access route", "Ruta de acceso interno")
            : t("External access route", "Ruta de acceso externo"),
        answer: unknown
          ? t(
              "Are you an employee or an external partner? Choose a context and submit again.",
              "¿Eres empleado o colaborador externo? Selecciona el contexto y vuelve a consultar.",
            )
          : s.context === "Employee"
            ? t(
                "Request the internal resource through the sample identity workflow with manager approval.",
                "Solicita el recurso interno mediante el flujo de identidad de muestra y la aprobación del responsable.",
              )
            : t(
                "Use the sample external access process with a sponsoring contact and expiry date.",
                "Usa el proceso de acceso externo de muestra con una persona patrocinadora y fecha de caducidad.",
              ),
        source: unknown ? "No source selected" : "Demo policy · " + s.context,
        trace: [
          ["1 · Intake", s.query],
          ["2 · Disambiguation", unknown ? "Needs context" : s.context],
          ["3 · Retrieval", unknown ? "Paused" : "Context-specific sample policy"],
          ["4 · Response", unknown ? "Clarifying question" : "Grounded draft"],
          ["5 · Evaluation", unknown ? "Incomplete context" : "Context and citation checked"],
        ],
      };
      s.history.push(s.result);
      return;
    }
    if (a === "evaluate") {
      s.tests = [
        ["Unknown", "Clarify"],
        ["Employee", "Internal"],
        ["External partner", "External"],
      ].map(([context, expected]) => {
        const actual = contextRoute(context);
        return [
          "Necesito acceso al informe",
          context,
          expected,
          actual,
          actual === expected ? "PASS" : "FAIL",
        ];
      });
      s.message = t(
        "3 deterministic fixtures passed; not a model accuracy measurement.",
        "3 casos deterministas superados; no es una medición de precisión de un modelo.",
      );
    }
    if (a === "export")
      u.download("five-agent-trace.json", JSON.stringify(s.history, null, 2), "application/json");
  },
});

export default demo;
