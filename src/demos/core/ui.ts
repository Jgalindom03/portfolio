import { readFile } from "./files";
import { t } from "./locale";
import type { DemoState } from "./types";

type Tone = "accent" | "blue" | "teal" | "amber";

const entities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const e = (value: unknown): string =>
  String(value ?? "").replace(/[&<>"']/g, (character) => entities[character] ?? character);

const iconPaths: Record<string, string> = {
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 21v-3a7 7 0 0 1 14 0v3"/>',
  users:
    '<circle cx="9" cy="8" r="3"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M17 5a3 3 0 0 1 0 6m1 4a5 5 0 0 1 4 5"/>',
  briefcase:
    '<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V4h8v3M3 12a20 20 0 0 0 18 0M10 13h4"/>',
  message:
    '<path d="M21 12a8 8 0 0 1-8 8H7l-5 2 2-6a8 8 0 0 1-1-4V8a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6zM8 9h8M8 13h5"/>',
  file: '<path d="M14 2H5v20h14V7zM14 2v5h5M8 12h8M8 16h6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  chart: '<path d="M3 3v18h18M7 16v-4M12 16V7M17 16v-7"/>',
  layers: '<path d="m12 2 10 6-10 6L2 8zM2 12l10 6 10-6M2 16l10 6 10-6"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M3 15v6h18v-6"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  book: '<path d="M12 5C8 2 4 2 2 3v16c4-1 7 0 10 2 3-2 6-3 10-2V3c-3-1-6 0-10 2v16"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
  spark: '<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',
  download: '<path d="M12 3v13m-5-5 5 5 5-5M3 16v5h18v-5"/>',
  phone: '<path d="m5 2 4 5-3 3c2 4 4 6 8 8l3-3 5 4c-2 5-6 4-11 1C5 16 0 8 5 2z"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="17" rx="3"/><path d="M3 10h18M7 2v6M17 2v6M7 14h3M14 14h3M7 18h3"/>',
  database:
    '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 4 18 4 18 0V5M3 12c0 4 18 4 18 0"/>',
  route:
    '<circle cx="5" cy="5" r="3"/><circle cx="19" cy="19" r="3"/><path d="M8 5h9a4 4 0 0 1 0 8H7a4 4 0 0 0 0 8h9"/>',
  shield: '<path d="m12 2 9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6zM8 12l3 3 5-6"/>',
  key: '<circle cx="8" cy="8" r="5"/><path d="m12 12 9 9M15 15l3-3M18 18l3-3"/>',
  cloud: '<path d="M6 19h12a5 5 0 0 0 0-10 7 7 0 0 0-13-1 6 6 0 0 0 1 11z"/>',
  code: '<path d="m8 5-6 7 6 7m8-14 6 7-6 7m-2-16-4 18"/>',
  activity: '<path d="M2 12h4l3-9 6 18 3-9h4"/>',
  car: '<path d="m5 7 2-4h10l2 4 3 3v8H2v-8zM5 7h14M2 13h20M5 18v3M19 18v3M5 10h2M17 10h2"/>',
  pin: '<path d="M20 9c0 6-8 13-8 13S4 15 4 9a8 8 0 1 1 16 0z"/><circle cx="12" cy="9" r="3"/>',
  wallet: '<path d="M3 6V4l15-2v4M3 6h18v15H3zM21 11h-7v5h7"/>',
  video: '<rect x="2" y="5" width="13" height="14" rx="3"/><path d="m15 9 7-4v14l-7-4"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
};

const icon = (name: string): string =>
  '<svg class="wb-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
  (iconPaths[name] || iconPaths.layers) +
  "</svg>";

const metric = (label: string, value: string | number, name = "activity", tone: Tone = "accent") =>
  '<article class="wb-metric wb-tone-' +
  e(tone) +
  '"><span class="wb-metric-icon">' +
  icon(name) +
  '</span><div><span class="wb-metric-label">' +
  e(label) +
  '</span><strong class="wb-metric-value">' +
  e(value) +
  "</strong></div></article>";

const panel = (
  title: string,
  subtitle: string,
  body: string,
  name = "layers",
  tone: Tone = "accent",
) =>
  '<section class="wb-panel wb-tone-' +
  e(tone) +
  '"><header class="wb-panel-head"><span class="wb-panel-symbol">' +
  icon(name) +
  '</span><div><h3 class="wb-panel-title">' +
  e(title) +
  "</h3>" +
  (subtitle ? "<p>" + e(subtitle) + "</p>" : "") +
  '</div></header><div class="wb-panel-body">' +
  body +
  "</div></section>";

const actionIcons: Record<string, string> = {
  start: "arrow",
  run: "spark",
  load: "upload",
  upload: "upload",
  ingest: "layers",
  ask: "search",
  send: "message",
  chat: "message",
  next: "arrow",
  approve: "check",
  book: "calendar",
  availability: "calendar",
  export: "download",
  "cv-export": "download",
  pdf: "download",
  finance: "wallet",
  configure: "layers",
  offer: "file",
  lead: "user",
  trade: "car",
  reset: "route",
  evaluate: "check",
  release: "shield",
  diagnose: "activity",
};

const button = (label: string, action: string, tone = "") => {
  const actionIcon = actionIcons[action];
  return (
    '<button type="button" class="poc-button ' +
    tone +
    '" data-action="' +
    e(action) +
    '">' +
    (actionIcon ? icon(actionIcon) : "") +
    e(label) +
    "</button>"
  );
};

const field = (label: string, control: string) =>
  '<label class="poc-field"><span>' + e(label) + "</span>" + control + "</label>";

const input = (name: string, value: string | number = "", type = "text", attrs = "") =>
  '<input name="' + e(name) + '" type="' + type + '" value="' + e(value) + '" ' + attrs + ">";

const area = (name: string, value = "", rows = 4) =>
  '<textarea name="' + e(name) + '" rows="' + rows + '">' + e(value) + "</textarea>";

type Option = string | [value: string, label: string];

const select = (name: string, options: Option[], value: string) =>
  '<select name="' +
  e(name) +
  '">' +
  options
    .map((option) => {
      const [optionValue, label] = Array.isArray(option) ? option : [option, option];
      return (
        '<option value="' +
        e(optionValue) +
        '" ' +
        (String(optionValue) === String(value) ? "selected" : "") +
        ">" +
        e(label) +
        "</option>"
      );
    })
    .join("") +
  "</select>";

const notice = (text: string, kind = "") =>
  '<div class="wb-notice ' + kind + '">' + e(text) + "</div>";

const table = (headers: string[], rows: (string | number)[][]) =>
  '<div class="wb-table-wrap"><table><thead><tr>' +
  headers.map((header) => "<th>" + e(header) + "</th>").join("") +
  "</tr></thead><tbody>" +
  rows
    .map((row) => "<tr>" + row.map((cell) => "<td>" + e(cell) + "</td>").join("") + "</tr>")
    .join("") +
  "</tbody></table></div>";

const download = (name: string, text: string, type = "text/plain") => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const normalize = (text: string) => String(text).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const stopWords = [
  "que",
  "con",
  "para",
  "una",
  "del",
  "los",
  "las",
  "the",
  "and",
  "for",
  "como",
  "por",
  "puedo",
  "necesito",
  "quiero",
  "donde",
  "cual",
  "esta",
  "este",
  "tengo",
  "can",
  "could",
  "please",
  "how",
  "what",
  "with",
];

const words = (text: string) =>
  normalize(text)
    .match(/[a-z0-9]{3,}/g)
    ?.filter((word) => !stopWords.includes(word)) || [];

const score = (query: string, text: string) => {
  const queryWords = [...new Set(words(query))];
  const textWords = new Set(words(text));
  return queryWords.length
    ? queryWords.filter((word) => textWords.has(word)).length / queryWords.length
    : 0;
};

let repaintHandler: (state: DemoState) => boolean = () => false;

export function setRepaintHandler(handler: (state: DemoState) => boolean): void {
  repaintHandler = handler;
}

const repaint = (state: DemoState) => repaintHandler(state);

export const ui = {
  e,
  t,
  button,
  field,
  input,
  area,
  select,
  notice,
  table,
  download,
  normalize,
  score,
  words,
  readFile,
  icon,
  metric,
  panel,
  repaint,
};
