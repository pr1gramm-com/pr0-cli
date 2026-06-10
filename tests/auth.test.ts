import { describe, it, expect, vi, beforeEach } from "vitest";
import { validateSession, extractNonceFromMe, buildAuthConfig, findCdpPorts } from "../src/auth.js";
import type { UserMeResponse } from "../src/types.js";

describe("extractNonceFromMe", () => {
  it("extracts first 16 chars of id field from url-encoded me cookie", () => {
    // {"id":"96a08d737318f0ff5938322d467b3781"}
    const me = '%7B%22id%22%3A%2296a08d737318f0ff5938322d467b3781%22%7D';
    expect(extractNonceFromMe(me)).toBe("96a08d737318f0ff");
  });

  it("throws if id field missing", () => {
    const me = '%7B%22n%22%3A%22test%22%7D'; // {"n":"test"}
    expect(() => extractNonceFromMe(me)).toThrow("kein gültiges id-Feld");
  });

  it("throws if id is too short", () => {
    const me = '%7B%22id%22%3A%22short%22%7D'; // {"id":"short"}
    expect(() => extractNonceFromMe(me)).toThrow("kein gültiges id-Feld");
  });
});

describe("validateSession", () => {
  beforeEach(() => { vi.restoreAllMocks(); });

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
    expect(findCdpPorts()).toContain(9222);
  });
});

describe("buildAuthConfig", () => {
  beforeEach(() => { vi.restoreAllMocks(); });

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

    // {"id":"96a08d737318f0ff5938322d467b3781"}
    const meEncoded = '%7B%22id%22%3A%2296a08d737318f0ff5938322d467b3781%22%2C%22n%22%3A%22willy%22%7D';
    const cfg = await buildAuthConfig("pp-hash", meEncoded);

    expect(cfg.pp).toBe("pp-hash");
    expect(cfg.nonce).toBe("96a08d737318f0ff");
    expect(cfg.user.name).toBe("willy");
    expect(cfg.user.score).toBe(500);
  });
});
