import { describe, it, expect, vi } from "vitest";
import { createCliContext } from "../../src/commands/_middleware.js";
import { readAuth } from "../../src/config.js";

vi.mock("../../src/config.js", () => ({
  readAuth: vi.fn(),
}));

describe("createCliContext", () => {
  it("throws if no auth config", () => {
    vi.mocked(readAuth).mockReturnValue(null);
    expect(() => createCliContext()).toThrow("Nicht eingeloggt");
  });

  it("returns Pr0Client instance", () => {
    vi.mocked(readAuth).mockReturnValue({
      pp: "x", me: "y", nonce: "z",
      user: { name: "u", identifier: "i", mark: 0, score: 0 },
      fetchedAt: "", validUntil: "",
    });
    const ctx = createCliContext();
    expect(ctx.client).toBeDefined();
    expect(ctx.auth.user.name).toBe("u");
  });
});
