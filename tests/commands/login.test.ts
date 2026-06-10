import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../src/config.js", () => ({
  writeAuth: vi.fn(),
  clearAuth: vi.fn(),
  readAuth: vi.fn().mockReturnValue(null),
}));

import { writeAuth } from "../../src/config.js";

// Test login.ts business logic via pure functions
describe("logout", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("calls clearAuth", async () => {
    const { doLogout } = await import("../../src/commands/login.js");
    doLogout();
    const { clearAuth } = await import("../../src/config.js");
    expect(clearAuth).toHaveBeenCalled();
  });
});
