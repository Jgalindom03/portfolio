import type { DemoModule, DemoState } from "../core/types";
import { ui } from "../core/ui";

interface InterviewAnswer {
  question: string;
  answer: string;
  evidence: boolean;
  feedback: string;
}

export interface InterviewState extends DemoState {
  cv: string;
  role: string;
  mode: string;
  city: string;
  salary: string;
  experience: string;
  hours: string;
  type: string;
  turn: number;
  answers: InterviewAnswer[];
  skills: string[];
  started: boolean;
  finished: boolean;
  method: string;
}

const frameworks: Record<string, string[]> = {
  STAR: ["Situation", "Task", "Action", "Result"],
  CAR: ["Challenge", "Action", "Result"],
  PAR: ["Problem", "Action", "Result"],
  SOARA: ["Situation", "Objective", "Action", "Result", "Aftermath"],
};

export function createInterviewDemo(professional = false): DemoModule<InterviewState> {
  const U = ui,
    { t, e } = U;
  const sample =
    "PERFIL DE MUESTRA\nIngeniería informática. Python, SQL, AWS, Azure, LangGraph y RAG.\nExperiencia: diseño de asistentes, evaluación de respuestas e integración de APIs.\nProyecto: asistente documental con recuperación de fuentes y revisión humana.";
  const init = () => ({
    tab: "setup",
    cv: sample,
    role: "AI Engineer",
    mode: "Remote",
    city: "Madrid",
    salary: "30000",
    experience: "1–3",
    hours: "Full time",
    type: "Technical",
    turn: 0,
    answers: [],
    skills: [],
    started: false,
    finished: false,
    method: "STAR",
    message: "",
  });
  const question = (s: InterviewState) => {
    const skill = s.skills[s.turn % s.skills.length] || "RAG";
    const tech = [
      t(
        "How would you evaluate a " + skill + " solution before release?",
        "¿Cómo evaluarías una solución de " + skill + " antes de publicarla?",
      ),
      t(
        "How would you detect and resolve a retrieval failure?",
        "¿Cómo detectarías y resolverías un fallo de recuperación?",
      ),
      t(
        "Explain how you would protect access to a document source.",
        "Explica cómo protegerías el acceso a una fuente documental.",
      ),
      t(
        "What trade-offs would you make between latency and response quality?",
        "¿Qué decisiones tomarías entre latencia y calidad de respuesta?",
      ),
      t(
        "How would you monitor a deployed assistant?",
        "¿Cómo supervisarías un asistente desplegado?",
      ),
      t(
        "Describe the next improvement you would prioritise.",
        "Describe la siguiente mejora que priorizarías.",
      ),
    ];
    const behavioural = [
      t(
        "Describe a situation where you coordinated several teams.",
        "Describe una situación en la que coordinaste varios equipos.",
      ),
      t(
        "Tell me about an incident you helped resolve.",
        "Cuéntame una incidencia que ayudaste a resolver.",
      ),
      t(
        "How did you handle a dependency that blocked delivery?",
        "¿Cómo gestionaste una dependencia que bloqueaba la entrega?",
      ),
      t("Describe a difficult technical decision.", "Describe una decisión técnica difícil."),
      t(
        "How did you communicate a risk to a stakeholder?",
        "¿Cómo comunicaste un riesgo a un responsable?",
      ),
      t("What did you learn from that project?", "¿Qué aprendiste de ese proyecto?"),
    ];
    return (s.type === "Behavioural" ? behavioural : tech)[s.turn % 6];
  };
  const phases = (method: string) => frameworks[method]!;
  const report = (s: InterviewState) =>
    JSON.stringify(
      {
        role: s.role,
        mode: s.mode,
        location: s.city,
        type: s.type,
        skills: s.skills,
        transcript: s.answers,
        finished: s.finished,
      },
      null,
      2,
    );
  return {
    basis: professional ? "cv" : "source",
    title: () =>
      professional
        ? t("Cloud interview platform", "Plataforma de entrevistas cloud")
        : t("Interview studio", "Estudio de entrevistas"),
    init,
    tabs: () => [
      ["setup", t("Candidate profile", "Perfil y CV")],
      ["interview", t("Interview", "Entrevista")],
      ["history", t("History & export", "Historial y exportación")],
      ["cv", t("Formatted CV", "CV formateado")],
      ["roadmap", t("Summary & roadmap", "Resumen y roadmap")],
      ["jobs", t("Job search", "Buscar empleo")],
      ["help", t("Preparation", "Preparación")],
    ],
    render(s, u) {
      const {
        field: f,
        input: i,
        area: a,
        select: sel,
        button: b,
        notice: n,
        metric,
        panel,
        icon,
      } = u;
      const evidence = s.answers.filter((x) => x.evidence).length;
      const stats = () =>
        '<div class="wb-metrics">' +
        metric(
          t("Responses saved", "Respuestas guardadas"),
          s.answers.length + "/6",
          "message",
          "blue",
        ) +
        metric(t("Skills detected", "Habilidades detectadas"), s.skills.length, "spark", "accent") +
        metric(t("Evidence mentioned", "Evidencias mencionadas"), evidence, "check", "teal") +
        "</div>";
      const steps =
        '<div class="wb-stepper" aria-label="' +
        t("Interview journey", "Recorrido de entrevista") +
        '">' +
        [
          t("Profile", "Perfil"),
          t("Interview", "Entrevista"),
          t("Review", "Revisión"),
          t("Roadmap", "Roadmap"),
        ]
          .map(
            (label, index) =>
              '<div class="wb-step ' +
              ((index === 0 && !s.started) ||
              (index === 1 && s.started && !s.finished) ||
              (index === 3 && s.finished)
                ? "is-active"
                : "") +
              '"><span>' +
              String(index + 1).padStart(2, "0") +
              "</span><strong>" +
              label +
              "</strong></div>",
          )
          .join("") +
        "</div>";
      if (s.tab === "setup") {
        const cvBody =
          f(
            t("Upload CV · PDF / DOCX / TXT", "Cargar CV · PDF / DOCX / TXT"),
            '<input type="file" name="cvfile" accept=".pdf,.docx,.txt,.md">',
          ) +
          b(t("Read file", "Leer archivo"), "load") +
          f(t("CV content", "Contenido del CV"), a("cv", s.cv, 8)) +
          b(t("Use sample CV", "Usar CV de muestra"), "sample", "poc-secondary");
        const profileBody =
          f(t("Target role", "Puesto objetivo"), i("role", s.role)) +
          f(
            t("Interview type", "Tipo de entrevista"),
            sel("type", ["Technical", "Behavioural"], s.type),
          ) +
          '<div class="poc-two-fields">' +
          f(t("Work mode", "Modalidad"), sel("mode", ["Remote", "In person", "Hybrid"], s.mode)) +
          f(t("Location", "Ubicación"), i("city", s.city)) +
          '</div><div class="poc-two-fields">' +
          f(t("Experience", "Experiencia"), i("experience", s.experience)) +
          f(t("Annual salary", "Salario anual"), i("salary", s.salary, "number", 'min="0"')) +
          "</div>" +
          f(t("Working hours", "Jornada"), sel("hours", ["Full time", "Part time"], s.hours)) +
          b(t("Start interview", "Comenzar entrevista"), "start");
        return (
          steps +
          '<div class="wb-metrics">' +
          metric(
            t("Candidate CV", "CV de candidatura"),
            s.cv.trim() ? t("Loaded", "Cargado") : t("Pending", "Pendiente"),
            "file",
            "teal",
          ) +
          metric(
            t("Interview format", "Formato de entrevista"),
            s.type === "Technical" ? t("Technical", "Técnica") : t("Behavioural", "Competencias"),
            "briefcase",
            "blue",
          ) +
          metric(
            t("Session", "Sesión"),
            s.finished
              ? t("Completed", "Completada")
              : s.started
                ? t("In progress", "En curso")
                : t("Not started", "Sin iniciar"),
            "clock",
            "accent",
          ) +
          '</div><div class="wb-grid">' +
          panel(
            t("Start with your experience", "Empieza por tu experiencia"),
            t(
              "Upload a CV or explore the sample candidate.",
              "Carga un CV o explora la candidatura de muestra.",
            ),
            cvBody,
            "file",
            "teal",
          ) +
          panel(
            t("Shape the interview", "Define la entrevista"),
            t(
              "The role and preferences provide the context for your questions.",
              "El puesto y las preferencias dan contexto a las preguntas.",
            ),
            profileBody,
            "briefcase",
            "blue",
          ) +
          "</div>" +
          n(
            professional
              ? t(
                  "Reconstruction of the AWS interview platform described in the CV. Source code and provider prompts were not supplied.",
                  "Reconstrucción de la plataforma AWS descrita en el CV. No se han aportado su código ni los prompts del proveedor.",
                )
              : t(
                  "Same implemented journey: CV → preferences → skills → interview → evaluation → history and roadmap. Generated content is replayed locally.",
                  "Recorrido implementado: CV → preferencias → habilidades → entrevista → evaluación → historial y roadmap. La generación se sustituye por lógica local.",
                ),
          )
        );
      }
      if (s.tab === "interview") {
        if (!s.started)
          return (
            '<div class="wb-empty">' +
            icon("user") +
            "<h3>" +
            t("Your interview starts with a profile", "La entrevista comienza con tu perfil") +
            "</h3><p>" +
            t(
              "Add your CV and target role in Candidate profile before starting.",
              "Añade el CV y el puesto objetivo en Perfil y CV para empezar.",
            ) +
            "</p></div>"
          );
        if (s.finished)
          return (
            stats() +
            panel(
              t("Interview completed", "Entrevista completada"),
              t(
                "Your responses are saved and ready to review.",
                "Tus respuestas están guardadas y listas para revisar.",
              ),
              '<div class="wb-result-banner wb-tone-teal">' +
                icon("check") +
                "<div><strong>" +
                t("Ready for the next step", "Listo para el siguiente paso") +
                "</strong><p>" +
                t(
                  "Open the summary to turn this practice into a preparation plan.",
                  "Abre el resumen para convertir la práctica en un plan de preparación.",
                ) +
                "</p></div></div>" +
                b(t("View roadmap", "Ver roadmap"), "finish"),
              "check",
              "teal",
            )
          );
        const phaseIcons = ["user", "briefcase", "check", "chart", "spark"];
        return (
          stats() +
          panel(
            t("Question ", "Pregunta ") + (s.turn + 1) + " / 6 · " + s.role,
            t(
              "A contextual question based on your profile.",
              "Una pregunta contextual basada en tu perfil.",
            ),
            '<progress value="' +
              s.turn +
              '" max="6"></progress><div class="wb-chips">' +
              s.skills.map((x) => '<span class="poc-tag">' + e(x) + "</span>").join("") +
              '</div><div class="poc-question">' +
              e(question(s)) +
              "</div>",
            "message",
            "accent",
          ) +
          n(
            t(
              "Structure the response using " + s.method + ". All phases are required.",
              "Estructura la respuesta con " + s.method + ". Todas las fases son obligatorias.",
            ),
          ) +
          '<div class="wb-grid">' +
          phases(s.method)
            .map((phase, index) =>
              panel(
                phase,
                t("Response phase ", "Fase de respuesta ") + (index + 1),
                f(t("Your response", "Tu respuesta"), a("phase" + index, "", 3)),
                phaseIcons[index],
                index % 2 ? "blue" : "teal",
              ),
            )
            .join("") +
          '</div><div class="poc-form-actions">' +
          b(t("Register response & continue", "Registrar respuesta y continuar"), "answer") +
          b(t("Finish interview", "Finalizar entrevista"), "finish", "poc-secondary") +
          "</div>"
        );
      }
      if (s.tab === "history")
        return (
          stats() +
          panel(
            t("Interview history", "Historial de entrevista"),
            t(
              "Your questions, responses and local feedback in one place.",
              "Tus preguntas, respuestas y feedback local en un solo lugar.",
            ),
            b(t("Export session JSON", "Exportar sesión JSON"), "export", "poc-secondary") +
              b(t("Print / save PDF", "Imprimir / guardar PDF"), "pdf", "poc-secondary"),
            "clock",
            "blue",
          ) +
          (s.answers.length
            ? s.answers
                .map(
                  (x, index) =>
                    '<article class="wb-card wb-tone-' +
                    (x.evidence ? "teal" : "amber") +
                    '"><div class="wb-split-title"><span class="wb-kicker">' +
                    t("Question ", "Pregunta ") +
                    (index + 1) +
                    '</span><span class="wb-inline-status">' +
                    icon(x.evidence ? "check" : "spark") +
                    t(
                      x.evidence ? "Evidence included" : "Add evidence",
                      x.evidence ? "Con evidencias" : "Añade evidencias",
                    ) +
                    "</span></div><h4>" +
                    e(x.question) +
                    '</h4><p class="wb-pre">' +
                    e(x.answer) +
                    "</p>" +
                    n(x.feedback) +
                    "</article>",
                )
                .join("")
            : '<div class="wb-empty">' +
              icon("message") +
              "<h3>" +
              t("Your practice will appear here", "Tu práctica aparecerá aquí") +
              "</h3><p>" +
              t(
                "Complete a question to save its response and feedback.",
                "Completa una pregunta para guardar su respuesta y feedback.",
              ) +
              "</p></div>")
        );
      if (s.tab === "cv")
        return (
          panel(
            t("Structured candidate profile", "Perfil de candidatura estructurado"),
            t("Your experience, ready to review.", "Tu experiencia, lista para revisar."),
            '<div class="wb-result-banner wb-tone-blue">' +
              icon("user") +
              "<div><strong>" +
              e(s.role) +
              "</strong><p>" +
              e(s.city) +
              " · " +
              e(s.mode) +
              '</p></div></div><div class="wb-chips">' +
              s.skills.map((x) => '<span class="poc-tag">' + e(x) + "</span>").join("") +
              '</div><p class="wb-pre">' +
              e(s.cv) +
              "</p>" +
              b(t("Download formatted profile", "Descargar perfil formateado"), "cv-export"),
            "file",
            "blue",
          ) +
          n(
            t(
              "Local formatting preserves the supplied content; it does not invent experience.",
              "El formateo local conserva el contenido aportado y no inventa experiencia.",
            ),
          )
        );
      if (s.tab === "roadmap")
        return (
          stats() +
          panel(
            t("Your next practice session", "Tu próxima sesión de práctica"),
            t(
              "Use the recorded responses to focus your preparation.",
              "Usa las respuestas registradas para enfocar tu preparación.",
            ),
            '<div class="wb-stepper"><div class="wb-step"><span>01</span><strong>' +
              t("Prepare examples", "Prepara ejemplos") +
              '</strong></div><div class="wb-step"><span>02</span><strong>' +
              t("Show results", "Muestra resultados") +
              '</strong></div><div class="wb-step"><span>03</span><strong>' +
              t("Refine answers", "Revisa respuestas") +
              "</strong></div></div><ol><li>" +
              t(
                "Prepare a concrete example for each skill: ",
                "Prepara un ejemplo concreto por habilidad: ",
              ) +
              e(s.skills.join(", ") || "Python, RAG") +
              "</li><li>" +
              t(
                "Use " + s.method + " to explain actions and measurable results.",
                "Usa " + s.method + " para explicar acciones y resultados medibles.",
              ) +
              "</li><li>" +
              t(
                "Revisit answers without supporting evidence.",
                "Revisa las respuestas que no aportan evidencias.",
              ) +
              "</li></ol>" +
              b(t("Export summary", "Exportar resumen"), "export"),
            "chart",
            "teal",
          ) +
          u.table(
            [t("Signal", "Indicador"), t("Result", "Resultado")],
            [
              [t("Completed questions", "Preguntas completadas"), s.answers.length + "/6"],
              [t("Evidence mentioned", "Evidencias mencionadas"), evidence],
              [t("Context", "Contexto"), s.role + " · " + s.type],
            ],
          )
        );
      if (s.tab === "jobs") {
        const query = encodeURIComponent(s.role + " " + s.skills.slice(0, 2).join(" ")),
          city = encodeURIComponent(s.city);
        return (
          '<div class="wb-grid">' +
          panel(
            t("Your search context", "Contexto de tu búsqueda"),
            t("Taken from the profile you entered.", "Tomado del perfil que has introducido."),
            '<div class="wb-result-banner wb-tone-blue">' +
              icon("briefcase") +
              "<div><strong>" +
              e(s.role) +
              "</strong><p>" +
              e(s.city) +
              " · " +
              e(s.mode) +
              "</p></div></div>" +
              u.table(
                [t("Preference", "Preferencia"), t("Value", "Valor")],
                [
                  [t("Annual salary", "Salario anual"), s.salary],
                  [t("Experience", "Experiencia"), s.experience],
                  [t("Working hours", "Jornada"), s.hours],
                ],
              ) +
              '<div class="wb-chips">' +
              s.skills.map((x) => '<span class="poc-tag">' + e(x) + "</span>").join("") +
              "</div>",
            "user",
            "blue",
          ) +
          panel(
            t("Explore opportunities", "Explora oportunidades"),
            t(
              "Open a search with your role, skills and location.",
              "Abre una búsqueda con tu puesto, habilidades y ubicación.",
            ),
            '<div class="wb-chips"><a class="poc-button" target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/jobs/search/?keywords=' +
              query +
              "&location=" +
              city +
              '">LinkedIn ↗</a><a class="poc-button poc-secondary" target="_blank" rel="noopener noreferrer" href="https://www.indeed.com/jobs?q=' +
              query +
              "&l=" +
              city +
              '">Indeed ↗</a></div>' +
              n(
                t(
                  "These links open external job boards. The demo does not retrieve vacancies.",
                  "Estos enlaces abren portales externos. La demo no recupera ofertas de empleo.",
                ),
              ),
            "search",
            "teal",
          ) +
          "</div>"
        );
      }
      return (
        panel(
          t("Choose a response framework", "Elige una estructura de respuesta"),
          t(
            "Apply it to your next interview question.",
            "Aplícala a la siguiente pregunta de entrevista.",
          ),
          f(t("Method", "Metodología"), sel("method", ["STAR", "CAR", "PAR", "SOARA"], s.method)) +
            b(t("Apply method", "Aplicar metodología"), "method"),
          "layers",
          "accent",
        ) +
        '<div class="wb-grid">' +
        phases(s.method)
          .map((p, index) =>
            panel(
              p,
              t("Step ", "Paso ") + (index + 1),
              "<p>" +
                t(
                  "Prepare a specific example relevant to ",
                  "Prepara un ejemplo concreto relacionado con ",
                ) +
                e(s.role) +
                ".</p>",
              ["user", "briefcase", "check", "chart", "spark"][index],
              index % 2 ? "blue" : "teal",
            ),
          )
          .join("") +
        "</div>"
      );
    },
    async action(s, action, v, u, form) {
      if (action === "sample") {
        s.cv = sample;
        s.message = t("Sample CV loaded.", "CV de muestra cargado.");
        return;
      }
      if (action === "load") {
        s.cv = await u.readFile(form?.querySelector<HTMLInputElement>("[name=cvfile]")?.files?.[0]);
        s.message = t("CV text extracted locally.", "Texto del CV extraído localmente.");
        return;
      }
      if (action === "start") {
        if (!v.cv.trim() || !v.role.trim())
          throw Error(t("CV and target role are required.", "El CV y el puesto son obligatorios."));
        if (Number(v.salary) < 0)
          throw Error(t("Salary must be non-negative.", "El salario no puede ser negativo."));
        Object.assign(s, v);
        s.skills = ["Python", "SQL", "AWS", "Azure", "RAG", "LangGraph", "Java", "Docker"].filter(
          (x) => u.normalize(s.cv).includes(u.normalize(x)),
        );
        s.started = true;
        s.finished = false;
        s.answers = [];
        s.turn = 0;
        s.tab = "interview";
        return;
      }
      if (action === "method") {
        s.method = v.method;
        s.message = t("Method applied to the interview.", "Metodología aplicada a la entrevista.");
        return;
      }
      if (action === "answer") {
        const values = phases(s.method).map((_phase, index) => v["phase" + index]?.trim() || "");
        if (values.some((x) => !x))
          throw Error(
            t("Complete all response phases.", "Completa todas las fases de la respuesta."),
          );
        const answer = values.map((x, i) => phases(s.method)[i] + ": " + x).join("\n"),
          evidence = /métr|metric|result|eval|prueba|test|%|\d/.test(answer);
        s.answers.push({
          question: question(s),
          answer,
          evidence,
          feedback: evidence
            ? t(
                "Evidence identified. Add context about your personal contribution.",
                "Se identifican evidencias. Añade contexto sobre tu contribución personal.",
              )
            : t(
                "Explain a measurable result and how it was checked.",
                "Explica un resultado medible y cómo lo comprobaste.",
              ),
        });
        s.turn++;
        if (s.turn >= 6) {
          s.finished = true;
          s.tab = "roadmap";
        } else
          s.message = t(
            "Response saved. The next question uses your profile.",
            "Respuesta guardada. La siguiente pregunta utiliza tu perfil.",
          );
        return;
      }
      if (action === "finish") {
        s.finished = true;
        s.tab = "roadmap";
        return;
      }
      if (action === "export") {
        u.download("interview-session.json", report(s), "application/json");
        return;
      }
      if (action === "cv-export") {
        u.download("candidate-profile.txt", s.role + "\n" + s.city + " · " + s.mode + "\n" + s.cv);
        return;
      }
      if (action === "pdf") {
        const w = window.open("", "_blank");
        if (!w)
          throw Error(
            t(
              "Allow the print window to save the PDF.",
              "Permite la ventana de impresión para guardar el PDF.",
            ),
          );
        w.document.title = "Interview report";
        w.document.head.innerHTML =
          '<meta charset="utf-8"><style>body{font:16px/1.6 sans-serif;margin:40px}pre{white-space:pre-wrap}</style>';
        w.document.body.innerHTML =
          "<h1>" +
          e(s.role) +
          "</h1><pre>" +
          e(s.answers.map((x) => x.question + "\n" + x.answer + "\n" + x.feedback).join("\n\n")) +
          "</pre>";
        w.print();
      }
    },
  };
}
