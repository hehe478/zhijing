import { describe, expect, it } from "vitest";

import { resolveActiveProvider } from "../lib/providers";

describe("resolveActiveProvider", () => {
  it("defaults to the Tongyi API provider", () => {
    expect(resolveActiveProvider({}).id).toBe("tongyi-api");
  });

  it("selects the experimental Doubao web provider when requested", () => {
    expect(
      resolveActiveProvider({ PRIMARY_PROVIDER: "doubao-web-experimental" }).id
    ).toBe("doubao-web-experimental");
  });
});
