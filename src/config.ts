import { existsSync, readFileSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import type { AuthConfig, Pr0Config } from "./types.js";

export function configDir(): string {
  if (process.env.PR0_CONFIG_HOME) return process.env.PR0_CONFIG_HOME;
  return join(homedir(), ".config", "pr0");
}

function ensureDir(): void {
  const dir = configDir();
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true, mode: 0o700 });
}

export function readAuth(): AuthConfig | null {
  const fp = join(configDir(), "auth.json");
  if (!existsSync(fp)) return null;
  return JSON.parse(readFileSync(fp, "utf-8")) as AuthConfig;
}

export function writeAuth(auth: AuthConfig): void {
  ensureDir();
  writeFileSync(join(configDir(), "auth.json"), JSON.stringify(auth, null, 2), {
    mode: 0o600,
    flag: "w",
  });
}

export function clearAuth(): void {
  const fp = join(configDir(), "auth.json");
  if (existsSync(fp)) rmSync(fp);
}

const DEFAULT_CONFIG: Pr0Config = {
  flags: 3,
  itemsPerPage: 20,
  output: "human",
  dateFormat: "relative",
};

export function readConfig(): Pr0Config {
  const fp = join(configDir(), "config.json");
  if (!existsSync(fp)) return { ...DEFAULT_CONFIG };
  return { ...DEFAULT_CONFIG, ...JSON.parse(readFileSync(fp, "utf-8")) };
}

export function writeConfig(config: Pr0Config): void {
  ensureDir();
  writeFileSync(join(configDir(), "config.json"), JSON.stringify(config, null, 2), {
    mode: 0o600,
    flag: "w",
  });
}
