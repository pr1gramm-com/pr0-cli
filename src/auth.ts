import type { AuthConfig, UserMeResponse } from "./types.js";
import { AuthError, InputError, NetworkError } from "./errors.js";

const CDP_PORTS = [9222, 9223, 9224];

export function findCdpPorts(): number[] {
  return CDP_PORTS;
}

export function extractNonceFromMe(meCookie: string): string {
  const decoded = decodeURIComponent(meCookie);
  const parsed = JSON.parse(decoded);
  if (!parsed.id || typeof parsed.id !== "string" || parsed.id.length < 16) {
    throw new InputError("me-Cookie enth\u00E4lt kein g\u00FCltiges id-Feld (CSRF-Nonce)");
  }
  return parsed.id.slice(0, 16);
}

export async function validateSession(cookieStr: string): Promise<UserMeResponse> {
  const res = await fetch("https://pr0gramm.com/api/user/me", {
    headers: { Cookie: cookieStr, "User-Agent": "pr0-cli/0.1" },
  });

  if (!res.ok) {
    if (res.status === 403) {
      const body = await res.json() as { error: string; msg: string };
      throw new AuthError(body.msg || "Session expired");
    }
    throw new NetworkError(`/user/me → ${res.status}`);
  }

  return (await res.json()) as UserMeResponse;
}

export interface CdpCookie {
  name: string;
  value: string;
  domain: string;
  httpOnly: boolean;
  expires?: number;
}

export async function fetchCookiesViaCdp(port: number, tabWsUrl: string): Promise<{ pp: string; me: string }> {
  const { WebSocket } = await import("ws");
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(tabWsUrl);
    const timer = setTimeout(() => {
      ws.close();
      reject(new NetworkError("CDP-Timeout nach 5s"));
    }, 5000);

    ws.on("open", () => {
      ws.send(JSON.stringify({
        id: 1,
        method: "Network.getCookies",
        params: { urls: ["https://pr0gramm.com/"] },
      }));
    });

    ws.on("message", (data: Buffer) => {
      clearTimeout(timer);
      try {
        const msg = JSON.parse(data.toString());
        const cookies = (msg.result?.cookies ?? []) as CdpCookie[];
        const pp = cookies.find((c: CdpCookie) => c.name === "pp");
        const me = cookies.find((c: CdpCookie) => c.name === "me");
        if (!pp || !me) {
          ws.close();
          reject(new AuthError("Keine pr0gramm-Cookies im Browser gefunden. Bitte auf pr0gramm.com einloggen."));
          return;
        }
        ws.close();
        resolve({ pp: pp.value, me: me.value });
      } catch (err) {
        ws.close();
        reject(err);
      }
    });

    ws.on("error", (err) => {
      clearTimeout(timer);
      reject(new NetworkError(`CDP-Fehler: ${err.message}`));
    });
  });
}

const BROWSE_SCRIPT = `
await page.goto("https://pr0gramm.com/");
const c = await page.evaluate(() => Object.fromEntries(document.cookie.split("; ").map(x => [x.slice(0, x.indexOf("=")), x.slice(x.indexOf("=") + 1)])));
await page.close();
return { pp: c.pp ?? null, me: c.me ?? null };
`;

// Reads the session from the user's real browser via the `browse` extension (no debug port, no restart).
export async function fetchCookiesViaBrowse(): Promise<{ pp: string; me: string }> {
  const { execFileSync } = await import("node:child_process");
  const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const dir = mkdtempSync(join(tmpdir(), "pr0-browse-"));
  const file = join(dir, "cookies.js");
  writeFileSync(file, BROWSE_SCRIPT);
  let out: string;
  try {
    out = execFileSync("browse", ["execute", "--file", file], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 30000 });
  } catch (err) {
    throw new NetworkError(`browse nicht erreichbar: ${(err as Error).message.split("\n")[0]}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const line = out.split("\n").find((l) => l.startsWith("{"));
  const parsed = line ? (JSON.parse(line) as { pp: string | null; me: string | null }) : null;
  if (!parsed?.pp || !parsed.me) throw new AuthError("Keine pr0gramm-Cookies im Browser gefunden. Bitte auf pr0gramm.com einloggen.");
  return { pp: parsed.pp, me: parsed.me };
}

export interface CdpTab {
  id: string;
  url: string;
  title: string;
  webSocketDebuggerUrl: string;
}

export async function findPr0Tab(port: number): Promise<CdpTab | null> {
  try {
    const res = await fetch(`http://localhost:${port}/json`);
    if (!res.ok) return null;
    const tabs = (await res.json()) as CdpTab[];
    return tabs.find(t => t.url.startsWith("https://pr0gramm.com/")) ?? null;
  } catch {
    return null;
  }
}

export async function buildAuthConfig(pp: string, me: string): Promise<AuthConfig> {
  const cookieStr = `pp=${pp}; me=${me}`;
  const user = await validateSession(cookieStr);
  const nonce = extractNonceFromMe(me);

  return {
    pp,
    me,
    nonce,
    user: { name: user.name, identifier: user.identifier, mark: user.mark, score: user.score },
    fetchedAt: new Date().toISOString(),
    validUntil: new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString(),
  };
}
