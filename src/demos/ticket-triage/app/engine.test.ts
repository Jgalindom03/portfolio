import { expect, it } from "vitest";
import { initialData, plan } from "./engine";

it("answers account recovery with support guidance and no service calls", () => {
  const data = initialData();
  const ticket = data.tickets.find((item) => item.scenario === "known");
  expect(ticket).toBeDefined();

  const result = plan(ticket!, data.history);

  expect(result.response).toMatch(/He olvidado mi contraseña/);
  expect(result.response).toMatch(/no compartas tu contraseña/);
  expect(result.apiCalls).toHaveLength(0);
  expect(result.needsHuman).toBe(false);
});
