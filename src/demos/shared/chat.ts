import { ui } from "../core/ui";

const { e } = ui;

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export const chat = (messages: ChatMessage[]) =>
  '<div class="poc-chat">' +
  messages
    .map(
      (m) =>
        '<div class="poc-bubble ' +
        (m.role === "user" ? "poc-user" : "") +
        '">' +
        e(m.text) +
        "</div>",
    )
    .join("") +
  "</div>";
