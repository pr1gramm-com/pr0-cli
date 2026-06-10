import { createCliContext } from "./_middleware.js";
import type { Tag } from "../types.js";

export async function doTagsAdd(itemId: number, tags: string): Promise<string> {
  const { client } = createCliContext();
  await client.req("POST", "/tags/add", { itemId: String(itemId), tags });
  return `✓ Tags "${tags}" auf Item ${itemId} hinzugefügt`;
}

export async function doTagsTop(): Promise<string> {
  const { client } = createCliContext();
  const data = await client.req<{ tags: Tag[] }>("GET", "/tags/top");
  if (!data.tags?.length) return "Keine Top-Tags gefunden.";
  return data.tags.slice(0, 30).map((t, i) => `  ${(i + 1).toString().padStart(2)}. #${t.tag}`).join("\n");
}

export async function tagsAddCommand(itemId: string, tags: string): Promise<void> {
  console.log(await doTagsAdd(Number(itemId), tags));
}

export async function tagsTopCommand(): Promise<void> {
  console.log(await doTagsTop());
}
