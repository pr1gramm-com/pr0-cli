import { createCliContext } from "./_middleware.js";
import { renderProgressBar, formatVotes } from "../output.js";
import type { Comment, ProfileUserComments } from "../types.js";

export async function doSearch(user: string, content: string): Promise<string> {
  const { client } = createCliContext();
  const needle = (content ?? "").toLowerCase().trim();
  if (!needle) return "Bitte --content <text> angeben.";

  const matches: Comment[] = [];
  let total = 0;
  let before = Math.floor(Date.now() / 1000) + 86400;
  let hasOlder = true;

  console.error("");

  while (hasOlder) {
    const data = await client.req<ProfileUserComments>("GET", `/profile/comments?name=${encodeURIComponent(user)}&before=${before}&flags=31`);
    const batch = data.comments ?? [];
    if (batch.length === 0) break;

    total += batch.length;
    before = batch[batch.length - 1].created;
    hasOlder = data.hasOlder ?? false;

    for (const c of batch) {
      if ((c.content ?? "").toLowerCase().includes(needle)) {
        matches.push(c);
      }
    }

    process.stderr.write(`\r  Durchsuche ${user}'s Kommentare ... ${total.toLocaleString()} gelesen, ${matches.length} Treffer`);
  }

  process.stderr.write("\n");

  if (matches.length === 0) return `Keine Treffer für "${content}" in ${user}'s Comments (${total} durchsucht).`;

  const lines: string[] = [`${matches.length} Treffer in ${total} Comments von ${user}:\n`];
  for (const c of matches) {
    lines.push(`  https://pr0gramm.com/new/${c.itemId}:comment${c.id}`);
    lines.push(`  ${formatVotes(c.up, c.down)} | ${c.content.slice(0, 200)}`);
    lines.push("");
  }
  return lines.join("\n");
}

export async function searchCommand(user: string, content: string): Promise<void> {
  console.log(await doSearch(user, content));
}
