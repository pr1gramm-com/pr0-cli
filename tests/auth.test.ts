import { describe, it, expect, vi, beforeEach } from "vitest";
import { validateSession, extractCsrfFromMe, buildAuthConfig, findCdpPorts } from "../src/auth.js";
import type { UserMeResponse } from "../src/types.js";

describe("extractCsrfFromMe", () => {
  it("extracts pp field from url-encoded me cookie", () => {
    const me = '%7B%22pp%22%3A%22d9d139a2%22%7D'; // {"pp":"d9d139a2"}
    expect(extractCsrfFromMe(me)).toBe("d9d139a2");
  });

  it("throws if pp field missing", () => {
    const me = '%7B%22n%22%3A%22test%22%7D'; // {"n":"test"}
    expect(() => extractCsrfFromMe(me)).toThrow("kein pp-Feld");
  });
});

describe("validateSession", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns UserMeResponse on 200", async () => {
    const mockUser: UserMeResponse = {
      name: "test", registered: 1, identifier: "abc", mark: 1, score: 100,
      banInfo: { banned: false, bannedUntil: null },
      subscribedUntil: 0, avatar: null, ts: 1, cache: null, rt: 0, qc: 0,
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true, status: 200,
      json: async () => mockUser,
    } as Response);

    const result = await validateSession("pp=x; me=y");
    expect(result.name).toBe("test");
    expect(result.score).toBe(100);
  });

  it("throws AuthError on 403", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false, status: 403,
      json: async () => ({ error: "forbidden", msg: "Nicht eingeloggt" }),
    } as Response);

    await expect(validateSession("pp=x; me=y")).rejects.toThrow("Nicht eingeloggt");
  });
});

describe("findCdpPorts", () => {
  it("returns standard CDP ports", () => {
    const ports = findCdpPorts();
    expect(ports).toContain(9222);
    expect(ports).toContain(9223);
    expect(ports).toContain(9224);
  });
});

describe("buildAuthConfig", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("builds auth config from valid pp+me", async () => {
    const mockUser: UserMeResponse = {
      name: "willy", registered: 1, identifier: "abc123", mark: 2, score: 500,
      banInfo: { banned: false, bannedUntil: null },
      subscribedUntil: 9999, avatar: null, ts: 1, cache: null, rt: 0, qc: 0,
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true, status: 200,
      json: async () => mockUser,
    } as Response);

    const meEncoded = '%7B%22pp%22%3A%22xyz123%22%2C%22n%22%3A%22willy%22%7D';
    const cfg = await buildAuthConfig("pp-hash", meEncoded);

    expect(cfg.pp).toBe("pp-hash");
    expect(cfg.csrf).toBe("xyz123");
    expect(cfg.user.name).toBe("willy");
    expect(cfg.user.score).toBe(500);
  });
});
