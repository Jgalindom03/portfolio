import type { DemoFactory, DemoState } from "../core/types";
import { ui } from "../core/ui";
import { chat, type ChatMessage } from "../shared/chat";

const { t } = ui;

interface Request {
  day: string;
  time: string;
  guests: string;
  issue: string;
}

interface Booking extends Request {
  id: string;
  task: string;
  cancelled: boolean;
}

interface State extends DemoState, Request {
  task: string;
  stage: number;
  turns: ChatMessage[];
  bookings: Booking[];
  pending?: Request;
}

const demo: DemoFactory<State> = () => ({
  basis: "cv",
  title: () => t("Voice operations studio", "Estudio de operaciones por voz"),
  init: () => ({
    tab: "conversation",
    task: "Appointment",
    stage: 0,
    turns: [],
    bookings: [],
    day: "Tuesday",
    time: "10:30",
    guests: "2",
    issue: "Revisión del vehículo",
    message: "",
  }),
  tabs: () => [
    ["conversation", t("Call walkthrough", "Recorrido de llamada")],
    ["calendar", t("Calendar & reservations", "Agenda y reservas")],
    ["trace", t("Workflow execution", "Ejecución del flujo")],
  ],
  render(s, u) {
    const { field: f, select: sel, input: i, button: b, notice: n } = u;
    const active = s.bookings.filter((x) => !x.cancelled).length;
    const metrics =
      '<div class="wb-metrics">' +
      u.metric(t("Active reservations", "Reservas activas"), active, "calendar", "teal") +
      u.metric(
        t("Conversation turns", "Turnos de conversación"),
        s.turns.length,
        "message",
        "blue",
      ) +
      u.metric(
        t("Call status", "Estado de llamada"),
        s.stage === 5
          ? t("Completed", "Completada")
          : s.stage
            ? t("In progress", "En curso")
            : t("Ready", "Preparada"),
        "phone",
        "amber",
      ) +
      "</div>";
    const steps = [
      t("Listen & identify", "Escuchar e identificar"),
      t("Collect details", "Recoger datos"),
      t("Check availability", "Consultar agenda"),
      t("Confirm request", "Confirmar solicitud"),
      t("Update calendar", "Actualizar agenda"),
    ];
    const flow =
      '<div class="wb-stepper">' +
      steps
        .map(
          (label, index) =>
            '<div class="wb-step ' +
            (index < s.stage ? "is-done" : index === s.stage ? "is-active" : "") +
            '"><span>' +
            u.icon(index < s.stage ? "check" : "route") +
            "</span><div><strong>" +
            label +
            "</strong><small>" +
            t(
              index < s.stage ? "Completed" : index === s.stage ? "Current step" : "Waiting",
              index < s.stage ? "Completado" : index === s.stage ? "Paso actual" : "En espera",
            ) +
            "</small></div></div>",
        )
        .join("") +
      "</div>";
    if (s.tab === "calendar")
      return (
        metrics +
        u.panel(
          t("Your sample calendar", "Tu agenda de muestra"),
          t(
            "Confirmed slots and cancellation management",
            "Huecos confirmados y gestión de cancelaciones",
          ),
          (s.bookings.length
            ? u.table(
                ["ID", t("Service", "Servicio"), t("Slot", "Hueco"), t("Status", "Estado")],
                s.bookings.map((x) => [
                  x.id,
                  x.task,
                  x.day + " " + x.time,
                  x.cancelled ? t("Cancelled", "Cancelada") : t("Confirmed", "Confirmada"),
                ]),
              )
            : '<div class="wb-empty">' +
              u.icon("calendar") +
              "<strong>" +
              t("The calendar is ready", "La agenda está preparada") +
              "</strong><p>" +
              t(
                "Complete a call to see its reservation here.",
                "Completa una llamada para ver su reserva aquí.",
              ) +
              "</p></div>") +
            f(t("Reservation ID", "ID de reserva"), i("cancelId", "")) +
            b(t("Cancel reservation", "Cancelar reserva"), "cancel", "poc-secondary"),
          "calendar",
          "teal",
        )
      );
    if (s.tab === "trace")
      return (
        metrics +
        u.panel(
          t("The workflow behind the call", "El flujo detrás de la llamada"),
          "n8n · Vapi · ElevenLabs",
          flow +
            n(
              t(
                "Tool transitions are simulated. No microphone or telephony session starts.",
                "Se simulan las transiciones de herramientas. No se inicia el micrófono ni una sesión telefónica.",
              ),
            ) +
            b(t("Export execution", "Exportar ejecución"), "export", "poc-secondary"),
          "route",
          "blue",
        )
      );
    const conversation =
      f(
        t("Use case", "Caso de uso"),
        sel("task", ["Appointment", "Workshop", "Restaurant", "Information"], s.task),
      ) +
      b(t("Start new call", "Iniciar nueva llamada"), "start") +
      (s.turns.length
        ? chat(s.turns)
        : '<div class="wb-empty">' +
          u.icon("phone") +
          "<strong>" +
          t("Ready to answer", "Preparado para atender") +
          "</strong><p>" +
          t(
            "Choose a service and start a call to follow the conversation.",
            "Elige un servicio e inicia una llamada para seguir la conversación.",
          ) +
          "</p></div>");
    const booking =
      f(t("Day", "Día"), sel("day", ["Tuesday", "Thursday", "Friday"], s.day)) +
      f(t("Time", "Hora"), sel("time", ["10:30", "12:00", "18:00"], s.time)) +
      f(
        t("Guests / party size", "Comensales"),
        i("guests", s.guests, "number", 'min="1" max="8"'),
      ) +
      f(t("Service request / question", "Servicio o consulta"), i("issue", s.issue)) +
      n(
        t(
          "Tuesday 12:00 is already occupied. Restaurant capacity: 6 guests per slot.",
          "El martes a las 12:00 ya está ocupado. Capacidad del restaurante: 6 personas por turno.",
        ),
      ) +
      b(
        s.stage < 3
          ? t("Continue call", "Continuar llamada")
          : t("Confirm request", "Confirmar solicitud"),
        "next",
      ) +
      (s.stage === 3
        ? b(
            t("Decline / choose another slot", "Rechazar / elegir otro hueco"),
            "decline",
            "poc-secondary",
          )
        : "");
    return (
      metrics +
      '<div class="wb-grid">' +
      u.panel(
        t("Live conversation", "Conversación en curso"),
        t("A service request, one turn at a time", "Una solicitud de servicio, turno a turno"),
        conversation,
        "phone",
        "teal",
      ) +
      u.panel(
        t("Reservation details", "Datos de la reserva"),
        t(
          "Availability is checked before confirmation",
          "La disponibilidad se comprueba antes de confirmar",
        ),
        booking,
        "calendar",
        "amber",
      ) +
      "</div>"
    );
  },

  action(s, a, v, u) {
    if (a === "start") {
      Object.assign(s, {
        task: v.task,
        stage: 1,
        turns: [
          {
            role: "assistant",
            text: t("Hello. What can I help you with?", "Hola. ¿En qué puedo ayudarte?"),
          },
        ],
        day: v.day,
        time: v.time,
        guests: v.guests,
        issue: v.issue,
        message: "",
      });
      return;
    }
    if (a === "next") {
      if (!s.stage) throw Error(t("Start the call first.", "Inicia primero la llamada."));
      Object.assign(s, { day: v.day, time: v.time, guests: v.guests, issue: v.issue });
      if (s.stage === 1) {
        s.turns.push(
          { role: "user", text: s.task + " · " + s.issue },
          {
            role: "assistant",
            text:
              s.task === "Information"
                ? t(
                    "Saturday opening hours are 10:00–14:00 in this sample.",
                    "El horario de muestra del sábado es de 10:00 a 14:00.",
                  )
                : t("Which day and time would you prefer?", "¿Qué día y hora prefieres?"),
          },
        );
        s.stage = s.task === "Information" ? 5 : 2;
        return;
      }
      if (s.stage === 2) {
        if (
          s.task === "Restaurant" &&
          (!Number.isInteger(Number(s.guests)) || Number(s.guests) < 1 || Number(s.guests) > 6)
        )
          throw Error(
            t(
              "Party size exceeds sample capacity (1–6).",
              "El grupo supera la capacidad de muestra (1–6).",
            ),
          );
        const occupied =
          (s.day === "Tuesday" && s.time === "12:00") ||
          s.bookings.some((x) => !x.cancelled && x.day === s.day && x.time === s.time);
        s.turns.push({ role: "user", text: s.day + " · " + s.time });
        if (occupied) {
          s.turns.push({
            role: "assistant",
            text: t(
              "That slot is occupied. Please choose another time.",
              "Ese hueco está ocupado. Elige otro horario.",
            ),
          });
          s.message = t(
            "Availability conflict; nothing booked.",
            "Conflicto de disponibilidad; no se ha reservado.",
          );
          return;
        }
        s.turns.push({
          role: "assistant",
          text: t(
            "The slot is available. Do you confirm?",
            "El hueco está disponible. ¿Confirmas?",
          ),
        });
        s.pending = { day: s.day, time: s.time, guests: s.guests, issue: s.issue };
        s.stage = 3;
        return;
      }
      if (s.stage === 3) {
        const pending = s.pending;
        const requestKeys = ["day", "time", "guests", "issue"] as const;
        if (!pending || requestKeys.some((key) => pending[key] !== s[key])) {
          s.stage = 2;
          s.message = t(
            "The request changed. Recheck availability before confirming.",
            "La solicitud ha cambiado. Consulta la disponibilidad antes de confirmar.",
          );
          return;
        }
        const id = "DEMO-" + String(s.bookings.length + 1).padStart(3, "0");
        s.bookings.push({
          id,
          task: s.task,
          day: s.day,
          time: s.time,
          guests: s.guests,
          issue: s.issue,
          cancelled: false,
        });
        s.turns.push(
          { role: "user", text: t("Yes, confirm.", "Sí, confirmo.") },
          {
            role: "assistant",
            text:
              t("Your demo reservation is confirmed: ", "Tu reserva de muestra está confirmada: ") +
              id,
          },
        );
        s.stage = 5;
        s.message = t("Sample calendar updated.", "Agenda de muestra actualizada.");
        return;
      }
      s.message = t(
        "This call is complete. Start another call.",
        "Esta llamada ha terminado. Inicia otra llamada.",
      );
    }
    if (a === "decline") {
      s.stage = 2;
      s.turns.push({ role: "user", text: t("I prefer another time.", "Prefiero otro horario.") });
    }
    if (a === "cancel") {
      const b = s.bookings.find((x) => x.id === v.cancelId);
      if (!b) throw Error(t("Reservation not found.", "Reserva no encontrada."));
      b.cancelled = true;
      s.message = t("Reservation cancelled locally.", "Reserva cancelada localmente.");
    }
    if (a === "export")
      u.download("voice-workflow.json", JSON.stringify(s, null, 2), "application/json");
  },
});

export default demo;
