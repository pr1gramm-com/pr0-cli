import { createCliContext } from "./_middleware.js";
import { renderInboxPending } from "../output.js";
import type { InboxPending } from "../types.js";

export async function doInbox(): Promise<string> {
  const { client } = createCliContext();
  const pending = await client.req<InboxPending>("GET", "/inbox/pending");
  return renderInboxPending(pending);
}

export async function doInboxAll(): Promise<string> {
  const { client } = createCliContext();
  const data = await client.req<{ messages: any[] }>("GET", "/inbox/all");
  return `Gelesen: ${data.messages?.length ?? 0} Nachrichten`;
}

export async function inboxCommand(): Promise<void> {
  console.log(await doInbox());
}

export async function inboxAllCommand(): Promise<void> {
  console.log(await doInboxAll());
}
