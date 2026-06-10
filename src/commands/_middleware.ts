import { AuthError } from "../errors.js";
import { readAuth } from "../config.js";
import { Pr0Client } from "../client.js";
import type { AuthConfig } from "../types.js";

export interface CliContext {
  client: Pr0Client;
  auth: AuthConfig;
}

export function createCliContext(): CliContext {
  const auth = readAuth();
  if (!auth) {
    throw new AuthError("Nicht eingeloggt. Run `pr0 login`");
  }
  return { client: new Pr0Client(auth), auth };
}
