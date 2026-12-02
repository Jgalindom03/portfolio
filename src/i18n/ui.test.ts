import { describe, expect, it } from "vitest";
import { dictionaries, format, getDictionary } from "./ui";

function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  return typeof value;
}

describe("format", () => {
  it("replaces named placeholders", () => {
    expect(format("Step {n} of {total}", { n: 2, total: 3 })).toBe("Step 2 of 3");
  });

  it("leaves unknown placeholders intact", () => {
    expect(format("{x}", {})).toBe("{x}");
  });
});

describe("dictionaries", () => {
  it("gives Spanish exactly the same keys, types and list lengths as English", () => {
    expect(shape(dictionaries.es)).toEqual(shape(dictionaries.en));
  });

  it("returns the dictionary of the requested locale", () => {
    expect(getDictionary("es").hero.title).toBe("Construyo sistemas de IA para el trabajo real.");
    expect(getDictionary("en").hero.title).toBe("I build AI systems for real work.");
  });
});
