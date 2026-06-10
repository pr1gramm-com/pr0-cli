import chalk from "chalk";
import Table from "cli-table3";
import type { Item, Comment, InboxPending } from "./types.js";

export function formatRelativeTime(ts: number, now?: number): string {
  const n = now ?? Math.floor(Date.now() / 1000);
  const diff = n - ts;
  if (diff < 60) return `vor ${diff}s`;
  if (diff < 3600) return `vor ${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `vor ${Math.floor(diff / 3600)}h`;
  return `vor ${Math.floor(diff / 86400)}d`;
}

export function formatVotes(up: number, down: number): string {
  return `${chalk.green(`+${up}`)} ${chalk.red(`-${down}`)}`;
}

export function renderItemTable(items: Item[]): string {
  const table = new Table({
    head: ["ID", "Score", "User", "Zeit"],
    style: { head: ["bold"] },
    colWidths: [10, 12, 30, 14],
  });

  for (const item of items) {
    table.push([
      String(item.id),
      formatVotes(item.up, item.down),
      item.user,
      formatRelativeTime(item.created),
    ]);
  }

  return table.toString();
}

export function renderCommentThread(comments: Comment[]): string {
  const byParent = new Map<number, Comment[]>();
  for (const c of comments) {
    const pid = c.parent ?? 0;
    const list = byParent.get(pid) ?? [];
    list.push(c);
    byParent.set(pid, list);
  }

  function render(pid: number, depth: number): string[] {
    const children = byParent.get(pid) ?? [];
    return children.flatMap(c => {
      const indent = "  ".repeat(depth);
      const voteStr = chalk.green(`+${c.up}`) + " " + chalk.red(`-${c.down}`);
      const header = `${indent}${chalk.bold(c.name)} [${voteStr}] ${chalk.gray(formatRelativeTime(c.created))}`;
      const content = c.content.split("\n").map(l => `${indent}  ${l}`).join("\n");
      return [header, content, ...render(c.id, depth + 1)];
    });
  }

  return render(0, 0).join("\n");
}

export function renderInboxPending(p: InboxPending): string {
  const lines: string[] = [];
  if (p.messages && p.messages.length > 0) lines.push(`  Private Nachrichten: ${chalk.bold(String(p.messages.length))}`);
  if (p.comments && p.comments.length > 0) lines.push(`  Kommentare: ${chalk.bold(String(p.comments.length))}`);
  if (p.notifications && p.notifications.length > 0) lines.push(`  Benachrichtigungen: ${chalk.bold(String(p.notifications.length))}`);
  if (p.follows && p.follows.length > 0) lines.push(`  Stelz-Abos: ${chalk.bold(String(p.follows.length))}`);
  if (p.digests && p.digests.length > 0) lines.push(`  Digests: ${chalk.bold(String(p.digests.length))}`);
  if (lines.length === 0) return "  (keine ungelesenen Nachrichten)";
  return lines.join("\n");
}

export function renderProgressBar(current: number, total: number, width = 30): string {
  const pct = Math.round((current / total) * 100);
  const filled = Math.round((current / total) * width);
  const bar = "[" + "=".repeat(filled) + (filled < width ? ">" : "") + " ".repeat(Math.max(0, width - filled)) + "]";
  return `${bar} ${pct}% ${current}/${total}`;
}
