import * as E from "./engine";
import type { AgentId, HistoryEntry, Plan, StepStatus, Ticket } from "./engine";

type AppTicket = Required<Ticket>;
type RunStatus = "paused" | "review" | "approved" | "needs_human" | "escalated";
type View = "inbox" | "knowledge" | "activity";
type EvidenceTab = "sources" | "api" | "history";

interface Run {
  plan: Plan;
  cursor: number;
  status: RunStatus;
  draft: string;
  edited: boolean;
  validatedAt?: string;
}

interface Activity {
  title: string;
  detail: string;
  type: string;
  time: string;
}

interface AppState {
  version: 1;
  tickets: AppTicket[];
  history: HistoryEntry[];
  runs: Record<string, Run>;
  activity: Activity[];
  selectedId: string;
  nextId: number;
}

const STORAGE_KEY = "portfolio-ticket-demo-v2";

function $<T extends HTMLElement = HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element ${selector}`);
  return element;
}

const $$ = <T extends HTMLElement = HTMLElement>(selector: string): T[] =>
  Array.from(document.querySelectorAll<T>(selector));

const escape = (value: unknown) =>
  String(value == null ? "" : value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char,
  );

const paths: Record<string, string> = {
  inbox: "M3 4h18v16H3z M3 13h5l2 3h4l2-3h5",
  book: "M12 5v16 M12 5C9 2 4 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-2-1-7-2-10 1z",
  activity: "M3 12h4l3-8 4 16 3-8h4",
  shield: "M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M8 12l3 3 5-6",
  play: "M8 4l12 8-12 8z",
  pause: "M8 5v14 M16 5v14",
  reset: "M3 10a9 9 0 1 1 2 8 M3 4v6h6",
  spark: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z",
  plus: "M12 5v14 M5 12h14",
  search: "M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
  mail: "M3 5h18v14H3z M3 5l9 8 9-8",
  step: "M5 5l10 7-10 7z M19 5v14",
  arrow: "M4 12h16 M14 6l6 6-6 6",
  download: "M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5",
  database:
    "M20 6c0 2-4 3-8 3s-8-1-8-3 4-3 8-3 8 1 8 3z M4 6v12c0 2 4 3 8 3s8-1 8-3V6 M4 12c0 2 4 3 8 3s8-1 8-3",
  api: "M8 6l-6 6 6 6 M16 6l6 6-6 6 M14 3l-4 18",
  check: "M5 12l4 4L19 6",
  clock: "M12 8v5l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  file: "M14 3H5v18h14V8z M14 3v5h5 M8 12h8 M8 16h6",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-3c0-4 16-4 16 0v3",
  info: "M12 11v6 M12 7h.01 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  alert: "M12 3L2 21h20z M12 9v5 M12 17h.01",
  copy: "M8 8h12v13H8z M16 8V3H3v13h5",
  link: "M10 14l4-4 M8 16l-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0 M16 8l1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0",
};

const icon = (name: string | undefined) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  (paths[name ?? ""] || paths.info) +
  '"/></svg>';

const hydrateIcons = () =>
  $$("[data-icon]").forEach((element) => {
    element.innerHTML = icon(element.dataset.icon);
  });

const agents: { id: AgentId; code: string; name: string; description: string; icon: string }[] = [
  {
    id: "db",
    code: "AGENT_01",
    name: "Memoria · DB",
    description: "Busca soluciones en tickets anteriores.",
    icon: "database",
  },
  {
    id: "rag",
    code: "AGENT_02",
    name: "Conocimiento · RAG",
    description: "Encuentra respuestas en la documentación.",
    icon: "book",
  },
  {
    id: "api",
    code: "AGENT_03",
    name: "Diagnóstico · API",
    description: "Comprueba los datos del vehículo.",
    icon: "api",
  },
];

const scenarios: Record<string, [label: string, color: string]> = {
  combined: ["Los 3 agentes", "blue"],
  known: ["Caso conocido", "green"],
  rag: ["Consulta documental", "purple"],
  api_failure: ["Servicio no disponible", "amber"],
  unknown: ["Revisión humana", "amber"],
  custom: ["Tu caso de prueba", "blue"],
};

let state: AppState;
let view: View = "inbox";
let evidenceTab: EvidenceTab = "sources";
let timer: ReturnType<typeof setTimeout> | undefined;
let toastTimer: ReturnType<typeof setTimeout> | undefined;
let playingId: string | null = null;
let storageAvailable = true;
let speed = 1800;

function freshState(): AppState {
  const data = E.initialData();
  return {
    version: 1,
    tickets: data.tickets,
    history: data.history,
    runs: {},
    activity: [],
    selectedId: data.tickets[0]!.id,
    nextId: 2001,
  };
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw) as AppState;
    if (
      saved.version !== 1 ||
      !Array.isArray(saved.tickets) ||
      !saved.tickets.length ||
      !Array.isArray(saved.history) ||
      !saved.runs ||
      typeof saved.runs !== "object" ||
      !Array.isArray(saved.activity) ||
      !Number.isInteger(saved.nextId)
    ) {
      return freshState();
    }
    if (
      !saved.tickets.every(
        (ticket) =>
          ticket &&
          typeof ticket.id === "string" &&
          typeof ticket.subject === "string" &&
          typeof ticket.body === "string",
      )
    ) {
      return freshState();
    }
    if (!saved.history.every((entry) => entry && typeof entry.solution === "string")) {
      return freshState();
    }
    saved.runs = Object.fromEntries(
      Object.entries(saved.runs).filter(
        ([, run]) =>
          run &&
          run.plan &&
          Array.isArray(run.plan.steps) &&
          Array.isArray(run.plan.sources) &&
          Array.isArray(run.plan.apiCalls) &&
          Array.isArray(run.plan.similarTickets) &&
          Number.isInteger(run.cursor) &&
          typeof run.draft === "string" &&
          ["paused", "review", "approved", "needs_human", "escalated"].includes(run.status),
      ),
    );
    saved.activity = saved.activity.filter(
      (entry) =>
        entry &&
        typeof entry.title === "string" &&
        typeof entry.detail === "string" &&
        typeof entry.time === "string",
    );
    if (!saved.tickets.some((ticket) => ticket.id === saved.selectedId)) {
      saved.selectedId = saved.tickets[0]!.id;
    }
    return saved;
  } catch {
    storageAvailable = false;
    return freshState();
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    if (storageAvailable) {
      toast(
        "El navegador no permite guardar la sesión. La demo sigue funcionando hasta cerrar la página.",
      );
    }
    storageAvailable = false;
  }
}

const selected = (): AppTicket =>
  state.tickets.find((ticket) => ticket.id === state.selectedId) || state.tickets[0]!;
const currentRun = (): Run | undefined => state.runs[selected().id];
const isComplete = (run: Run | undefined): boolean =>
  Boolean(run && run.cursor >= run.plan.steps.length);
const tag = (text: string, color = "") =>
  '<span class="tag ' + color + '">' + escape(text) + "</span>";

function log(title: string, detail: string, type = "activity") {
  state.activity.unshift({ title, detail, type, time: new Date().toISOString() });
}

function toast(message: string) {
  clearTimeout(toastTimer);
  $("#toast").textContent = message;
  $("#toast").hidden = false;
  toastTimer = setTimeout(() => {
    $("#toast").hidden = true;
  }, 5000);
}

function renderMetrics() {
  const runs = Object.values(state.runs);
  const approved = state.history.filter(
    (entry) => entry.validated && String(entry.id).startsWith("LEARN-"),
  ).length;
  const pending = runs.filter((run) => ["review", "needs_human"].includes(run.status)).length;
  const items = [
    {
      label: "Correos en la bandeja",
      value: state.tickets.length,
      note: "en esta demo",
      icon: "inbox",
    },
    { label: "Agentes especializados", value: "03", note: "DB · RAG · API", icon: "spark" },
    {
      label: "Pendientes de revisión",
      value: String(pending).padStart(2, "0"),
      note: "control humano",
      icon: "user",
    },
    {
      label: "Respuestas validadas",
      value: String(approved).padStart(2, "0"),
      note: "en esta sesión",
      icon: "check",
    },
  ];
  $("#metrics").innerHTML = items
    .map(
      (metric) =>
        '<div class="metric-card"><div><span class="metric-label">' +
        metric.label +
        '</span><span class="metric-value">' +
        metric.value +
        '<span class="metric-note">' +
        metric.note +
        '</span></span></div><span class="metric-icon">' +
        icon(metric.icon) +
        "</span></div>",
    )
    .join("");
  $("#nav-count").textContent = String(state.tickets.length);
}

function renderInbox() {
  const query = $<HTMLInputElement>("#ticket-search").value.toLocaleLowerCase("es");
  const tickets = state.tickets.filter((ticket) =>
    [ticket.subject, ticket.body, ticket.sender, ticket.company]
      .join(" ")
      .toLocaleLowerCase("es")
      .includes(query),
  );
  $("#inbox-summary").textContent = state.tickets.length + " correos · datos ficticios";
  $("#ticket-list").innerHTML =
    tickets
      .map((ticket) => {
        const run = state.runs[ticket.id];
        const scenario = scenarios[ticket.scenario] || scenarios.custom!;
        const statusTag =
          run?.status === "approved"
            ? tag("Validado", "green")
            : run?.status === "escalated"
              ? tag("Derivado", "amber")
              : isComplete(run)
                ? tag("Revisar", "amber")
                : "";
        return (
          '<button class="ticket-item ' +
          (ticket.id === state.selectedId ? "selected" : "") +
          '" data-ticket="' +
          escape(ticket.id) +
          '" aria-pressed="' +
          (ticket.id === state.selectedId) +
          '"><div class="ticket-top"><span class="avatar">' +
          escape(ticket.initials) +
          '</span><span class="sender-name">' +
          escape(ticket.sender) +
          '</span><span class="ticket-time">' +
          escape(ticket.time) +
          '</span></div><h3 class="ticket-subject">' +
          escape(ticket.subject) +
          '</h3><p class="ticket-preview">' +
          escape(ticket.body) +
          '</p><div class="ticket-tags">' +
          tag(scenario[0], scenario[1]) +
          statusTag +
          "</div></button>"
        );
      })
      .join("") || '<div class="search-empty">No hay correos que coincidan con la búsqueda.</div>';
}

function renderEmail() {
  const ticket = selected();
  $("#email-panel").innerHTML =
    '<div class="email-header"><div class="email-meta">' +
    icon("mail") +
    escape(ticket.id) +
    "<span>·</span> CORREO ENTRANTE</div>" +
    tag("Prioridad " + ticket.priority.toLowerCase(), ticket.priority === "Alta" ? "amber" : "") +
    '</div><h2 class="email-title">' +
    escape(ticket.subject) +
    '</h2><div class="email-sender"><span class="avatar">' +
    escape(ticket.initials) +
    "</span><strong>" +
    escape(ticket.sender) +
    "</strong><small>" +
    escape(ticket.company) +
    '</small></div><p class="email-body">' +
    escape(ticket.body) +
    '</p><div class="email-bottom">' +
    tag(ticket.category) +
    "<span>Para: equipo de soporte</span></div>";
}

function agentState(agent: (typeof agents)[number], run: Run | undefined) {
  if (!run) return { css: "waiting", label: "En espera", description: agent.description };
  const index = run.plan.steps.findIndex((step) => step.agent === agent.id);
  const step = run.plan.steps[index];
  if (!step || index > run.cursor) {
    return { css: "waiting", label: "En espera", description: agent.description };
  }
  if (index === run.cursor && step.status === "skipped") {
    return { css: "skipped", label: "No necesario", description: step.title };
  }
  if (index === run.cursor) {
    return {
      css: playingId ? "working" : "waiting",
      label: playingId ? "Trabajando…" : "Listo para continuar",
      description: agent.description,
    };
  }
  const labels: Record<StepStatus, string> = {
    done: "Completado",
    skipped: "No necesario",
    error: "Requiere intervención",
  };
  return { css: step.status, label: labels[step.status] || "Completado", description: step.title };
}

const agentNames: Record<string, string> = {
  manager: "Coordinador",
  db: "Agente DB",
  rag: "Agente RAG",
  api: "Agente API",
};

const nextStepNames: Record<AgentId, string> = {
  manager: "coordinación",
  db: "histórico",
  rag: "documentación",
  api: "diagnóstico API",
};

function renderAgents() {
  const run = currentRun();
  $("#agent-flow").innerHTML = agents
    .map((agent) => {
      const progress = agentState(agent, run);
      return (
        '<article class="agent-card ' +
        agent.id +
        " " +
        progress.css +
        '" data-agent="' +
        agent.id +
        '"><div class="agent-card-head"><span class="agent-icon">' +
        icon(agent.icon) +
        '</span><span class="agent-code">' +
        agent.code +
        "</span></div><h3>" +
        agent.name +
        "</h3><p>" +
        escape(progress.description) +
        '</p><div class="agent-state"><span class="state-dot"></span>' +
        progress.label +
        "</div></article>"
      );
    })
    .join("");
  const playing = playingId === selected().id;
  const done = isComplete(run);
  $("#run-btn").innerHTML =
    icon(playing ? "pause" : done ? "reset" : "play") +
    (playing ? "Pausar" : done ? "Repetir caso" : run ? "Continuar" : "Resolver con agentes");
  $<HTMLButtonElement>("#step-btn").disabled = playing || done;
  const status = $("#execution-status");
  status.className = "execution-status";
  let message = "Preparado para empezar · Puedes avanzar automáticamente o paso a paso.";
  let statusIcon = "link";
  if (run && !done) {
    const next = run.plan.steps[run.cursor];
    message =
      (playing ? "En curso" : "Pausado") +
      " · " +
      (agentNames[next?.agent ?? ""] || "Coordinador") +
      " · Paso " +
      (run.cursor + 1) +
      " de " +
      run.plan.steps.length;
    status.classList.add("active");
    statusIcon = playing ? "activity" : "pause";
  } else if (run && done) {
    message =
      run.status === "approved"
        ? "Respuesta validada · Guardada en el CRM y la memoria simulados."
        : run.status === "escalated"
          ? "Caso derivado al equipo humano · Derivación simulada registrada."
          : run.plan.summary;
    status.classList.add(run.plan.needsHuman ? "warn" : "active");
    statusIcon = run.plan.needsHuman ? "alert" : "check";
  }
  status.innerHTML = icon(statusIcon) + "<span>" + escape(message) + "</span>";
  $("#trace-count").textContent = (run ? run.cursor : 0) + " / 4 pasos";
  $("#trace-list").innerHTML = run
    ? run.plan.steps
        .map(
          (step, index) =>
            '<li class="' +
            (index >= run.cursor ? "pending" : "") +
            '"><strong>' +
            escape(
              index < run.cursor
                ? step.title
                : index === run.cursor
                  ? "Siguiente: " + nextStepNames[step.agent]
                  : "En espera",
            ) +
            "</strong><p>" +
            escape(
              index < run.cursor ? step.detail : "La evidencia se mostrará al completar este paso.",
            ) +
            "</p>" +
            (index < run.cursor && step.evidence.length
              ? "<p>" +
                step.evidence
                  .map((item) => escape(item.label) + ": " + escape(item.value))
                  .join(" · ") +
                "</p>"
              : "") +
            "</li>",
        )
        .join("")
    : '<li class="pending"><strong>El recorrido aparecerá aquí</strong><p>Cada paso explica qué consulta el agente y qué aporta al caso.</p></li>';
}

function empty(iconName: string, title: string, description: string) {
  return (
    '<div class="empty-state"><span class="empty-icon">' +
    icon(iconName) +
    "</span><strong>" +
    escape(title) +
    "</strong><p>" +
    escape(description) +
    "</p></div>"
  );
}

function renderResponse() {
  const run = currentRun();
  const done = isComplete(run);
  const approved = run?.status === "approved";
  const escalated = run?.status === "escalated";
  const badge = approved
    ? tag("Validada", "green")
    : escalated
      ? tag("Derivada", "amber")
      : run && done
        ? tag(run.plan.needsHuman ? "Intervención humana" : "Borrador", "amber")
        : tag("Pendiente");
  let html =
    '<div class="panel-heading"><div><span class="section-kicker">EL RESULTADO, BAJO TU CONTROL</span><h2>Respuesta propuesta</h2></div>' +
    badge +
    "</div>";
  if (!run || !done) {
    html += empty(
      "mail",
      run ? "Los agentes están reuniendo contexto" : "Una respuesta con respaldo",
      "Aquí aparecerá el borrador al terminar el recorrido. Podrás revisarlo antes de validarlo.",
    );
  } else {
    html +=
      '<div class="response-editor"><label class="draft-label" for="response-draft">' +
      (approved
        ? "Respuesta aprobada por soporte"
        : escalated
          ? "Nota trasladada al equipo de soporte"
          : "Revisa y edita el texto antes de continuar") +
      '</label><textarea id="response-draft" rows="9" maxlength="12000"' +
      (approved || escalated ? " readonly" : "") +
      ">" +
      escape(run.draft) +
      "</textarea></div>";
    html +=
      '<div class="response-actions"><span class="response-hint">' +
      icon("shield") +
      "Sin envíos reales</span>";
    if (approved || escalated) {
      html +=
        '<button class="button secondary" data-action="copy">' +
        icon("copy") +
        "Copiar respuesta</button>";
    } else {
      html +=
        '<button class="button primary" data-action="' +
        (run.plan.needsHuman ? "escalate" : "approve") +
        '">' +
        icon(run.plan.needsHuman ? "user" : "check") +
        (run.plan.needsHuman ? "Derivar a soporte" : "Validar y guardar") +
        "</button>";
    }
    html += "</div>";
    if (approved) {
      html +=
        '<div class="approval-note">' +
        (run.edited ? "Corrección validada." : "Respuesta validada.") +
        " Ticket actualizado en HubSpot simulado. Pulsa «Repetir caso» para ver cómo DB reutiliza esta solución.</div>";
    } else if (escalated) {
      html +=
        '<div class="approval-note warning">Derivación registrada en el CRM simulado. Esta respuesta no se incorpora a la memoria de soluciones validadas.</div>';
    } else if (run.plan.needsHuman) {
      html +=
        '<div class="approval-note warning">La información disponible no permite cerrar el caso. Revisa la nota y deriva a una persona.</div>';
    }
  }
  $("#response-panel").innerHTML = html;
}

function availableEvidence(run: Run | undefined) {
  if (!run) return { sources: [], api: [], history: [] };
  const completed = (agent: AgentId) =>
    run.plan.steps.findIndex((step) => step.agent === agent) < run.cursor;
  return {
    sources: completed("rag") ? run.plan.sources : [],
    api: completed("api") ? run.plan.apiCalls : [],
    history: completed("db") ? run.plan.similarTickets : [],
  };
}

const evidenceMessages: Record<EvidenceTab, [title: string, description: string]> = {
  sources: ["Documentación trazable", "Los fragmentos consultados por RAG aparecerán aquí."],
  api: [
    "Datos que explican el diagnóstico",
    "Las peticiones y respuestas simuladas aparecerán cuando intervenga API.",
  ],
  history: [
    "La experiencia del equipo",
    "DB mostrará los casos similares y si su respuesta está validada.",
  ],
};

function renderEvidence() {
  const data = availableEvidence(currentRun());
  $("#evidence-count").textContent = String(
    data.sources.length + data.api.length + data.history.length,
  );
  $$("[data-evidence]").forEach((button) => {
    button.setAttribute("aria-selected", String(button.dataset.evidence === evidenceTab));
    button.tabIndex = button.dataset.evidence === evidenceTab ? 0 : -1;
  });
  $("#evidence-content").setAttribute("aria-labelledby", "tab-" + evidenceTab);
  let items = "";
  if (evidenceTab === "sources") {
    items = data.sources
      .map(
        (doc) =>
          '<article class="evidence-item"><div class="evidence-type">' +
          icon("file") +
          escape(doc.id) +
          " · FUENTE DEMO</div><h3>" +
          escape(doc.title) +
          "</h3><p>" +
          escape(doc.excerpt) +
          "</p><p>" +
          escape(doc.source || "") +
          "</p></article>",
      )
      .join("");
  }
  if (evidenceTab === "api") {
    items = data.api
      .map(
        (call) =>
          '<article class="evidence-item"><div class="api-line"><b>' +
          escape(call.method) +
          "</b><span>" +
          escape(call.path) +
          '</span></div><span class="api-status ' +
          (call.status >= 400 ? "failed" : "") +
          '">' +
          escape(call.status) +
          " · RESPUESTA SIMULADA</span><details><summary>Ver petición y respuesta</summary><pre>" +
          escape(JSON.stringify({ request: call.request, response: call.response }, null, 2)) +
          "</pre></details></article>",
      )
      .join("");
  }
  if (evidenceTab === "history") {
    items = data.history
      .map(
        (entry) =>
          '<article class="evidence-item"><div class="evidence-type">' +
          icon("database") +
          escape(entry.id) +
          "</div><h3>" +
          escape(entry.title) +
          "</h3><p>Coincidencia demo: " +
          escape(entry.score) +
          "% · " +
          (entry.validated ? "Validado" : "Sin validar · no reutilizable") +
          "</p><details><summary>Ver solución anterior</summary><p>" +
          escape(entry.solution) +
          "</p></details></article>",
      )
      .join("");
  }
  const [title, description] = evidenceMessages[evidenceTab];
  $("#evidence-content").innerHTML = items
    ? '<div class="evidence-list">' +
      items +
      (evidenceTab === "history"
        ? '<p class="library-note">Coincidencia por palabras en la demo; no es una medida de confianza de IA.</p>'
        : "") +
      "</div>"
    : empty(
        evidenceTab === "api" ? "api" : evidenceTab === "history" ? "database" : "book",
        title,
        isComplete(currentRun())
          ? "Este recorrido no ha necesitado evidencias de este tipo."
          : description,
      );
}

function renderKnowledge() {
  const documents = E.initialData().knowledge;
  $("#knowledge-view").innerHTML =
    '<div class="library-head"><div><h2>Biblioteca de la demo</h2><p class="library-note">Fuentes ficticias que puedes inspeccionar en cada respuesta.</p></div>' +
    tag(documents.length + " documentos", "purple") +
    '</div><div class="library-grid">' +
    documents
      .map(
        (doc) =>
          '<article class="panel library-card"><span class="agent-icon">' +
          icon("book") +
          "</span>" +
          tag(doc.id, "purple") +
          "<h3>" +
          escape(doc.title) +
          "</h3><p>" +
          escape(doc.excerpt) +
          "</p><p>" +
          escape(doc.source) +
          "</p></article>",
      )
      .join("") +
    '</div><div class="library-head"><div><h2>Memoria de soluciones</h2><p class="library-note">Solo las soluciones validadas pueden reutilizarse en esta POC.</p></div>' +
    tag(state.history.filter((entry) => entry.validated).length + " validadas", "green") +
    '</div><div class="library-grid">' +
    state.history
      .map(
        (entry) =>
          '<article class="panel library-card">' +
          tag(entry.validated ? "Validada" : "Sin validar", entry.validated ? "green" : "amber") +
          "<h3>" +
          escape(entry.subject) +
          "</h3><p>" +
          escape(entry.solution) +
          "</p><p>" +
          escape(entry.id) +
          "</p></article>",
      )
      .join("") +
    "</div>";
}

function renderActivity() {
  $("#activity-view").innerHTML =
    '<div class="activity-head"><div><h2>Lo que ha ocurrido en esta sesión</h2><p class="library-note">Trazabilidad de ejecuciones, revisiones y acciones simuladas.</p></div>' +
    tag(state.activity.length + " eventos", "blue") +
    '</div><div class="panel activity-log">' +
    (state.activity.length
      ? state.activity
          .map(
            (entry) =>
              '<article class="activity-entry"><time datetime="' +
              escape(entry.time) +
              '">' +
              escape(
                new Date(entry.time).toLocaleTimeString("es-ES", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                }),
              ) +
              '</time><span class="agent-icon">' +
              icon(entry.type) +
              "</span><div><h3>" +
              escape(entry.title) +
              "</h3><p>" +
              escape(entry.detail) +
              "</p></div></article>",
          )
          .join("")
      : empty(
          "activity",
          "Todavía no hay actividad",
          "Resuelve el primer correo para ver el trabajo de los agentes y las decisiones de soporte.",
        )) +
    "</div>";
}

function render() {
  renderMetrics();
  renderInbox();
  renderEmail();
  renderAgents();
  renderResponse();
  renderEvidence();
  if (view === "knowledge") renderKnowledge();
  if (view === "activity") renderActivity();
}

const viewLabels: Record<View, [breadcrumb: string, title: string, subtitle: string]> = {
  inbox: [
    "Centro de agentes",
    "Del correo a la solución",
    "Tres agentes especializados. Una respuesta con contexto. Tú tienes la última palabra.",
  ],
  knowledge: [
    "Conocimiento",
    "Cada respuesta tiene un origen",
    "Explora las fuentes de RAG y las soluciones que el equipo ya ha validado.",
  ],
  activity: [
    "Actividad",
    "Todo queda a la vista",
    "Sigue las decisiones de los agentes y las acciones del equipo de soporte.",
  ],
};

function setView(next: View) {
  pause();
  view = next;
  $$(".view").forEach((element) => {
    element.hidden = element.id !== next + "-view";
  });
  $$("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === next);
    button.setAttribute("aria-current", button.dataset.view === next ? "page" : "false");
  });
  const [breadcrumb, title, subtitle] = viewLabels[next];
  $("#breadcrumb-view").textContent = breadcrumb;
  $("#page-title").innerHTML = title + "<span>.</span>";
  $("#page-subtitle").textContent = subtitle;
  render();
}

function pause() {
  clearTimeout(timer);
  timer = undefined;
  playingId = null;
}

function prepareRun(): Run {
  const ticket = selected();
  const previous = state.runs[ticket.id];
  if (previous && !isComplete(previous)) return previous;
  const plan = E.plan(ticket, state.history);
  const run: Run = { plan, cursor: 0, status: "paused", draft: plan.response, edited: false };
  state.runs[ticket.id] = run;
  log("Ejecución iniciada", ticket.id + " · " + ticket.subject, "play");
  persist();
  return run;
}

const stepIcons: Record<AgentId, string> = {
  db: "database",
  rag: "book",
  api: "api",
  manager: "activity",
};

function advance() {
  const ticket = selected();
  const run = state.runs[ticket.id];
  if (!run || isComplete(run)) return;
  const step = run.plan.steps[run.cursor]!;
  run.cursor += 1;
  log(step.title, ticket.id + " · " + step.detail, stepIcons[step.agent]);
  if (isComplete(run)) {
    pause();
    run.status = run.plan.needsHuman ? "needs_human" : "review";
    log(
      run.plan.needsHuman ? "Requiere intervención humana" : "Borrador listo para revisión",
      ticket.id + " · " + run.plan.summary,
      run.plan.needsHuman ? "user" : "mail",
    );
    if (run.plan.route === "known") evidenceTab = "history";
    else if (run.plan.apiCalls.length) evidenceTab = "api";
    else evidenceTab = "sources";
  }
  persist();
  render();
}

function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (!playingId || playingId !== selected().id) return;
    advance();
    if (playingId) schedule();
  }, speed);
}

function toggleRun() {
  if (playingId === selected().id) {
    pause();
    renderAgents();
    return;
  }
  prepareRun();
  playingId = selected().id;
  render();
  $(".agents-panel").scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    block: "start",
  });
  schedule();
}

function approve() {
  const run = currentRun();
  if (!run || !isComplete(run) || run.status !== "review" || run.plan.needsHuman) return;
  const text = run.draft.trim();
  if (!text) {
    toast("Añade una respuesta antes de validarla.");
    $("#response-draft").focus();
    return;
  }
  run.draft = text;
  run.edited = text !== run.plan.response.trim();
  state.history = E.learn(selected(), text, state.history);
  run.status = "approved";
  run.validatedAt = new Date().toISOString();
  log(
    run.edited ? "Respuesta corregida y validada" : "Respuesta validada",
    selected().id +
      " · Guardada en memoria y actualizada en HubSpot simulado. No se ha enviado ningún correo.",
    "check",
  );
  persist();
  render();
  toast("Respuesta validada. Repite el caso para ver el aprendizaje de DB.");
}

function escalate() {
  const run = currentRun();
  if (!run || !isComplete(run) || run.status !== "needs_human") return;
  if (!run.draft.trim()) {
    toast("Añade una nota antes de derivar el caso.");
    $("#response-draft").focus();
    return;
  }
  run.status = "escalated";
  log(
    "Derivación a soporte registrada",
    selected().id + " · CRM simulado. Sin añadir una solución no verificada a la memoria.",
    "user",
  );
  persist();
  render();
  toast("Caso derivado al equipo humano en el CRM simulado.");
}

async function copyResponse() {
  try {
    await navigator.clipboard.writeText(currentRun()?.draft ?? "");
    toast("Respuesta copiada.");
  } catch {
    const draft = $<HTMLTextAreaElement>("#response-draft");
    draft.focus();
    draft.select();
    toast("Texto seleccionado. Pulsa Ctrl+C para copiarlo.");
  }
}

function exportSession() {
  const exported = {
    application: "Support Studio POC",
    mode: "Simulación local. Datos ficticios. Sin integraciones reales.",
    exportedAt: new Date().toISOString(),
    ...state,
  };
  const blob = new Blob([JSON.stringify(exported, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = "Support Studio-demo-" + new Date().toISOString().slice(0, 10) + ".json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Sesión exportada como JSON.");
}

const evidenceTabs: EvidenceTab[] = ["sources", "api", "history"];

function initialize() {
  state = loadState();
  hydrateIcons();
  render();
  $$("[data-view]").forEach((button) =>
    button.addEventListener("click", () => setView(button.dataset.view as View)),
  );
  $(".brand").addEventListener("click", (event) => {
    event.preventDefault();
    setView("inbox");
  });
  $("#ticket-search").addEventListener("input", renderInbox);
  $("#ticket-list").addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLElement>("[data-ticket]");
    if (!button || button.dataset.ticket === state.selectedId) return;
    pause();
    state.selectedId = button.dataset.ticket ?? state.selectedId;
    evidenceTab = "sources";
    persist();
    render();
  });
  $("#run-btn").addEventListener("click", toggleRun);
  $("#step-btn").addEventListener("click", () => {
    pause();
    prepareRun();
    advance();
  });
  $("#speed-select").addEventListener("change", (event) => {
    speed = Number((event.target as HTMLSelectElement).value);
    if (playingId) schedule();
  });
  $("#response-panel").addEventListener("input", (event) => {
    const target = event.target as HTMLTextAreaElement;
    if (target.id !== "response-draft") return;
    const run = currentRun();
    if (run && ["review", "needs_human"].includes(run.status)) {
      run.draft = target.value;
      persist();
    }
  });
  $("#response-panel").addEventListener("click", (event) => {
    const action = (event.target as Element).closest<HTMLElement>("[data-action]")?.dataset.action;
    if (action === "approve") approve();
    if (action === "escalate") escalate();
    if (action === "copy") void copyResponse();
  });
  $$("[data-evidence]").forEach((button) => {
    button.addEventListener("click", () => {
      evidenceTab = button.dataset.evidence as EvidenceTab;
      renderEvidence();
    });
    button.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const index = evidenceTabs.indexOf(evidenceTab);
      evidenceTab =
        evidenceTabs[
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? 2
              : (index + (event.key === "ArrowRight" ? 1 : 2)) % 3
        ]!;
      renderEvidence();
      $("#tab-" + evidenceTab).focus();
    });
  });
  $("#guide-btn").addEventListener("click", () => {
    pause();
    renderAgents();
    $<HTMLDialogElement>("#guide-dialog").showModal();
  });
  $("#start-guide-btn").addEventListener("click", () => {
    $<HTMLDialogElement>("#guide-dialog").close();
    setView("inbox");
    $("#run-btn").focus();
  });
  $("#new-ticket-btn").addEventListener("click", () => {
    pause();
    renderAgents();
    $<HTMLDialogElement>("#new-dialog").showModal();
  });
  $$("[data-close]").forEach((button) =>
    button.addEventListener("click", () =>
      $<HTMLDialogElement>("#" + button.dataset.close).close(),
    ),
  );
  $("#new-ticket-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const field = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement).value.trim();
    const subject = field("subject");
    const body = field("body");
    if (!subject || body.length < 10) {
      toast("Escribe un asunto y un mensaje de al menos 10 caracteres.");
      return;
    }
    const id = "DEMO-" + state.nextId++;
    state.tickets.unshift({
      id,
      subject,
      body,
      sender: "Cliente de prueba",
      company: "Empresa demo · ficticia",
      initials: "CP",
      time: "Ahora",
      category: "Consulta personalizada",
      priority: "Media",
      scenario: "custom",
    });
    state.selectedId = id;
    $<HTMLInputElement>("#ticket-search").value = "";
    log("Correo de prueba añadido", id + " · " + subject, "mail");
    persist();
    form.reset();
    $<HTMLDialogElement>("#new-dialog").close();
    evidenceTab = "sources";
    render();
    toast("Correo añadido. Ya puedes resolverlo con los agentes.");
  });
  $("#reset-btn").addEventListener("click", () => {
    pause();
    renderAgents();
    $<HTMLDialogElement>("#reset-dialog").showModal();
  });
  $("#confirm-reset-btn").addEventListener("click", () => {
    pause();
    state = freshState();
    evidenceTab = "sources";
    $<HTMLInputElement>("#ticket-search").value = "";
    $<HTMLDetailsElement>("#trace-details").open = false;
    persist();
    $<HTMLDialogElement>("#reset-dialog").close();
    setView("inbox");
    toast("Demo reiniciada. Lista para una nueva presentación.");
  });
  $("#export-btn").addEventListener("click", exportSession);
  window.addEventListener("beforeunload", persist);
  if (!storageAvailable)
    toast("Almacenamiento no disponible. La demo funcionará durante esta sesión.");
}

initialize();
