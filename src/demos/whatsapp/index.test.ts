import { expect, it } from "vitest";
import { ui } from "../core/ui";
import whatsapp from "./index";

it("routes messages through DB, RAG and the domain guard without generic-word matches", () => {
  const demo = whatsapp();
  const state = demo.init();

  demo.action(state, "example:password", {}, ui);
  expect(state.trace.at(-1)?.route).toBe("DB");
  demo.action(state, "example:geo", {}, ui);
  expect(state.trace.at(-1)?.route).toBe("RAG");
  demo.action(state, "example:outside", {}, ui);
  expect(state.trace.at(-1)?.route).toBe("Domain guard");

  demo.action(state, "approve", { review: "Reviewed response" }, ui);
  demo.action(state, "example:outside", {}, ui);
  expect(state.trace.at(-1)?.route).toBe("DB");
});
