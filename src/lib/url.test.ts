import { describe, expect, it } from "vitest";
import { localeHref, withBase } from "./url";

describe("withBase", () => {
  it("returns the site root for an empty path", () => {
    expect(withBase("")).toBe("/portfolio/");
  });

  it("joins absolute-looking paths without duplicating slashes", () => {
    expect(withBase("/demos/tickets/")).toBe("/portfolio/demos/tickets/");
  });
});

describe("localeHref", () => {
  it("keeps English at the site root", () => {
    expect(localeHref("en")).toBe("/portfolio/");
  });

  it("prefixes Spanish routes with es/", () => {
    expect(localeHref("es")).toBe("/portfolio/es/");
  });
});
