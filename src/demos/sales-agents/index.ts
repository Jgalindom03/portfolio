import type { DemoFactory, DemoState } from "../core/types";
import { ui } from "../core/ui";
import type { ChatMessage } from "../shared/chat";

interface Appointment {
  kind: string;
  day: string;
  time: string;
}

interface Lead {
  id: string;
  name: string;
  email: string;
  channel: string;
  model: string;
  color: string;
  trim: string;
}

interface State extends DemoState {
  model: string;
  color: string;
  trim: string;
  city: string;
  lead: Lead | null;
  events: string[];
  slots: (Appointment & { id: string })[];
  offer: string | null;
  finance: { principal: number; months: number; monthly: number } | null;
  chat: ChatMessage[];
  nextTab: string;
  trade: { model: string; year: string; mileage: string } | null;
  pending?: Appointment;
  available?: boolean;
  dealers?: [name: string, city: string, distance: string][];
}

const demo: DemoFactory<State> = () => {
  const { t, e } = ui;
  const products = [
    { id: "A", name: "Model A · Urban", base: 24000, stock: 3, type: "Hybrid" },
    { id: "B", name: "Model B · Family", base: 32000, stock: 2, type: "Electric" },
    { id: "C", name: "Model C · Adventure", base: 38000, stock: 0, type: "Hybrid" },
  ];
  const init = (): State => ({
    tab: "conversation",
    model: "A",
    color: "Silver",
    trim: "Standard",
    city: "Madrid",
    lead: null,
    events: [],
    slots: [],
    offer: null,
    finance: null,
    chat: [],
    nextTab: "catalog",
    trade: null,
    message: "",
  });
  const price = (s: State) =>
    products.find((p) => p.id === s.model)!.base +
    (s.color === "Blue" ? 600 : 0) +
    (s.trim === "Premium" ? 2200 : 0);
  return {
    title: () => t("Multi-agent sales assistant", "Asistente comercial multiagente"),
    basis: "source",
    init,
    tabs: () => [
      ["conversation", t("Conversation", "Conversación")],
      ["catalog", t("Models & stock", "Modelos y stock")],
      ["configure", t("Configurator", "Configurador")],
      ["dealer", t("Dealer search", "Buscar concesionario")],
      ["offer", t("Offer & finance", "Oferta y financiación")],
      ["appointments", t("Test drive & video", "Prueba y videollamada")],
      ["trade", t("Trade-in request", "Solicitud de tasación")],
      ["lead", t("Lead & contact", "Lead y contacto")],
      ["trace", t("Agent activity", "Actividad de agentes")],
    ],
    render(s, u) {
      const { field: f, select: sel, input: i, button: b, notice: n } = u;
      const model = products.find((p) => p.id === s.model)!;
      const car = (id: string, color: string) => {
        const paint = color === "Blue" ? "#7d9ebc" : color === "White" ? "#dfe6e8" : "#97a9af";
        const outline =
          id === "A"
            ? "M26 65 48 44 102 38 137 58 190 65 201 83 20 83Z"
            : id === "B"
              ? "M23 66 45 39 111 36 151 58 190 64 202 85 18 85Z"
              : "M20 63 39 34 117 34 149 56 193 63 205 85 17 85Z";
        return (
          '<div class="wb-car"><svg viewBox="0 0 225 112" aria-hidden="true" focusable="false"><ellipse cx="112" cy="96" rx="94" ry="5" fill="#647d7b" opacity=".12"/><path d="' +
          outline +
          '" fill="' +
          paint +
          '" stroke="#536c77" stroke-width="2"/><path d="M53 45 97 42 128 59 43 59Z" fill="#eef7f7" stroke="#637c84" stroke-width="1.5"/><path d="M108 43 132 57" stroke="#536c77" stroke-width="2"/><path d="M24 74h15m142-1h16" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M106 66h10" stroke="#536c77" stroke-width="2" stroke-linecap="round"/><circle cx="58" cy="85" r="15" fill="#425560"/><circle cx="58" cy="85" r="8" fill="#c4d1d5"/><circle cx="169" cy="85" r="15" fill="#425560"/><circle cx="169" cy="85" r="8" fill="#c4d1d5"/></svg></div>'
        );
      };
      const metrics =
        '<div class="wb-metrics">' +
        u.metric(t("Selected model", "Modelo seleccionado"), s.model, "car", "blue") +
        u.metric(t("Appointments", "Citas registradas"), s.slots.length, "calendar", "teal") +
        u.metric(
          t("Lead profile", "Perfil de interés"),
          s.lead ? t("Captured", "Registrado") : t("Not created", "Sin crear"),
          "users",
          s.lead ? "teal" : "amber",
        ) +
        "</div>";
      if (s.tab === "conversation") {
        const thread =
          (s.chat.length
            ? '<div class="poc-chat">' +
              s.chat
                .map(
                  (m) =>
                    '<div class="poc-bubble ' +
                    (m.role === "user" ? "poc-user" : "") +
                    '">' +
                    e(m.text) +
                    "</div>",
                )
                .join("") +
              "</div>"
            : '<div class="wb-empty">' +
              u.icon("message") +
              "<strong>" +
              t("Your commercial assistant is ready", "Tu asistente comercial está preparado") +
              "</strong><p>" +
              t(
                "Ask about a model, a dealer, an offer or an appointment.",
                "Pregunta por un modelo, un concesionario, una oferta o una cita.",
              ) +
              "</p></div>") +
          f(t("Your request", "Tu consulta"), i("request", "")) +
          b(t("Send request", "Enviar consulta"), "chat") +
          b(
            t("Open suggested workspace", "Abrir pantalla sugerida"),
            "suggestion",
            "poc-secondary",
          );
        return (
          metrics +
          n(
            t(
              "Try: configure Model B in blue, find a dealer in Bilbao, request financing, a test drive or a trade-in. Local intent rules replace model decisions.",
              "Prueba: configurar el modelo B azul, buscar concesionario en Bilbao, pedir financiación, una prueba o una tasación. Reglas locales sustituyen las decisiones del modelo.",
            ),
          ) +
          '<div class="wb-grid">' +
          u.panel(
            t("Customer conversation", "Conversación comercial"),
            t(
              "The supervisor routes each request to the right specialist",
              "El supervisor dirige cada consulta al especialista adecuado",
            ),
            thread,
            "message",
            "teal",
          ) +
          u.panel(
            t("Current selection", "Selección actual"),
            t(
              "Configuration stays with the conversation",
              "La configuración acompaña a la conversación",
            ),
            car(s.model, s.color) +
              "<h4>" +
              e(model.name) +
              "</h4><p>" +
              e(s.color) +
              " · " +
              e(s.trim) +
              '</p><strong class="wb-price">' +
              price(s).toLocaleString() +
              " €</strong>",
            "car",
            "blue",
          ) +
          "</div>"
        );
      }
      if (s.tab === "trade")
        return (
          metrics +
          '<div class="wb-grid">' +
          u.panel(
            t("Trade-in details", "Datos para tasación"),
            t(
              "Capture the vehicle information for a reviewer",
              "Recoge los datos del vehículo para su revisión",
            ),
            f(
              t("Sample vehicle model", "Modelo del vehículo de muestra"),
              i("ownedModel", s.trade?.model || "Sample vehicle"),
            ) +
              f(
                t("Registration year", "Año de matriculación"),
                i("year", s.trade?.year || "2020", "number", 'min="1990" max="2026"'),
              ) +
              f(
                t("Mileage", "Kilometraje"),
                i("mileage", s.trade?.mileage || "60000", "number", 'min="0"'),
              ) +
              b(t("Prepare request", "Preparar solicitud"), "trade"),
            "car",
            "blue",
          ) +
          u.panel(
            t("Valuation request", "Solicitud de valoración"),
            t("A human reviewer provides the valuation", "Una persona aporta la valoración"),
            s.trade
              ? '<div class="wb-result-banner"><h4>' +
                  e(s.trade.model) +
                  "</h4><p>" +
                  e(s.trade.year) +
                  " · " +
                  e(s.trade.mileage) +
                  " km</p></div>" +
                  n(
                    t(
                      "Demo valuation request recorded. A reviewer must provide the valuation; no resale value is invented.",
                      "Solicitud de tasación de muestra registrada. Una persona debe aportar la valoración; no se inventa el precio de reventa.",
                    ),
                  )
              : '<div class="wb-empty">' +
                  u.icon("file") +
                  "<strong>" +
                  t("Ready for vehicle details", "Esperando los datos del vehículo") +
                  "</strong></div>",
            "file",
            "amber",
          ) +
          "</div>"
        );
      if (s.tab === "catalog")
        return (
          metrics +
          n(
            t(
              "Fictional catalogue. The source graph separates brand, product, stock, offer, financing, test drive, video and dealer specialists.",
              "Catálogo ficticio. El grafo separa especialistas de marca, producto, stock, oferta, financiación, prueba, vídeo y contacto.",
            ),
          ) +
          '<div class="wb-product-grid">' +
          products
            .map((p) =>
              u.panel(
                p.name,
                p.type,
                car(p.id, "Silver") +
                  '<strong class="wb-price">' +
                  p.base.toLocaleString() +
                  ' €</strong><p><span class="wb-inline-status wb-tone-' +
                  (p.stock ? "teal" : "amber") +
                  '">' +
                  u.icon(p.stock ? "check" : "car") +
                  " " +
                  p.stock +
                  " " +
                  t("in sample stock", "en stock de muestra") +
                  "</span></p>" +
                  b(t("Configure", "Configurar"), "choose:" + p.id),
                "car",
                p.id === "A" ? "blue" : p.id === "B" ? "teal" : "amber",
              ),
            )
            .join("") +
          "</div>"
        );
      if (s.tab === "configure")
        return (
          metrics +
          '<div class="wb-grid">' +
          u.panel(
            t("Build the configuration", "Prepara la configuración"),
            t("Model, colour and interior options", "Modelo, color y opciones de acabado"),
            f(
              t("Model", "Modelo"),
              sel(
                "model",
                products.map((p) => [p.id, p.name]),
                s.model,
              ),
            ) +
              f(t("Colour", "Color"), sel("color", ["Silver", "Blue", "White"], s.color)) +
              f(t("Interior / trim", "Acabado"), sel("trim", ["Standard", "Premium"], s.trim)) +
              b(t("Update configuration", "Actualizar configuración"), "configure"),
            "car",
            "blue",
          ) +
          u.panel(
            t("Your configured model", "Tu modelo configurado"),
            t(
              "A clear summary of the current selection",
              "Un resumen claro de la selección actual",
            ),
            car(s.model, s.color) +
              "<h4>" +
              e(model.name) +
              "</h4><p>" +
              e(s.color) +
              " · " +
              e(s.trim) +
              '</p><strong class="wb-price">' +
              price(s).toLocaleString() +
              " €</strong><p>" +
              t(
                "Illustrative price calculated from sample options.",
                "Precio ilustrativo calculado con opciones de muestra.",
              ) +
              "</p>",
            "check",
            "teal",
          ) +
          "</div>"
        );
      if (s.tab === "dealer")
        return (
          metrics +
          '<div class="wb-grid">' +
          u.panel(
            t("Find a location", "Encuentra un punto de atención"),
            t("Search the fictional dealer network", "Busca en la red ficticia de concesionarios"),
            f(t("City", "Ciudad"), sel("city", ["Madrid", "Valencia", "Bilbao"], s.city)) +
              b(t("Search locations", "Buscar ubicaciones"), "dealer"),
            "pin",
            "blue",
          ) +
          u.panel(
            t("Nearby sample locations", "Ubicaciones de muestra"),
            t(
              "Results are based on the selected city",
              "Los resultados corresponden a la ciudad elegida",
            ),
            s.dealers
              ? s.dealers
                  .map(
                    ([name, city, distance]) =>
                      '<article class="wb-card"><h4>' +
                      u.icon("pin") +
                      " " +
                      e(name) +
                      "</h4><p>" +
                      e(city) +
                      " · " +
                      e(distance) +
                      "</p></article>",
                  )
                  .join("")
              : '<div class="wb-empty">' +
                  u.icon("pin") +
                  "<strong>" +
                  t("Choose a city to see locations", "Elige una ciudad para ver ubicaciones") +
                  "</strong></div>",
            "pin",
            "teal",
          ) +
          "</div>"
        );
      if (s.tab === "offer")
        return (
          metrics +
          n(
            t(
              "All prices and terms are fictional demonstration inputs, not a financial quotation.",
              "Todos los precios y condiciones son datos ficticios de demostración, no una oferta financiera.",
            ),
          ) +
          '<div class="wb-grid">' +
          u.panel(
            t("Prepare a proposal", "Prepara una propuesta"),
            t(
              "Explore the sample financing inputs",
              "Explora las condiciones de financiación de muestra",
            ),
            f(t("Down payment (€)", "Entrada (€)"), i("deposit", "5000", "number", 'min="0"')) +
              f(
                t("Term (months)", "Plazo (meses)"),
                sel("months", ["24", "36", "48", "60"], "48"),
              ) +
              f(
                t("Illustrative annual rate (%)", "Tipo anual ilustrativo (%)"),
                i("rate", "5", "number", 'min="0" max="30" step=".1"'),
              ) +
              b(t("Calculate proposal", "Calcular propuesta"), "finance") +
              b(t("Generate stock offer", "Generar oferta de stock"), "offer", "poc-secondary"),
            "wallet",
            "blue",
          ) +
          u.panel(
            t("Proposal summary", "Resumen de la propuesta"),
            t(
              "Review before creating a contact request",
              "Revisa antes de crear una solicitud de contacto",
            ),
            (s.finance
              ? '<div class="wb-result-banner"><strong class="wb-price">' +
                s.finance.monthly.toFixed(2) +
                " € / " +
                t("month", "mes") +
                "</strong><p>" +
                s.finance.months +
                " " +
                t("months", "meses") +
                " · " +
                t("Principal: ", "Capital: ") +
                s.finance.principal.toFixed(2) +
                " €</p></div>"
              : '<div class="wb-empty">' +
                u.icon("wallet") +
                "<strong>" +
                t("A proposal will appear here", "La propuesta aparecerá aquí") +
                "</strong></div>") + (s.offer ? n(s.offer) : ""),
            "file",
            "teal",
          ) +
          "</div>"
        );
      if (s.tab === "appointments") {
        const controls =
          f(
            t("Appointment type", "Tipo de cita"),
            sel("kind", ["Test drive", "Live video"], s.pending?.kind || "Test drive"),
          ) +
          f(t("Day", "Día"), sel("day", ["Tuesday", "Thursday"], s.pending?.day || "Tuesday")) +
          f(
            t("Available time", "Horario"),
            sel("time", ["10:00", "12:00", "17:00"], s.pending?.time || "10:00"),
          ) +
          n(
            t(
              "Tuesday 12:00 is unavailable in the sample service.",
              "El martes a las 12:00 no está disponible en el servicio de muestra.",
            ),
          ) +
          b(t("Check availability", "Consultar disponibilidad"), "availability") +
          (s.available ? b(t("Confirm appointment", "Confirmar cita"), "book") : "");
        return (
          metrics +
          '<div class="wb-grid">' +
          u.panel(
            t("Schedule a visit", "Programa una visita"),
            t("Test drive or live video appointment", "Prueba de vehículo o videollamada"),
            controls,
            "calendar",
            "blue",
          ) +
          u.panel(
            t("Confirmed appointments", "Citas confirmadas"),
            t(
              "Only confirmed requests appear in the schedule",
              "Sólo las solicitudes confirmadas aparecen en la agenda",
            ),
            s.slots.length
              ? u.table(
                  ["ID", "Type", "Slot"],
                  s.slots.map((x) => [x.id, x.kind, x.day + " " + x.time]),
                )
              : '<div class="wb-empty">' +
                  u.icon("calendar") +
                  "<strong>" +
                  t("Your schedule is clear", "Tu agenda está libre") +
                  "</strong><p>" +
                  t(
                    "Check a slot and confirm it to add a visit.",
                    "Consulta un hueco y confírmalo para añadir una visita.",
                  ) +
                  "</p></div>",
            "check",
            "teal",
          ) +
          "</div>"
        );
      }
      if (s.tab === "lead")
        return (
          metrics +
          '<div class="wb-grid">' +
          u.panel(
            t("Contact preferences", "Preferencias de contacto"),
            t(
              "Capture or update the same lead profile",
              "Crea o actualiza el mismo perfil de interés",
            ),
            f(
              t("Sample contact name", "Nombre de contacto de muestra"),
              i("name", s.lead?.name || "Demo visitor"),
            ) +
              f(
                t("Sample email", "Correo de muestra"),
                i("email", s.lead?.email || "visitor@example.invalid", "email"),
              ) +
              f(
                t("Contact preference", "Preferencia de contacto"),
                sel("channel", ["Email", "Phone", "Dealer visit"], s.lead?.channel || "Email"),
              ) +
              b(
                s.lead
                  ? t("Update existing lead", "Actualizar lead existente")
                  : t("Prepare lead", "Preparar lead"),
                "lead",
              ) +
              b(t("Export proposal", "Exportar propuesta"), "export", "poc-secondary"),
            "users",
            "blue",
          ) +
          u.panel(
            t("Lead summary", "Resumen de interés"),
            t(
              "Configuration and contact stay connected",
              "La configuración y el contacto permanecen vinculados",
            ),
            s.lead
              ? '<div class="wb-result-banner"><span class="wb-inline-status wb-tone-teal">' +
                  u.icon("check") +
                  " " +
                  e(s.lead.id) +
                  "</span><h4>" +
                  e(s.lead.name) +
                  "</h4><p>" +
                  e(s.lead.channel) +
                  "</p></div>" +
                  car(s.lead.model, s.lead.color) +
                  "<p>" +
                  e(s.lead.model) +
                  " · " +
                  e(s.lead.color) +
                  " · " +
                  e(s.lead.trim) +
                  "</p>"
              : '<div class="wb-empty">' +
                  u.icon("users") +
                  "<strong>" +
                  t("No contact request yet", "Todavía no hay solicitud de contacto") +
                  "</strong></div>",
            "file",
            "teal",
          ) +
          "</div>"
        );
      return (
        metrics +
        u.panel(
          t("Specialist activity timeline", "Actividad de los especialistas"),
          t(
            "Every tool action is recorded in this session",
            "Cada acción de herramienta queda registrada en esta sesión",
          ),
          s.events.length
            ? '<div class="wb-stepper">' +
                s.events
                  .map(
                    (event) =>
                      '<div class="wb-step is-done"><span>' +
                      u.icon("route") +
                      "</span><div><p>" +
                      e(event) +
                      "</p></div></div>",
                  )
                  .join("") +
                "</div>"
            : '<div class="wb-empty">' +
                u.icon("activity") +
                "<strong>" +
                t(
                  "The next action starts the timeline",
                  "La siguiente acción inicia la actividad",
                ) +
                "</strong></div>",
          "activity",
          "blue",
        )
      );
    },

    action(s, a, v, u) {
      const log = (agent: string, tool: string) => s.events.push(agent + " → " + tool);
      if (a === "chat") {
        const q = v.request.trim(),
          norm = u.normalize(q);
        if (!q) throw Error(t("Write a request.", "Escribe una consulta."));
        let reply,
          next = "catalog";
        if (/video|videollam/.test(norm)) {
          next = "appointments";
          s.pending = { kind: "Live video", day: "Tuesday", time: "10:00" };
          reply = t(
            "Let's check the live video calendar before confirming.",
            "Consultemos la agenda de videollamadas antes de confirmar.",
          );
        } else if (/prueba|test drive/.test(norm)) {
          next = "appointments";
          reply = t(
            "Choose a slot for a test drive; availability must be checked.",
            "Elige un hueco para la prueba; debemos comprobar la disponibilidad.",
          );
        } else if (/financ|cuota|monthly/.test(norm)) {
          next = "offer";
          reply = t(
            "I need a down payment and term to prepare the sample financing proposal.",
            "Necesito entrada y plazo para preparar la propuesta de financiación de muestra.",
          );
        } else if (/tasacion|trade|usado/.test(norm)) {
          next = "trade";
          reply = t(
            "Share the vehicle model, year and mileage for a valuation request.",
            "Indica el modelo, año y kilometraje para solicitar una tasación.",
          );
        } else if (/conces|dealer|ubicacion/.test(norm)) {
          next = "dealer";
          s.city = /bilbao/.test(norm) ? "Bilbao" : /valencia/.test(norm) ? "Valencia" : "Madrid";
          reply =
            t("I will search the sample dealer network in ", "Buscaré en la red de muestra de ") +
            s.city +
            ".";
        } else if (/model|modelo|configur|azul|blue/.test(norm)) {
          next = "configure";
          if (/model[o]? b/.test(norm)) s.model = "B";
          else if (/model[o]? c/.test(norm)) s.model = "C";
          if (/azul|blue/.test(norm)) s.color = "Blue";
          reply = t(
            "The configuration has been updated. Review trim and options.",
            "La configuración se ha actualizado. Revisa el acabado y las opciones.",
          );
        } else if (/stock|oferta|offer/.test(norm)) {
          next = "offer";
          reply = t(
            "I can check sample stock and prepare an offer for the current configuration.",
            "Puedo consultar stock de muestra y preparar una oferta de la configuración actual.",
          );
        } else
          reply = t(
            "I can help with models, configuration, stock, dealers, financing, test drives, video calls and trade-in requests.",
            "Puedo ayudarte con modelos, configuración, stock, concesionarios, financiación, pruebas, videollamadas y tasación.",
          );
        s.chat.push({ role: "user", text: q }, { role: "assistant", text: reply });
        s.nextTab = next;
        log("Supervisor", "route → " + next);
        return;
      }
      if (a === "suggestion") {
        s.tab = s.nextTab;
        return;
      }
      if (a === "trade") {
        if (
          !v.ownedModel.trim() ||
          Number(v.year) < 1990 ||
          Number(v.year) > 2026 ||
          Number(v.mileage) < 0
        )
          throw Error(t("Review the vehicle details.", "Revisa los datos del vehículo."));
        s.trade = { model: v.ownedModel, year: v.year, mileage: v.mileage };
        log("Trade-in specialist", "register trade-in request");
        return;
      }
      if (a.startsWith("choose:")) {
        s.model = a.slice(7);
        s.tab = "configure";
        log("Product specialist", "get_all_available_models → " + s.model);
        return;
      }
      if (a === "configure") {
        s.model = v.model;
        s.color = v.color;
        s.trim = v.trim;
        s.offer = null;
        s.finance = null;
        log("Product specialist", "update_vehicle_info / colors / upholstery");
        s.message = t("Configuration updated.", "Configuración actualizada.");
        return;
      }
      if (a === "dealer") {
        s.city = v.city;
        s.dealers = [
          ["Demo Center 01", s.city, "2.4 km"],
          ["Demo Center 02", s.city, "6.8 km"],
        ];
        log("Dealer specialist", "search_dealers / get_points_of_sale");
        return;
      }
      if (a === "finance") {
        const deposit = Number(v.deposit),
          rate = Number(v.rate) / 1200,
          months = Number(v.months),
          principal = price(s) - deposit;
        if (
          !Number.isFinite(principal) ||
          principal <= 0 ||
          deposit < 0 ||
          !Number.isFinite(rate) ||
          rate < 0 ||
          rate > 0.025
        )
          throw Error(t("Review the deposit and rate.", "Revisa la entrada y el tipo de interés."));
        s.finance = {
          principal,
          months,
          monthly: rate
            ? (principal * rate) / (1 - Math.pow(1 + rate, -months))
            : principal / months,
        };
        log("Finance specialist", "calculate financing · local service response");
        return;
      }
      if (a === "offer") {
        const p = products.find((x) => x.id === s.model)!;
        if (!p.stock) {
          s.offer = t(
            "No stock for this model. Choose another configuration.",
            "No hay stock para este modelo. Elige otra configuración.",
          );
          log("Offer specialist", "check_stock → unavailable");
          return;
        }
        s.offer =
          t("Sample offer prepared: ", "Oferta de muestra preparada: ") +
          price(s).toLocaleString() +
          " € · " +
          s.color +
          " · " +
          s.trim;
        log("Offer specialist", "check_stock → generate_offer");
        return;
      }
      if (a === "availability") {
        s.available =
          !(v.day === "Tuesday" && v.time === "12:00") &&
          !s.slots.some((x) => x.day === v.day && x.time === v.time);
        s.pending = { kind: v.kind, day: v.day, time: v.time };
        s.message = s.available
          ? t(
              "Slot available. Confirmation required.",
              "Hueco disponible. Se necesita confirmación.",
            )
          : t("Slot unavailable. Choose another.", "Hueco no disponible. Elige otro.");
        log(v.kind + " specialist", "check available slots");
        return;
      }
      if (a === "book") {
        if (!s.available || !s.pending)
          throw Error(t("Check availability first.", "Consulta primero la disponibilidad."));
        if (v.day !== s.pending.day || v.time !== s.pending.time || v.kind !== s.pending.kind)
          throw Error(
            t(
              "The selection changed. Check availability again.",
              "La selección ha cambiado. Consulta otra vez la disponibilidad.",
            ),
          );
        s.slots.push({ ...s.pending, id: "APPT-" + (s.slots.length + 1) });
        s.available = false;
        log("Appointment specialist", "register appointment event");
        s.message = t("Demo appointment created.", "Cita de muestra creada.");
        return;
      }
      if (a === "lead") {
        if (!v.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email))
          throw Error(
            t(
              "Enter a sample name and valid email format.",
              "Introduce un nombre de muestra y un formato de correo válido.",
            ),
          );
        s.lead = {
          id: s.lead?.id || "LEAD-DEMO-001",
          name: v.name,
          email: v.email,
          channel: v.channel,
          model: s.model,
          color: s.color,
          trim: s.trim,
        };
        log(
          "Lead specialist",
          s.events.some((x) => x.includes("create_lead")) ? "modify_lead" : "create_lead",
        );
        s.message = t("Lead stored only in this session.", "Lead guardado sólo en esta sesión.");
      }
      if (a === "export")
        u.download(
          "sales-proposal.json",
          JSON.stringify(
            {
              configuration: { model: s.model, color: s.color, trim: s.trim },
              offer: s.offer,
              finance: s.finance,
              lead: s.lead,
              appointments: s.slots,
            },
            null,
            2,
          ),
          "application/json",
        );
    },
  };
};

export default demo;
