import type { DemoFactory, DemoState, DemoUI } from "../core/types";
import { ui } from "../core/ui";
import recorded from "./experiments.json";

const figures = import.meta.glob<string>("./figures/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});
const figureUrl = (name: string) => figures[`./figures/${name}`] ?? "";

interface Experiment {
  id: number;
  name: string;
  report: string;
  noise: string;
  training?: string;
  saliency?: string;
  channels?: number[][];
}

interface State extends DemoState {
  experiment: string;
  noise: string;
  channel: string;
}

const experiments = recorded as Experiment[];

function plot(values: number[] | undefined, u: DemoUI): string {
  if (!values?.length) return "";
  const lo = Math.min(...values),
    hi = Math.max(...values),
    points = values
      .map(
        (v, i) =>
          ((i / (values.length - 1)) * 700).toFixed(1) +
          "," +
          (110 - ((v - lo) / (hi - lo || 1)) * 95).toFixed(1),
      )
      .join(" ");
  return (
    '<svg class="poc-chart" viewBox="0 0 700 130" role="img" aria-label="' +
    u.t("Recorded signal segment", "Segmento de señal registrado") +
    '"><polyline points="' +
    points +
    '" fill="none" stroke="#288e9a" stroke-width="2"/></svg>'
  );
}

const demo: DemoFactory<State> = () => ({
  basis: "source",
  title: () => ui.t("Marine signal research", "Investigación de señales marinas"),
  init: () => ({ tab: "experiment", experiment: "0", noise: "0.0", channel: "0", message: "" }),
  tabs: () => [
    ["experiment", ui.t("Experiment & noise", "Experimento y ruido")],
    ["report", ui.t("Classification report", "Informe de clasificación")],
    ["saliency", ui.t("Saliency & training", "Saliencia y entrenamiento")],
    ["pipeline", ui.t("Processing pipeline", "Pipeline de procesamiento")],
  ],
  render(s, u) {
    const { t, e, field: f, select: sel, button: b, notice: n } = u,
      data = experiments,
      x = data[Number(s.experiment)];
    if (!x)
      return n(
        t("No experiment artifacts available.", "No hay artefactos de experimento disponibles."),
      );
    const rows = [
      ...x.noise.matchAll(/Ruido=([\d.]+).*?Acc:\s*([\d.]+)%.*?BalAcc:\s*([\d.]+)/g),
    ].map((m) => [m[1], m[2] + "%", m[3]]);
    const recorded = x.report.match(/Accuracy:\s*([\d.]+)%/);
    const metrics =
      '<div class="wb-metrics">' +
      u.metric(
        t("Recorded test accuracy", "Acierto registrado en prueba"),
        recorded ? recorded[1] + "%" : "—",
        "chart",
        "teal",
      ) +
      u.metric(
        t("Saved noise cases", "Casos de ruido guardados"),
        rows.length,
        "activity",
        "blue",
      ) +
      u.metric(
        t("Recorded channels", "Canales registrados"),
        x.channels?.length || 0,
        "route",
        "accent",
      ) +
      "</div>";
    if (s.tab === "pipeline") {
      const steps = [
        ["Load", "Read flattened CSV matrices; pad variable columns", "file"],
        ["Normalise", "Per-column min–max with epsilon", "activity"],
        ["Split", "Train / test split", "route"],
        ["CNN", "Conv1D(64) → pooling → Conv1D(64) → pooling → Dense(128) → softmax", "code"],
        ["Evaluate", "Loss, accuracy, confusion matrix, balanced accuracy", "chart"],
        ["Explain", "Gradient-based saliency map", "search"],
      ];
      return (
        metrics +
        u.panel(
          t("From sensor data to explanation", "De los datos del sensor a la explicación"),
          t(
            "The processing stages found in the supplied code",
            "Las etapas de procesamiento del código aportado",
          ),
          '<div class="wb-stepper">' +
            steps
              .map(
                ([stage, description, icon]) =>
                  '<div class="wb-step is-done"><span>' +
                  u.icon(icon) +
                  "</span><div><strong>" +
                  stage +
                  "</strong><small>" +
                  description +
                  "</small></div></div>",
              )
              .join("") +
            "</div>" +
            n(
              t(
                "This browser replays saved experiment artifacts. It does not train or run the CNN.",
                "El navegador reproduce artefactos guardados del experimento. No entrena ni ejecuta la CNN.",
              ),
            ),
          "route",
          "blue",
        )
      );
    }
    if (s.tab === "report")
      return (
        metrics +
        u.panel(
          t("Original classification report", "Informe original de clasificación"),
          x.name,
          '<pre class="wb-report">' +
            e(x.report) +
            "</pre>" +
            b(
              t("Download recorded report", "Descargar informe registrado"),
              "export",
              "poc-secondary",
            ),
          "file",
          "blue",
        )
      );
    if (s.tab === "saliency")
      return (
        metrics +
        n(
          t(
            "These images come from the project output files; class 0 is shown as saved.",
            "Estas imágenes proceden de los resultados del proyecto; se muestra la clase 0 guardada.",
          ),
        ) +
        '<div class="wb-grid">' +
        u.panel(
          t("What influenced the model", "Qué influyó en el modelo"),
          t("Saved saliency map · class 0", "Mapa de saliencia guardado · clase 0"),
          x.saliency
            ? '<figure><img class="wb-research-image" src="' +
                e(figureUrl(x.saliency)) +
                '" alt="' +
                t("Saved saliency plot for class 0", "Gráfico guardado de saliencia de clase 0") +
                '"></figure>'
            : n(t("No saved saliency plot.", "No hay gráfico de saliencia guardado.")),
          "search",
          "amber",
        ) +
        u.panel(
          t("How the model learned", "Cómo aprendió el modelo"),
          t(
            "Original training and validation curves",
            "Curvas originales de entrenamiento y validación",
          ),
          x.training
            ? '<figure><img class="wb-research-image" src="' +
                e(figureUrl(x.training)) +
                '" alt="' +
                t("Saved training curves", "Curvas de entrenamiento guardadas") +
                '"></figure>'
            : n(t("No saved training curves.", "No hay curvas de entrenamiento guardadas.")),
          "chart",
          "teal",
        ) +
        "</div>"
      );
    const selected = rows.find((r) => Number(r[0]) === Number(s.noise));
    const controls =
      f(
        t("Experiment", "Experimento"),
        sel(
          "experiment",
          data.map((item, index) => [String(index), item.name]),
          s.experiment,
        ),
      ) +
      f(
        t("Noise level", "Nivel de ruido"),
        sel(
          "noise",
          rows.map((r) => r[0]),
          s.noise,
        ),
      ) +
      f(t("Channel", "Canal"), sel("channel", ["0", "1", "2", "3", "4", "5"], s.channel)) +
      b(t("Load recorded results", "Cargar resultados registrados"), "load") +
      (selected
        ? '<div class="wb-result-banner"><strong>' +
          selected[1] +
          "</strong><p>" +
          t("Recorded accuracy at noise level ", "Acierto registrado con ruido ") +
          e(s.noise) +
          " · " +
          t("balanced accuracy: ", "acierto equilibrado: ") +
          selected[2] +
          "</p></div>"
        : "");
    return (
      metrics +
      '<div class="wb-grid">' +
      u.panel(
        t("Explore an experiment", "Explora un experimento"),
        t(
          "Choose the saved run, noise level and channel",
          "Elige la ejecución guardada, el nivel de ruido y el canal",
        ),
        controls,
        "activity",
        "blue",
      ) +
      u.panel(
        t("Noise robustness results", "Resultados frente al ruido"),
        t(
          "Measured values from the saved evaluation reports",
          "Valores medidos en los informes de evaluación guardados",
        ),
        u.table(["Noise", "Accuracy", "Balanced accuracy"], rows) +
          n(
            t(
              "Numeric results are read from saved reports, not generated. They may differ from the separate binary experiment described in the portfolio.",
              "Los resultados numéricos se leen de informes guardados, no se generan. Pueden diferir del experimento binario independiente descrito en el portfolio.",
            ),
          ),
        "chart",
        "teal",
      ) +
      "</div>" +
      (x.channels?.length
        ? u.panel(
            t("Recorded sensor segment", "Segmento de sensor registrado"),
            t("Source CSV data · channel ", "Datos del CSV original · canal ") + e(s.channel),
            plot(x.channels[Number(s.channel)] || x.channels[0], u),
            "activity",
            "accent",
          )
        : "")
    );
  },
  action(s, a, v, u) {
    if (a === "load") {
      s.experiment = v.experiment;
      s.noise = v.noise;
      s.channel = v.channel;
      s.message = u.t("Recorded experiment loaded.", "Experimento registrado cargado.");
    }
    if (a === "export") {
      const x = experiments[Number(s.experiment)];
      u.download("experiment-report.txt", x.report + "\n\n" + x.noise);
    }
  },
});

export default demo;
