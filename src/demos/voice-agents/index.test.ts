import { expect, it } from "vitest";
import { ui } from "../core/ui";
import voiceAgents from "./index";

it("rechecks changed slots and rejects conflicting voice reservations", () => {
  const demo = voiceAgents();
  const state = demo.init();
  const values = {
    task: "Appointment",
    day: "Tuesday",
    time: "18:00",
    guests: "2",
    issue: "Consultation",
  };

  demo.action(state, "start", values, ui);
  demo.action(state, "next", values, ui);
  demo.action(state, "next", values, ui);
  expect(state.stage).toBe(3);

  demo.action(state, "next", { ...values, time: "12:00" }, ui);
  expect(state.stage).toBe(2);
  expect(state.bookings).toHaveLength(0);

  demo.action(state, "next", { ...values, time: "12:00" }, ui);
  expect(state.stage).toBe(2);

  demo.action(state, "next", values, ui);
  demo.action(state, "next", values, ui);
  expect(state.bookings).toHaveLength(1);

  demo.action(state, "cancel", { cancelId: "DEMO-001" }, ui);
  expect(state.bookings[0]?.cancelled).toBe(true);
});
