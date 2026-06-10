import { describe, it, expect, vi, beforeEach } from "vitest";
import { Pr0Client } from "../src/client.js";
import type { AuthConfig } from "../src/types.js";

const mockAuth: AuthConfig = {
  pp: "test-pp", me: "test-me", nonce: "test-nonce-12345",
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
    it("sends Cookie + _nonce + url-encoded body", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true, status: 200,
        json: async () => ({}),
      } as Response);

      await client.req("POST", "/items/vote", { id: "123", vote: "1" });

      const call = (global.fetch as any).mock.calls[0];
      expect(call[1].method).toBe("POST");
      expect(call[1].headers["Content-Type"]).toBe("application/x-www-form-urlencoded");
      const body = new URLSearchParams(call[1].body);
      expect(body.get("_nonce")).toBe("test-nonce-12345");
      expect(body.get("id")).toBe("123");
      expect(body.get("vote")).toBe("1");
    });

    it("does NOT send X-XSRF-Token header", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true, status: 200,
        json: async () => ({}),
      } as Response);

      await client.req("POST", "/items/vote", { id: "123", vote: "1" });
      const call = (global.fetch as any).mock.calls[0];
      expect(call[1].headers).not.toHaveProperty("X-XSRF-Token");
    });

    it("adds _nonce even when no body params", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true, status: 200,
        json: async () => ({}),
      } as Response);

      await client.req("POST", "/items/fav", { id: "123" });
      const call = (global.fetch as any).mock.calls[0];
      const body = new URLSearchParams(call[1].body);
      expect(body.get("_nonce")).toBe("test-nonce-12345");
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
