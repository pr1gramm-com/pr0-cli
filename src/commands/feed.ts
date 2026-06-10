import { createCliContext } from "./_middleware.js";
import { renderItemTable } from "../output.js";
import type { Item } from "../types.js";

interface FeedResult { items: Item[]; atEnd: boolean }

export async function doFeed(opts: {
  flags: number; limit: number; promoted?: number; older?: number;
}): Promise<string> {
  const { client } = createCliContext();
  const params = new URLSearchParams({ flags: String(opts.flags), promoted: String(opts.promoted ?? 0) });
  if (opts.older) params.set("older", String(opts.older));

  const data = await client.req<FeedResult>("GET", `/items/get?${params.toString()}`);

  if (data.items.length === 0) return "Keine Items gefunden.";

  // Normalize items: ensure tags array exists
  for (const item of data.items) {
    if (!item.tags) (item as any).tags = [];
  }

  return renderItemTable(data.items) + `\n  ${data.items.length} Items, atEnd=${data.atEnd}`;
}

// Command wrapper (Commander calls this)
export async function feedCommand(opts: {
  flags: number; limit: number; promoted?: number; older?: number;
}): Promise<void> {
  const out = await doFeed(opts);
  console.log(out);
}
