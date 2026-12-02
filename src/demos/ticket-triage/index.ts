import type { DemoFactory, DemoState } from "../core/types";
import { ui } from "../core/ui";
import { withBase } from "../../lib/url";

const ticketsUrl = withBase("demos/tickets/");

type State = DemoState;

const demo: DemoFactory<State> = () => ({
  basis: "source",
  title: () => ui.t("Support agents workspace", "Centro de agentes de soporte"),
  init: () => ({ tab: "workspace", message: "" }),
  reset: () => {
    try {
      localStorage.removeItem("portfolio-ticket-demo-v2");
    } catch {
      // Storage can be blocked (private mode); there is nothing to clear then.
    }
  },
  tabs: () => [
    ["workspace", ui.t("Inbox & agents", "Bandeja y agentes")],
    ["scope", ui.t("Original behavior & demo scope", "Comportamiento original y alcance")],
  ],
  render(s, u) {
    return s.tab === "workspace"
      ? '<iframe class="wb-ticket-frame" title="' +
          u.t("Interactive support ticket application", "Aplicación interactiva de tickets") +
          '" src="' +
          u.e(ticketsUrl) +
          '"></iframe>'
      : "<h3>" +
          u.t("What the demonstration reproduces", "Qué reproduce la demostración") +
          "</h3>" +
          u.notice(
            u.t(
              "The original Manager selects a stored DB solution or falls back to RAG, updates the ticket and supports validation. API lookup exists as a separate assistant.",
              "El Manager original selecciona una solución DB o recurre a RAG, actualiza el ticket y permite validarlo. La consulta API existe como asistente separado.",
            ),
          ) +
          u.notice(
            u.t(
              "This existing commercial PoC also coordinates DB → RAG → API and requires approval before reuse. Those are presentation extensions; they are not claimed as integrated in the original code.",
              "Esta PoC comercial existente también coordina DB → RAG → API y exige aprobación antes de reutilizar respuestas. Son extensiones de presentación; no se atribuyen como integración ya existente en el código original.",
            ),
          );
  },
  action() {},
});

export default demo;
