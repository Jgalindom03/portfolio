import type { Locale } from "./index";

export { format } from "./format";

const en = {
  meta: {
    title: "Javier Galindo — AI Engineer & Builder",
    description:
      "AI engineer building generative AI, agent systems and cloud solutions from discovery to delivery.",
    ogTitle: "Javier Galindo — AI Engineer",
    ogDescription: "Generative AI, agent systems and end-to-end technical delivery.",
  },
  header: {
    skip: "Skip to content",
    homeLabel: "Javier Galindo, home",
    navLabel: "Main navigation",
    links: [
      {
        id: "profile",
        label: "Profile",
      },
      {
        id: "experience",
        label: "Experience",
      },
      {
        id: "work",
        label: "Selected work",
      },
      {
        id: "certifications",
        label: "Certifications",
      },
      {
        id: "toolkit",
        label: "Toolkit",
      },
    ],
    contact: "Contact",
    languageShort: "ES",
    languageLabel: "Cambiar idioma a español",
  },
  hero: {
    eyebrow: "AI engineer · Madrid, Spain",
    title: "I build AI systems for real work.",
    intro:
      "AI engineering, cloud delivery and agent systems—from the first question to a working product.",
    current: "Currently coordinating end-to-end GenAI delivery for an anonymized banking program.",
    primary: "Explore my work",
    secondary: "Get in touch",
    note: "Builder mindset. Production-aware engineering. Clear ownership.",
    footlineCounter: "01 / 04",
    footline: "A practice built around delivery",
    continueLabel: "Continue to profile",
  },
  trace: {
    label: "How I work",
    path: "DISCOVERY / DELIVERY",
    steps: [
      {
        number: "01",
        title: "Understand",
        note: "Start with the real need",
      },
      {
        number: "02",
        title: "Design",
        note: "Choose a useful path",
      },
      {
        number: "03",
        title: "Build",
        note: "Make it work end to end",
      },
      {
        number: "04",
        title: "Prove",
        note: "Evaluate before handoff",
      },
    ],
  },
  proof: {
    label: "Portfolio at a glance",
    employers: "employers",
    builds: "selected builds",
    credentials: "credentials & courses",
    explore: "Explore the work",
  },
  profile: {
    eyebrow: "Profile",
    title: "Technical depth, with delivery in view.",
    lead: "I connect product questions, AI engineering and delivery.",
    copy: "From multi-agent systems and RAG to cloud, security and cross-functional delivery.",
    pillars: [
      {
        title: "Build",
        body: "I prototype, integrate and shape agentic AI systems around real workflows.",
      },
      {
        title: "Evaluate",
        body: "I test response quality, prompt behavior and guardrails before solutions move forward.",
      },
      {
        title: "Deliver",
        body: "I coordinate business, architecture, security, DevOps and engineering around a shared plan.",
      },
    ],
  },
  experience: {
    eyebrow: "Experience",
    title: "Work that moves across teams and systems.",
    intro:
      "End-to-end coordination in banking, backed by hands-on applied AI delivery across three companies.",
    bank: {
      label: "Current focus · anonymized banking programme",
      title: "End-to-end GenAI delivery in a regulated environment.",
      copy: "I coordinate technical and functional work across business, architecture, security, DevOps and engineering. My scope includes cloud and identity dependencies, firewall and access requests, integrations, prompt and guardrail evaluation, issue resolution, planning and client-facing progress updates. The client and internal systems are not named here.",
      outcomeLabel: "What I bring",
      outcome:
        "A clear line from requirements and dependencies to testing, decisions and deployment readiness.",
    },
  },
  work: {
    eyebrow: "Selected work",
    title: "Systems built for real workflows.",
    intro:
      "Explore ten projects. Each demo reproduces its workflows with local services; reconstructions from the CV are identified.",
    filters: {
      label: "Filter projects",
      all: "All work",
      professional: "Professional",
      independent: "Independent & academic",
    },
    status: "{count} projects shown",
    types: {
      professional: "Professional work",
      independent: "Independent / academic",
    },
    tryDemo: "Try demo ↗",
    caseSummary: "Scope, approach & results",
    challenge: "Challenge",
    approach: "Approach",
    outcome: "Outcome",
    technology: "Technology",
  },
  walkthrough: {
    title: "Local walkthrough · synthetic example",
    offline: "No API",
    stagesLabel: "Workflow stages",
    next: "Next step",
    progress: "Step {n} / {total}",
    initialStatus: "{n} / {total}",
    status: "Step {n} of {total}: {stage}. {copy}",
  },
  artwork: {
    demo: "LOCAL DEMO · SAMPLE DATA",
    accessible: "Static illustrative interface for {title}. Synthetic content; no live service.",
    genericDemo: "LOCAL DEMO",
    genericWorkflow: "WORKFLOW",
    labels: {
      router: "Request router",
      voice: "Voice booking",
      chat: "WhatsApp support",
      ticket: "Case review",
      interview: "Interview practice",
      knowledge: "Knowledge search",
      signal: "Signal diagnosis",
    },
    views: {
      router: {
        kicker: "INCOMING REQUEST",
        request: "Similar question · new context",
        orchestrator: "Orchestrator",
        specialist: "Specialist",
        evidence: "Evidence",
        footnote: "Route selected · review before answer",
      },
      voice: {
        title: "Appointment request",
        subtitle: "Voice assistant · sample",
        slot: "Tuesday · 10:30",
        status: "Ready for confirmation",
      },
      chat: {
        incoming: "Could I book a service?",
        reply: "Of course. Which day works for you?",
        footer: "Human handoff available",
      },
      ticket: {
        kicker: "SAMPLE CASE",
        title: "Access issue",
        priority: "Review",
        history: "Past resolution",
        guide: "Guide match",
        footnote: "Draft reply · human approval",
      },
      interview: {
        progress: "QUESTION 02 / 06",
        question: "How would you evaluate an AI workflow?",
        answer: "Your answer appears here…",
        practice: "Practice",
        feedback: "Feedback",
        next: "Next",
      },
      knowledge: {
        search: "Search a policy or procedure…",
        kicker: "GROUNDED ANSWER",
        answer: "Based on the operations guide…",
        source: "Operations guide · section 4",
      },
      signal: {
        kicker: "MACHINE SIGNAL",
        pattern: "Pattern detected",
        window: "Signal window highlighted",
      },
    },
  },
  agentMap: {
    label:
      "Conceptual diagram: similar requests pass through an orchestrator to five specialized agents, then through evaluation.",
    caption: "Conceptual architecture · anonymized",
    source: "Similar requests",
    specialist: "Specialist",
    output: "Evaluation & answer",
  },
  voice: {
    heading: "A scripted look at the voice workflows",
    intro:
      "Select a use case. The dialogue is prerecorded synthetic copy—no microphone, phone call, Vapi session or token use.",
    noAudio: "Text-only walkthrough",
    caller: "Caller",
    assistant: "Assistant",
    offline: "Offline demo",
  },
  message: {
    title: "Service desk",
  },
  results: {
    eyebrow: "Measured result",
    title: "A result with its context.",
    copy: "Binary test experiment · 400 examples · static results from the project report.",
    note: "Not a claim about every fault type or a deployed diagnostic product.",
    baseline: "Clean test set",
    noisy: "Noise level 0.05",
    accuracyLabel: "Accuracy on test set",
    aria: "{label}: {baseline} 98.75 percent; {noisy} 98.25 percent.",
    reported: "Reported accuracy",
    testResults: "Test results",
    footnote: "Binary classification · 400 held-out samples",
  },
  certifications: {
    eyebrow: "Certifications",
    title: "Credentials you can verify.",
    intro:
      "Eight public Credly credentials. Open any badge to see its issuer and verification details.",
    verify: "Verify on Credly",
    profileLabel: "View all badges on Credly",
    additionalTitle: "Courses and certificates",
    additionalIntro: "Additional certificates listed in my CV.",
  },
  toolkit: {
    eyebrow: "Toolkit",
    title: "Tools I reach for.",
    intro: "The tools behind the work: models, retrieval, cloud, data and delivery.",
  },
  education: {
    eyebrow: "Foundation",
    title: "Computer Engineering, built on practice.",
    degree: "BSc in Computer Engineering",
    university: "Universidad Nebrija",
    period: "2021 — 2025",
    languagesTitle: "Languages",
    languages: [
      {
        name: "Spanish",
        level: "Native",
      },
      {
        name: "English",
        level: "Full professional proficiency",
      },
    ],
  },
  contact: {
    eyebrow: "Contact",
    title: "Good work starts with a conversation.",
    copy: "I’m interested in ambitious technical teams, hard problems and work that makes a difference to the people using it.",
    email: "Email Javier",
    linkedin: "LinkedIn profile",
    confidentiality:
      "Client work is described anonymously. Interactive examples use synthetic data and fixed scripts; they do not contact an AI, voice, WhatsApp or business API.",
  },
  footer: {
    note: "Designed and built by Javier Galindo · Static page, no tracking.",
    backTop: "Back to top",
    backTopLabel: "Back to top",
  },
  notFound: {
    metaTitle: "Page not found — Javier Galindo",
    title: "Page not found.",
    copy: "This page does not exist or has moved.",
    home: "Go to the portfolio",
  },
};

