import { expect, it } from "vitest";
import { ui } from "../core/ui";
import interviewer from "./index";

it("validates every phase, keeps history and finishes after six responses", async () => {
  const demo = interviewer();
  const state = demo.init();

  await demo.action(
    state,
    "start",
    { cv: "Python RAG", role: "Engineer", salary: "30000", type: "Technical" },
    ui,
  );
  await expect(demo.action(state, "answer", { phase0: "Example" }, ui)).rejects.toThrow();

  const phases = {
    phase0: "Situation",
    phase1: "Task",
    phase2: "Test action",
    phase3: "Result 25%",
  };
  for (let turn = 0; turn < 6; turn++) await demo.action(state, "answer", phases, ui);

  expect(state.answers).toHaveLength(6);
  expect(state.finished).toBe(true);
  expect(state.tab).toBe("roadmap");
});
