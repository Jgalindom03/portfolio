import { expect, it } from "vitest";
import { ui } from "../core/ui";
import knowledgeRag from "./index";

it("stops answering from documents once the collection is cleared", async () => {
  const demo = knowledgeRag();
  const state = demo.init();

  await demo.action(state, "ask", { question: "solicitudes acceso recurso" }, ui);
  expect(state.reply?.sources.length).toBeGreaterThan(0);

  await demo.action(state, "clear", {}, ui);
  await demo.action(state, "ask", { question: "solicitudes acceso recurso" }, ui);
  expect(state.reply?.sources).toHaveLength(0);
  expect(state.reply?.answer).toMatch(/do not contain/);
});
