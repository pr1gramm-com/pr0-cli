import chalk from "chalk";
import { findCdpPorts, findPr0Tab, fetchCookiesViaCdp, fetchCookiesViaBrowse, buildAuthConfig } from "../auth.js";
import { writeAuth, clearAuth, readAuth } from "../config.js";
import { AuthError } from "../errors.js";
import { Pr0Client } from "../client.js";

export async function doLogin(manual: boolean): Promise<void> {
  if (manual) {
    console.log(chalk.yellow("Manueller Login nicht implementiert. Bitte --manual weglassen für CDP-Autologin."));
    throw new AuthError("Verwende `pr0 login` ohne --manual");
  }

  console.log("Suche Browser mit Debug-Port...\n");

  const ports = findCdpPorts();
  for (const port of ports) {
    const tab = await findPr0Tab(port);
    if (tab) {
      console.log(`  Gefunden: ${chalk.dim(tab.url)} (Port ${port})`);
      const { pp, me } = await fetchCookiesViaCdp(port, tab.webSocketDebuggerUrl);
      const auth = await buildAuthConfig(pp, me);
      writeAuth(auth);
      console.log(chalk.green(`\n✓ Eingeloggt als ${auth.user.name} (mark ${auth.user.mark}, ${auth.user.score.toLocaleString()} Benis)`));
      return;
    }
  }

  console.log("  Kein Debug-Port, versuche browse-Extension...");
  const { pp, me } = await fetchCookiesViaBrowse();
  const auth = await buildAuthConfig(pp, me);
  writeAuth(auth);
  console.log(chalk.green(`\n✓ Eingeloggt als ${auth.user.name} (mark ${auth.user.mark}, ${auth.user.score.toLocaleString()} Benis)`));
}

export function doLogout(): void {
  clearAuth();
  console.log("Ausgeloggt.");
}

export async function doStatus(): Promise<void> {
  const auth = readAuth();
  if (!auth) {
    console.log("Nicht eingeloggt. Run `pr0 login`");
    return;
  }

  const valid = new Date(auth.validUntil);
  const daysLeft = Math.ceil((valid.getTime() - Date.now()) / 86400000);

  console.log(`Eingeloggt als: ${chalk.bold(auth.user.name)}`);
  console.log(`Mark: ${auth.user.mark}  |  Benis: ${auth.user.score.toLocaleString()}`);
  console.log(`Session gültig bis: ${valid.toLocaleDateString()} (${daysLeft} Tage)`);
  if (daysLeft < 7) console.log(chalk.yellow("  Session läuft bald ab. Run `pr0 login` zum erneuern."));
  if (!(await new Pr0Client(auth).validate())) {
    console.log(chalk.red("  Server lehnt die Session ab. Run `pr0 login`."));
    process.exitCode = 1;
  }
}

// Command wrappers
export async function loginCommand(): Promise<void> {
  await doLogin(false);
}

export function logoutCommand(): void {
  doLogout();
}

export async function statusCommand(): Promise<void> {
  await doStatus();
}
