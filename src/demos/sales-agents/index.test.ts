import { expect, it } from "vitest";
import { ui } from "../core/ui";
import salesAgents from "./index";

it("preserves checked appointment values and reuses lead ids", () => {
  const demo = salesAgents();
  const state = demo.init();
  const values = { kind: "Live video", day: "Thursday", time: "17:00" };

  demo.action(state, "availability", values, ui);
  expect(state.pending?.day).toBe("Thursday");
  expect(() => demo.action(state, "book", { ...values, time: "12:00" }, ui)).toThrow();

  demo.action(state, "book", values, ui);
  expect(state.slots).toHaveLength(1);
  demo.action(state, "availability", values, ui);
  expect(state.available).toBe(false);

  demo.action(
    state,
    "lead",
    { name: "Sample", email: "sample@example.invalid", channel: "Email" },
    ui,
  );
  const id = state.lead?.id;
  demo.action(
    state,
    "lead",
    { name: "Edited", email: "edited@example.invalid", channel: "Phone" },
    ui,
  );
  expect(state.lead?.id).toBe(id);
  expect(state.lead?.name).toBe("Edited");

  demo.action(state, "finance", { deposit: "4000", rate: "0", months: "24" }, ui);
  expect(state.finance?.monthly).toBe(20000 / 24);
});
