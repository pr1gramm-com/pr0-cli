import { describe, it, expect, vi, beforeEach } from "vitest";
import { Pr0Client } from "../src/client.js";
import type { AuthConfig } from "../src/types.js";

const mockAuth: AuthConfig = {
  pp: "test-pp", me: "test-me", csrf: "test-csrf",
  user: { name: "t", identifier: "i", mark: 0, score: 0 },
  fetchedAt: "", validUntil: "",
};

describe("Pr0Client", () => {
  let client: Pr0Client;

  beforeEach(() => {
    vi.restoreAllMocks();
    client = new Pr0Client(mockAuth);
  });

  describe("validate", () => {
    it("returns true on 200", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true, status: 200,
        json: async () => ({ name: "t", score: 0 }),
      } as Response);
      await expect(client.validate()).resolves.toBe(true);
    });

    it("returns false on 403", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false, status: 403,
        json: async () => ({}),
      } as Response);
      await expect(client.validate()).resolves.toBe(false);
    });
  });

  describe("whoami", () => {
    it("returns user info", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true, status: 200,
        json: async () => ({ name: "t", score: 0 }),
      } as Response);
      const u = await client.whoami();
      expect(u.name).toBe("t");
    });
  });

  describe("req GET", () => {
    it("sends Cookie header", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true, status: 200,
        json: async () => ({ items: [] }),
      } as Response);

      await client.req("GET", "/items/get?flags=3");
      const call = (global.fetch as any).mock.calls[0];
      expect(call[1].headers.Cookie).toContain("pp=test-pp");
      expect(call[1].headers.Cookie).toContain("me=test-me");
    });
  });

  describe("req POST", () => {
    it("sends Cookie + X-XSRF-Token + url-encoded body", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true, status: 200,
        json: async () => ({}),
      } as Response);

      await client.req("POST", "/items/vote", { id: "123", vote: "1" });

      const call = (global.fetch as any).mock.calls[0];
      expect(call[1].headers["X-XSRF-Token"]).toBe("test-csrf");
      expect(call[1].headers["Content-Type"]).toBe("application/x-www-form-urlencoded");
    });

    it("does NOT send X-XSRF-Token for GET", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true, status: 200,
        json: async () => ({}),
      } as Response);
      await client.req("GET", "/items/get");
      const call = (global.fetch as any).mock.calls[0];
      expect(call[1].headers).not.toHaveProperty("X-XSRF-Token");
    });
  });

  describe("error handling", () => {
    it("throws ApiError on non-ok", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false, status: 409,
        json: async () => ({ error: "conflict", msg: "duplikat" }),
      } as Response);
      await expect(client.req("POST", "/comments/post", {})).rejects.toThrow("duplikat");
    });
  });
});