export type Dictionary = typeof en;

const es: Dictionary = {
  meta: {
    title: "Javier Galindo — Ingeniero de IA y builder",
    description:
      "Ingeniero de IA que construye soluciones de IA generativa, agentes y cloud desde la definición hasta la entrega.",
    ogTitle: "Javier Galindo — Ingeniero de IA",
    ogDescription: "IA generativa, sistemas de agentes y entrega técnica end to end.",
  },
  header: {
    skip: "Saltar al contenido",
    homeLabel: "Javier Galindo, inicio",
    navLabel: "Navegación principal",
    links: [
      {
        id: "profile",
        label: "Perfil",
      },
      {
        id: "experience",
        label: "Experiencia",
      },
      {
        id: "work",
        label: "Proyectos",
      },
      {
        id: "certifications",
        label: "Certificaciones",
      },
      {
        id: "toolkit",
        label: "Tecnologías",
      },
    ],
    contact: "Contacto",
    languageShort: "EN",
    languageLabel: "Switch language to English",
  },
  hero: {
    eyebrow: "Ingeniero de IA · Madrid, España",
    title: "Construyo sistemas de IA para el trabajo real.",
    intro:
      "Ingeniería de IA, entrega cloud y agentes: de la primera pregunta a un producto funcional.",
    current: "Ahora coordino la entrega end to end de GenAI en un programa bancario anonimizado.",
    primary: "Ver proyectos",
    secondary: "Hablemos",
    note: "Mentalidad builder. Ingeniería preparada para producción. Responsabilidad clara.",
    footlineCounter: "01 / 04",
    footline: "Una práctica orientada a la entrega",
    continueLabel: "Ir al perfil",
  },
  trace: {
    label: "Cómo trabajo",
    path: "DISCOVERY / DELIVERY",
    steps: [
      {
        number: "01",
        title: "Entender",
        note: "Partir de la necesidad real",
      },
      {
        number: "02",
        title: "Diseñar",
        note: "Elegir un camino útil",
      },
      {
        number: "03",
        title: "Construir",
        note: "Hacer que funcione de principio a fin",
      },
      {
        number: "04",
        title: "Validar",
        note: "Evaluar antes de entregar",
      },
    ],
  },
  proof: {
    label: "El portfolio en cifras",
    employers: "empresas",
    builds: "proyectos seleccionados",
    credentials: "credenciales y cursos",
    explore: "Ver trayectoria",
  },
  profile: {
    eyebrow: "Perfil",
    title: "Profundidad técnica con la entrega en mente.",
    lead: "Conecto producto, ingeniería de IA y entrega.",
    copy: "De sistemas multiagente y RAG a cloud, seguridad y coordinación multidisciplinar.",
    pillars: [
      {
        title: "Construir",
        body: "Prototipo, integro y diseño sistemas de IA agéntica alrededor de flujos reales.",
      },
      {
        title: "Evaluar",
        body: "Compruebo la calidad de respuesta, el comportamiento de prompts y los guardrails.",
      },
      {
        title: "Entregar",
        body: "Coordino negocio, arquitectura, seguridad, DevOps e ingeniería con un plan común.",
      },
    ],
  },
  experience: {
    eyebrow: "Experiencia",
    title: "Trabajo que conecta equipos y sistemas.",
    intro:
      "Coordinación end to end en banca, con experiencia práctica en IA aplicada en tres empresas.",
    bank: {
      label: "Foco actual · programa bancario anonimizado",
      title: "Entrega end to end de GenAI en un entorno regulado.",
      copy: "Coordino el trabajo técnico y funcional entre negocio, arquitectura, seguridad, DevOps e ingeniería. Mi alcance incluye dependencias cloud e identidad, solicitudes de red y acceso, integraciones, evaluación de prompts y guardrails, resolución de incidencias, planificación y comunicación de progreso con el cliente. Aquí no nombro al cliente ni a sus sistemas internos.",
      outcomeLabel: "Qué aporto",
      outcome:
        "Un hilo claro desde los requisitos y dependencias hasta las pruebas, decisiones y preparación del despliegue.",
    },
  },
  work: {
    eyebrow: "Proyectos seleccionados",
    title: "Sistemas construidos para flujos reales.",
    intro:
      "Explora diez proyectos. Cada demo reproduce sus recorridos con servicios locales; las reconstrucciones del CV están identificadas.",
    filters: {
      label: "Filtrar proyectos",
      all: "Todos",
      professional: "Profesionales",
      independent: "Personales y académicos",
    },
    status: "{count} proyectos visibles",
    types: {
      professional: "Trabajo profesional",
      independent: "Personal / académico",
    },
    tryDemo: "Probar demo ↗",
    caseSummary: "Alcance, enfoque y resultados",
    challenge: "Reto",
    approach: "Enfoque",
    outcome: "Resultado",
    technology: "Tecnologías",
  },
  walkthrough: {
    title: "Recorrido local · ejemplo sintético",
    offline: "Sin API",
    stagesLabel: "Etapas del flujo",
    next: "Siguiente paso",
    progress: "Paso {n} / {total}",
    initialStatus: "{n} / {total}",
    status: "Paso {n} de {total}: {stage}. {copy}",
  },
  artwork: {
    demo: "DEMO LOCAL · DATOS FICTICIOS",
    accessible: "Interfaz ilustrativa de {title}. Contenido sintético; sin servicios conectados.",
    genericDemo: "DEMO LOCAL",
    genericWorkflow: "FLUJO",
    labels: {
      router: "Enrutador de consultas",
      voice: "Citas por voz",
      chat: "Soporte por WhatsApp",
      ticket: "Revisión de caso",
      interview: "Práctica de entrevista",
      knowledge: "Búsqueda documental",
      signal: "Diagnóstico de señal",
    },
    views: {
      router: {
        kicker: "CONSULTA RECIBIDA",
        request: "Pregunta similar · otro contexto",
        orchestrator: "Orquestador",
        specialist: "Especialista",
        evidence: "Evidencia",
        footnote: "Ruta seleccionada · revisar respuesta",
      },
      voice: {
        title: "Solicitud de cita",
        subtitle: "Agente de voz · ejemplo",
        slot: "Martes · 10:30",
        status: "Pendiente de confirmar",
      },
      chat: {
        incoming: "¿Puedo pedir una cita?",
        reply: "Claro. ¿Qué día te viene bien?",
        footer: "Derivación a una persona disponible",
      },
      ticket: {
        kicker: "CASO DE EJEMPLO",
        title: "Problema de acceso",
        priority: "Revisar",
        history: "Resolución anterior",
        guide: "Guía relacionada",
        footnote: "Respuesta propuesta · aprobación humana",
      },
      interview: {
        progress: "PREGUNTA 02 / 06",
        question: "¿Cómo evaluarías un flujo de IA?",
        answer: "Tu respuesta aparecería aquí…",
        practice: "Práctica",
        feedback: "Feedback",
        next: "Siguiente",
      },
      knowledge: {
        search: "Buscar una política o procedimiento…",
        kicker: "RESPUESTA CON FUENTES",
        answer: "Según la guía operativa…",
        source: "Guía operativa · sección 4",
      },
      signal: {
        kicker: "SEÑAL DE MÁQUINA",
        pattern: "Patrón detectado",
        window: "Ventana de señal resaltada",
      },
    },
  },
  agentMap: {
    label:
      "Diagrama conceptual: las consultas parecidas pasan por un orquestador a cinco agentes especializados y después por una evaluación.",
    caption: "Arquitectura conceptual · anonimizada",
    source: "Consultas parecidas",
    specialist: "Agente especializado",
    output: "Evaluación y respuesta",
  },
  voice: {
    heading: "Así son los flujos de voz",
    intro:
      "Elige un caso. El diálogo es texto pregrabado con datos sintéticos: no usa micrófono, llamada telefónica, sesión Vapi ni tokens.",
    noAudio: "Recorrido solo en texto",
    caller: "Persona",
    assistant: "Asistente",
    offline: "Demo sin conexión",
  },
  message: {
    title: "Atención al cliente",
  },
  results: {
    eyebrow: "Resultado medido",
    title: "Un resultado con contexto.",
    copy: "Experimento de prueba binario · 400 ejemplos · resultados estáticos del proyecto.",
    note: "No es una afirmación sobre todos los tipos de fallo ni sobre un producto de diagnóstico desplegado.",
    baseline: "Conjunto de prueba sin ruido",
    noisy: "Nivel de ruido 0,05",
    accuracyLabel: "Acierto en prueba",
    aria: "{label}: {baseline} 98,75 por ciento; {noisy} 98,25 por ciento.",
    reported: "Acierto reportado",
    testResults: "Resultados de prueba",
    footnote: "Clasificación binaria · 400 muestras reservadas",
  },
  certifications: {
    eyebrow: "Certificaciones",
    title: "Credenciales verificables.",
    intro:
      "Ocho credenciales públicas de Credly. Abre cada badge para consultar el emisor y verificarlo.",
    verify: "Verificar en Credly",
    profileLabel: "Ver todos los badges en Credly",
    additionalTitle: "Cursos y certificados",
    additionalIntro: "Otros certificados que aparecen en mi CV.",
  },
  toolkit: {
    eyebrow: "Tecnologías",
    title: "Herramientas que utilizo.",
    intro:
      "Las herramientas detrás de los proyectos: modelos, recuperación, cloud, datos y entrega.",
  },
  education: {
    eyebrow: "Formación",
    title: "Ingeniería Informática, puesta en práctica.",
    degree: "Grado en Ingeniería Informática",
    university: "Universidad Nebrija",
    period: "2021 — 2025",
    languagesTitle: "Idiomas",
    languages: [
      {
        name: "Español",
        level: "Nativo",
      },
      {
        name: "Inglés",
        level: "Competencia profesional completa",
      },
    ],
  },
  contact: {
    eyebrow: "Contacto",
    title: "Un buen trabajo empieza conversando.",
    copy: "Me interesan los equipos técnicos ambiciosos, los problemas difíciles y el trabajo que mejora la experiencia de quien lo utiliza.",
    email: "Escribir a Javier",
    linkedin: "Perfil de LinkedIn",
    confidentiality:
      "El trabajo para clientes se describe de forma anónima. Los ejemplos interactivos usan datos sintéticos y guiones fijos; no contactan con APIs de IA, voz, WhatsApp o negocio.",
  },
  footer: {
    note: "Diseñado y construido por Javier Galindo · Página estática, sin seguimiento.",
    backTop: "Volver arriba",
    backTopLabel: "Volver arriba",
  },
  notFound: {
    metaTitle: "Página no encontrada — Javier Galindo",
    title: "Página no encontrada.",
    copy: "Esta página no existe o ha cambiado de dirección.",
    home: "Ir al portfolio",
  },
};

export const dictionaries: Record<Locale, Dictionary> = { en, es };

export function getDictionary(lang: Locale): Dictionary {
  return dictionaries[lang];
}
