import type { AuthConfig, UserMeResponse } from "./types.js";
import { ApiError } from "./errors.js";

export class Pr0Client {
  readonly cookieStr: string;
  readonly csrf: string;

  constructor(auth: AuthConfig) {
    this.cookieStr = `pp=${auth.pp}; me=${auth.me}`;
    this.csrf = auth.csrf;
  }

  async req<T>(method: "GET" | "POST", path: string, body?: Record<string, string>): Promise<T> {
    const url = `https://pr0gramm.com/api${path}`;
    const headers: Record<string, string> = {
      Cookie: this.cookieStr,
      "User-Agent": "pr0-cli/0.1",
    };

    if (method === "POST") {
      headers["X-XSRF-Token"] = this.csrf;
      headers["Content-Type"] = "application/x-www-form-urlencoded";
    }

    const init: RequestInit = { method, headers };
    if (body && method === "POST") {
      init.body = new URLSearchParams(body).toString();
    }

    const res = await fetch(url, init);

    if (!res.ok) {
      let apiBody = { error: "unknown", msg: `HTTP ${res.status}` };
      try {
        apiBody = await res.json() as { error: string; msg: string };
      } catch { /* ignore parse errors */ }
      throw new ApiError(apiBody.error, apiBody.msg);
    }

    return res.json() as Promise<T>;
  }

  async whoami(): Promise<UserMeResponse> {
    return this.req<UserMeResponse>("GET", "/user/me");
  }

  async validate(): Promise<boolean> {
    try {
      await this.whoami();
      return true;
    } catch {
      return false;
    }
  }
}
