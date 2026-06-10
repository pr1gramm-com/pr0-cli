import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { readAuth, writeAuth, readConfig, writeConfig, configDir, clearAuth } from "../src/config.js";
import type { AuthConfig, Pr0Config } from "../src/types.js";

describe("config module", () => {
  let tmp: string;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "pr0-test-"));
    process.env.PR0_CONFIG_HOME = tmp;
  });

  afterEach(() => {
    rmSync(tmp, { recursive: true, force: true });
    delete process.env.PR0_CONFIG_HOME;
  });

  describe("configDir", () => {
    it("uses PR0_CONFIG_HOME if set", () => {
      expect(configDir()).toBe(tmp);
    });

    it("defaults to ~/.config/pr0", () => {
      delete process.env.PR0_CONFIG_HOME;
      expect(configDir()).toContain(".config/pr0");
    });
  });

  describe("readAuth / writeAuth / clearAuth", () => {
    const auth: AuthConfig = {
      pp: "test-pp",
      me: "test-me",
      csrf: "test-csrf",
      user: { name: "test", identifier: "abc", mark: 1, score: 100 },
      fetchedAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + 86400000).toISOString(),
    };

    it("returns null if no auth file", () => {
      expect(readAuth()).toBeNull();
    });

    it("writes and reads auth", () => {
      writeAuth(auth);
      const read = readAuth();
      expect(read).not.toBeNull();
      expect(read!.pp).toBe("test-pp");
      expect(read!.user.name).toBe("test");
    });

    it("clears auth file", () => {
      writeAuth(auth);
      clearAuth();
      expect(readAuth()).toBeNull();
    });
  });

  describe("readConfig / writeConfig", () => {
    const cfg: Pr0Config = {
      flags: 3,
      itemsPerPage: 20,
      output: "human",
      dateFormat: "relative",
    };

    it("returns default config if no config file", () => {
      const c = readConfig();
      expect(c.flags).toBe(3);
      expect(c.itemsPerPage).toBe(20);
      expect(c.output).toBe("human");
    });

    it("writes and reads config", () => {
      writeConfig(cfg);
      const c = readConfig();
      expect(c.flags).toBe(3);
      expect(c.itemsPerPage).toBe(20);
    });
  });
});
