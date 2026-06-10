import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../src/config.js", () => ({
  clearAuth: vi.fn(),
  readAuth: vi.fn(),
}));

import { clearAuth } from "../../src/config.js";
import { doLogout } from "../../src/commands/login.js";

describe("logout", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("calls clearAuth", () => {
    doLogout();
    expect(clearAuth).toHaveBeenCalled();
  });
});
