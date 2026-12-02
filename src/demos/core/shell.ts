import { setLocale, t } from "./locale";
import shellStyles from "./styles/shell.css?inline";
import { loadDemo } from "./registry";
import type { DemoModule, DemoState, DemoValues } from "./types";
import { setRepaintHandler, ui } from "./ui";

interface Session {
  id: string;
  title: string;
  module: DemoModule;
  state: DemoState;
}

const { e, icon, button } = ui;

const projectIcons: Record<string, string> = {
  "azure-agents": "layers",
  "voice-agents": "phone",
  whatsapp: "message",
  "sales-agents": "car",
  "ticket-triage": "briefcase",
  interviewer: "user",
  "cloud-interview": "cloud",
  "knowledge-rag": "book",
  "marine-cnn": "activity",
  "bank-delivery": "shield",
};

const tabIcons: Record<string, string> = {
  setup: "user",
  interview: "message",
  history: "clock",
  cv: "file",
  roadmap: "route",
  jobs: "briefcase",
  help: "book",
  ask: "search",
  admin: "upload",
  index: "layers",
  conversation: "message",
  calendar: "calendar",
  trace: "activity",
  inbox: "message",
  knowledge: "database",
  request: "search",
  evaluation: "check",
  dependencies: "layers",
  incidents: "activity",
  readiness: "shield",
  report: "chart",
  catalog: "car",
  configure: "layers",
  dealer: "pin",
  offer: "wallet",
  appointments: "calendar",
  trade: "car",
  lead: "user",
  workspace: "briefcase",
  scope: "book",
  experiment: "activity",
  saliency: "chart",
  pipeline: "route",
};

const sessions = new Map<string, Session>();
let current: Session | undefined;
let opener: HTMLElement | undefined;
let busy = false;
let epoch = 0;
let dialog: HTMLDialogElement | undefined;

function formValues(form: HTMLFormElement): DemoValues {
  const values: DemoValues = {};
  new FormData(form).forEach((value, key) => {
    if (typeof value === "string") values[key] = value;
  });
  return values;
}

function render(): void {
  if (!current || !dialog) return;
  const { module: m, state: s } = current;
  const tabs = m.tabs(s);
  const active = tabs.find(([id]) => id === s.tab) ?? tabs[0];
  const appIcon = projectIcons[current.id] || "layers";
  const source =
    m.basis === "cv"
      ? t(
          "Reconstruction from the CV or user description. No original implementation supplied.",
          "Reconstrucción del CV o descripción aportada. Sin implementación original disponible.",
        )
      : t("Workflow based on inspected source code.", "Flujo basado en el código revisado.");
  const origin =
    m.basis === "cv"
      ? t("CV reconstruction", "Reconstrucción del CV")
      : t("Based on supplied code", "Basado en el código aportado");
  dialog.dataset.pocId = current.id;
  dialog.innerHTML =
    '<div class="poc-shell"><header class="poc-header"><div class="wb-app-identity"><span class="wb-app-symbol">' +
    icon(appIcon) +
    '</span><div><p class="poc-eyebrow">' +
    t(
      "Interactive application · local service replay",
      "Aplicación interactiva · servicios simulados",
    ) +
    '</p><h2 id="poc-title">' +
    e(m.title()) +
    "</h2><p>" +
    e(current.title || m.title()) +
    '</p></div></div><div class="wb-header-actions"><span class="wb-live-badge"><i></i>' +
    t("Demo mode", "Modo demo") +
    '</span><button class="poc-close" type="button" data-action="close" aria-label="' +
    t("Close", "Cerrar") +
    '">×</button></div></header><div class="wb-layout"><nav class="wb-nav" aria-label="' +
    t("Demo screens", "Pantallas de la demo") +
    '"><div class="wb-nav-heading">' +
    t("Workspace", "Espacio de trabajo") +
    "<span>" +
    tabs.length +
    "</span></div>" +
    tabs
      .map(
        ([id, label]) =>
          '<button type="button" data-action="tab:' +
          e(id) +
          '" ' +
          (s.tab === id ? 'aria-current="page"' : "") +
          ">" +
          icon(tabIcons[id] || appIcon) +
          "<span>" +
          e(label) +
          "</span>" +
          (s.tab === id ? '<i class="wb-nav-dot"></i>' : "") +
          "</button>",
      )
      .join("") +
    '<div class="wb-source"><span class="wb-source-icon">' +
    icon("shield") +
    "</span><strong>" +
    t("Local demo", "Demo local") +
    "</strong><p>" +
    e(source) +
    '</p><span class="wb-source-status"><i></i>' +
    t("No token use", "Sin consumo de tokens") +
    '</span></div></nav><div class="wb-content"><div class="wb-breadcrumb">' +
    icon(appIcon) +
    "<span>" +
    e(m.title()) +
    '</span><span aria-hidden="true">/</span><strong>' +
    e(active?.[1] ?? "") +
    '</strong><span class="wb-origin-tag">' +
    e(origin) +
    '</span></div><form id="wb-form">' +
    m.render(s, ui) +
    '</form><p class="wb-status" role="status">' +
    (s.message ? icon("check") + e(s.message) : "") +
    '</p></div></div><footer class="poc-footer"><span>' +
    t(
      "Your demo session stays in this browser. External operations are simulated.",
      "La sesión de demostración queda en este navegador. Las operaciones externas están simuladas.",
    ) +
    "</span>" +
    button(t("Reset session", "Reiniciar sesión"), "reset", "poc-secondary") +
    "</footer></div>";
}

