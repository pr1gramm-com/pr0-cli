import { createCliContext } from "./_middleware.js";
import chalk from "chalk";
import type { ProfileInfo } from "../types.js";

export async function doProfile(name?: string): Promise<string> {
  const { client, auth } = createCliContext();
  const target = name ?? auth.user.name;
  const info = await client.req<ProfileInfo>("GET", `/profile/info?name=${encodeURIComponent(target)}&flags=31`);
  const u = info.user;

  const lines: string[] = [
    chalk.bold(`Profil: ${u.name}`),
    `  ID: ${u.id} | Mark: ${u.mark} | Benis: ${u.score.toLocaleString()}`,
    `  Up: ${chalk.green(u.up.toLocaleString())} | Down: ${chalk.red(u.down.toLocaleString())}`,
    `  Registriert: ${new Date(u.registered * 1000).toLocaleDateString()}`,
    `  Kommentare: ${(info.comments?.length ?? 0)} | Items: ${(info.items?.length ?? 0)}`,
    ...(u.banned !== 0 ? [chalk.red("  GEBANNT")] : []),
  ];
  return lines.filter(l => l).join("\n");
}

export async function profileCommand(name?: string): Promise<void> {
  console.log(await doProfile(name));
}
