import { describe, expect, it } from "vitest";
import { sortByOrder } from "./order";

describe("sortByOrder", () => {
  it("sorts entries by ascending order", () => {
    const entries = [
      { id: "b", order: 2 },
      { id: "a", order: 1 },
    ];
    expect(sortByOrder(entries, "projects").map((entry) => entry.id)).toEqual(["a", "b"]);
  });

  it("rejects two entries that share an order value", () => {
    const entries = [
      { id: "a", order: 1 },
      { id: "b", order: 1 },
    ];
    expect(() => sortByOrder(entries, "projects")).toThrow("Duplicate order 1 in projects: a, b");
  });
});
