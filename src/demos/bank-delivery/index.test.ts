import { expect, it } from "vitest";
import { ui } from "../core/ui";
import bankDelivery from "./index";

it("requires every dependency before release and reopening one invalidates it", () => {
  const demo = bankDelivery();
  const state = demo.init();

  expect(() => demo.action(state, "release", {}, ui)).toThrow();
  for (let gate = 0; gate < 6; gate++) demo.action(state, `gate:${gate}`, {}, ui);
  demo.action(state, "release", {}, ui);
  expect(state.deployed).toBe(true);

  demo.action(state, "gate:2", {}, ui);
  expect(state.deployed).toBe(false);
});
