import type { DemoFactory, DemoState } from "../core/types";
import { ui } from "../core/ui";

const { t, e } = ui;

interface Gate {
  name: string;
  team: string;
  done: boolean;
}

interface State extends DemoState {
  gates: Gate[];
  events: string[];
  deployed: boolean;
  diagnosis?: string;
}

const diagnoses: Record<string, string> = {
  "401 authentication":
    "Identity: validate audience, tenant and service identity; coordinate authentication check.",
  "403 permissions": "Identity + Security: review roles, resource access and owner approval.",
  "Timeout / firewall":
    "Network: check routing and firewall dependencies with the infrastructure team.",
  "Response latency": "Engineering: isolate retrieval/model/backend timings before changes.",
  "Ungrounded answer":
    "AI Engineering: review retrieval context, prompt and guardrails; rerun functional evaluation.",
};

const demo: DemoFactory<State> = () => ({
  basis: "cv",
  title: () => t("End-to-end delivery cockpit", "Panel de entrega end to end"),
  init: () => ({
    tab: "dependencies",
    gates: [
      { name: "Cloud account", team: "Cloud", done: false },
      { name: "Network / firewall", team: "Security", done: false },
      { name: "Entra ID / permissions", team: "Identity", done: false },
      { name: "Backend integration", team: "Engineering", done: false },
      { name: "Prompts / guardrails", team: "AI Engineering", done: false },
      { name: "Functional evaluation", team: "Business + QA", done: false },
    ],
    events: [],
    deployed: false,
    message: "",
  }),
  tabs: () => [
    ["dependencies", t("Dependencies & owners", "Dependencias y responsables")],
    ["incidents", t("Incident diagnosis", "Diagnóstico de incidencias")],
    ["readiness", t("Release readiness", "Preparación del despliegue")],
    ["report", t("Stakeholder update", "Seguimiento ejecutivo")],
  ],
  render(s, u) {
    const { field: f, select: sel, button: b, notice: n } = u;
    const ready = s.gates.filter((g) => g.done).length,
      blocked = s.gates.length - ready;
    const metrics =
      '<div class="wb-metrics">' +
      u.metric(
        t("Dependencies resolved", "Dependencias resueltas"),
        ready + "/" + s.gates.length,
        "check",
        "teal",
      ) +
      u.metric(
        t("Open blockers", "Bloqueos abiertos"),
        blocked,
        "shield",
        blocked ? "amber" : "teal",
      ) +
      u.metric(
        t("Release status", "Estado de entrega"),
        s.deployed
          ? t("Recorded", "Registrada")
          : blocked
            ? t("Blocked", "Bloqueada")
            : t("Ready", "Preparada"),
        "cloud",
        s.deployed ? "teal" : "blue",
      ) +
      "</div>";
    if (s.tab === "dependencies")
      return (
        metrics +
        n(
          t(
            "Reconstruction of responsibilities described in the CV. Teams, requests and status are fictional.",
            "Reconstrucción de las responsabilidades del CV. Equipos, solicitudes y estados ficticios.",
          ),
        ) +
        '<div class="wb-product-grid">' +
        s.gates
          .map((g, index) =>
            u.panel(
              g.name,
              g.team,
              '<span class="wb-inline-status wb-tone-' +
                (g.done ? "teal" : "amber") +
                '">' +
                u.icon(g.done ? "check" : "shield") +
                " " +
                (g.done ? t("Resolved", "Resuelta") : t("Pending", "Pendiente")) +
                "</span>" +
                b(
                  g.done ? t("Reopen", "Reabrir") : t("Resolve", "Resolver"),
                  "gate:" + index,
                  "poc-secondary",
                ),
              ["cloud", "shield", "key", "code", "message", "check"][index],
              g.done ? "teal" : "amber",
            ),
          )
          .join("") +
        "</div>"
      );
    if (s.tab === "incidents")
      return (
        metrics +
        '<div class="wb-grid">' +
        u.panel(
          t("Delivery blocker", "Bloqueo de entrega"),
          t(
            "Identify the symptom before assigning the next action",
            "Identifica el síntoma antes de asignar la siguiente acción",
          ),
          f(
            t("Symptom", "Síntoma"),
            sel(
              "symptom",
              [
                "401 authentication",
                "403 permissions",
                "Timeout / firewall",
                "Response latency",
                "Ungrounded answer",
              ],
              "401 authentication",
            ),
          ) + b(t("Create action plan", "Preparar plan de acción"), "diagnose"),
          "shield",
          "amber",
        ) +
        u.panel(
          t("Action plan", "Plan de acción"),
          t(
            "A clear owner and a focused investigation",
            "Un responsable claro y una investigación concreta",
          ),
          s.diagnosis
            ? n(s.diagnosis)
            : '<div class="wb-empty">' +
                u.icon("search") +
                "<strong>" +
                t("Choose a blocker to investigate", "Elige un bloqueo que investigar") +
                "</strong></div>",
          "route",
          "blue",
        ) +
        "</div>"
      );
    if (s.tab === "readiness")
      return (
        metrics +
        u.panel(
          t("Release readiness review", "Revisión de preparación del despliegue"),
          t(
            "Every dependency must be resolved before release",
            "Cada dependencia debe estar resuelta antes de desplegar",
          ),
          '<progress value="' +
            ready +
            '" max="6"></progress>' +
            u.table(
              ["Check", "State"],
              s.gates.map((g) => [g.name, g.done ? "Ready" : "Blocked"]),
            ) +
            b(t("Attempt release", "Intentar despliegue"), "release") +
            (s.deployed
              ? n(t("Demo release recorded.", "Despliegue de muestra registrado."), "success")
              : ""),
          "cloud",
          "teal",
        )
      );
    return (
      metrics +
      u.panel(
        t("Stakeholder progress report", "Informe de avance para responsables"),
        t(
          "Current readiness, ownership and recorded decisions",
          "Preparación actual, responsables y decisiones registradas",
        ),
        u.table(
          ["Metric", "Value"],
          [
            ["Resolved dependencies", ready + "/6"],
            [
              "Pending owners",
              s.gates
                .filter((g) => !g.done)
                .map((g) => g.team)
                .join(", "),
            ],
            ["Release", s.deployed ? "Ready" : "Pending"],
          ],
        ) +
          s.events
            .map(
              (x) =>
                '<div class="wb-step is-done"><span>' +
                u.icon("activity") +
                "</span><div><p>" +
                e(x) +
                "</p></div></div>",
            )
            .join("") +
          b(t("Export status report", "Exportar informe de seguimiento"), "export"),
        "activity",
        "blue",
      )
    );
  },

  action(s, a, v, u) {
    if (a.startsWith("gate:")) {
      const g = s.gates[Number(a.slice(5))];
      g.done = !g.done;
      s.deployed = false;
      s.events.push(g.name + " → " + (g.done ? "Resolved" : "Reopened"));
      return;
    }
    if (a === "release") {
      const pending = s.gates.filter((x) => !x.done);
      if (pending.length)
        throw Error(
          t("Release blocked: ", "Despliegue bloqueado: ") + pending.map((x) => x.name).join(", "),
        );
      s.deployed = true;
      s.events.push("Demo release completed");
      return;
    }
    if (a === "diagnose") {
      s.diagnosis = diagnoses[v.symptom];
      s.events.push(v.symptom + " → " + s.diagnosis);
    }
    if (a === "export")
      u.download("delivery-status.json", JSON.stringify(s, null, 2), "application/json");
  },
});

export default demo;
