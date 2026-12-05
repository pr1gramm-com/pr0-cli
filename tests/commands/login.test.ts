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

describe("status", () => {
  it("flags a session the server rejects", async () => {
    const { readAuth } = await import("../../src/config.js");
    const { doStatus } = await import("../../src/commands/login.js");
    vi.mocked(readAuth).mockReturnValue({
      pp: "p", me: "m", nonce: "n",
      user: { name: "u", identifier: "i", mark: 0, score: 0 },
      fetchedAt: "", validUntil: new Date(Date.now() + 864e6).toISOString(),
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 403 })));
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await doStatus();
    expect(log.mock.calls.flat().join(" ")).toContain("Server lehnt die Session ab");
    expect(process.exitCode).toBe(1);
    process.exitCode = 0;
  });
});