async function onClick(event: MouseEvent): Promise<void> {
  const control = (event.target as Element).closest<HTMLButtonElement>("[data-action]");
  if (!control || !current || !dialog) return;
  const action = control.dataset.action ?? "";
  if (action === "close") {
    dialog.close();
    return;
  }
  if (busy) return;
  const session = current;
  const { module: m, state: s } = session;
  if (action.startsWith("tab:")) {
    s.tab = action.slice(4);
    s.message = "";
    render();
    dialog.querySelector<HTMLElement>('[aria-current="page"]')?.focus();
    return;
  }
  if (action === "reset") {
    if (!window.confirm(t("Clear this demo session?", "¿Borrar esta sesión de demostración?"))) {
      return;
    }
    m.reset?.();
    session.state = m.init();
    render();
    return;
  }
  const form = dialog.querySelector("form");
  if (!form) return;
  const values = formValues(form);
  const turn = epoch;
  s.message = "";
  busy = true;
  control.disabled = true;
  try {
    await m.action(s, action, values, ui, form);
    if (turn === epoch) {
      render();
      dialog
        .querySelector<HTMLElement>(`[data-action="${CSS.escape(action)}"]`)
        ?.focus({ preventScroll: true });
    }
  } catch (error) {
    if (turn === epoch) {
      s.message = (error as Error).message;
      const status = dialog.querySelector<HTMLElement>(".wb-status");
      if (status) {
        status.classList.add("is-error");
        status.setAttribute("role", "alert");
        status.textContent = s.message;
      }
    }
  } finally {
    busy = false;
    if (control.isConnected) control.disabled = false;
  }
}

function ensureDialog(): HTMLDialogElement {
  if (dialog) return dialog;
  // Injected on first use so demo styles stay out of the initial page and follow the site CSS.
  const style = document.createElement("style");
  style.textContent = shellStyles;
  document.head.append(style);
  const element = document.createElement("dialog");
  element.className = "poc-dialog wb-dialog";
  element.setAttribute("aria-labelledby", "poc-title");
  element.addEventListener("submit", (event) => event.preventDefault());
  element.addEventListener("click", (event) => void onClick(event));
  element.addEventListener("close", () => {
    epoch++;
    opener?.focus({ preventScroll: true });
  });
  document.body.append(element);
  setRepaintHandler((state) => {
    if (!element.open || current?.state !== state) return false;
    render();
    return true;
  });
  dialog = element;
  return element;
}

export async function openDemo(
  id: string,
  trigger: HTMLElement,
  projectTitle: string,
): Promise<void> {
  const factory = await loadDemo(id);
  if (!factory) return;
  setLocale(document.documentElement.lang === "es" ? "es" : "en");
  const element = ensureDialog();
  opener = trigger;
  epoch++;
  let session = sessions.get(id);
  if (!session) {
    const module = factory();
    session = { id, title: projectTitle, module, state: module.init() };
    sessions.set(id, session);
  }
  current = session;
  render();
  element.showModal();
  element.querySelector<HTMLElement>(".poc-close")?.focus();
}
