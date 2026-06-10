import { createCliContext } from "./_middleware.js";
import { renderCommentThread } from "../output.js";
import chalk from "chalk";
import type { ItemInfo } from "../types.js";

export async function doItem(id: number, json: boolean): Promise<string> {
  const { client } = createCliContext();
  const info = await client.req<ItemInfo>("GET", `/items/info?itemId=${id}`);

  if (json) return JSON.stringify(info, null, 2);

  const lines: string[] = [chalk.bold(`Item ${id}`), ""];
  if (info.tags.length > 0) {
    lines.push(`  Tags: ${info.tags.map(t => chalk.blue(`#${t.tag}`)).join(" ")}`);
  }
  lines.push(`  Comments: ${info.comments.length}`);
  if (info.comments.length > 0) {
    lines.push("", chalk.bold("Neueste Kommentare:"));
    lines.push(renderCommentThread(info.comments.slice(-20)));
  }
  return lines.join("\n");
}

export async function doComments(id: number, json: boolean): Promise<string> {
  const { client } = createCliContext();
  const info = await client.req<ItemInfo>("GET", `/items/info?itemId=${id}`);
  if (json) return JSON.stringify(info.comments, null, 2);
  return renderCommentThread(info.comments);
}

export async function itemCommand(id: string): Promise<void> {
  console.log(await doItem(Number(id), false));
}

export async function commentsCommand(itemId: string): Promise<void> {
  console.log(await doComments(Number(itemId), false));
}
