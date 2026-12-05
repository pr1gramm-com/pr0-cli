import { createCliContext } from "./_middleware.js";
import { readFileSync } from "node:fs";
import { basename } from "node:path";

interface UploadKey { key: string }
interface PostResult {
  item?: { id: number };
  similar?: { id: number }[];
  error?: string | null;
  msg?: string | null;
}

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function mimeFor(file: string): string {
  const ext = file.toLowerCase().slice(file.lastIndexOf("."));
  return MIME_TYPES[ext] ?? "image/jpeg";
}

export async function doUpload(file: string, tags: string, comment?: string, schedule?: string, checkSimilar = true): Promise<string> {
  const { client } = createCliContext();
  const data = readFileSync(file);

  // Step 1: Upload file via FormData
  const fd = new FormData();
  fd.append("image", new Blob([data], { type: mimeFor(file) }), basename(file));
  fd.append("_nonce", client.nonce);

  const res1 = await fetch("https://pr0gramm.com/api/items/upload", {
    method: "POST",
    headers: {
      Cookie: client.cookieStr,
      "User-Agent": "pr0-cli/0.1",
    },
    body: fd,
  });

  if (!res1.ok) {
    const e = await res1.text();
    throw new Error(`Upload-Fehler: ${e}`);
  }

  const { key } = (await res1.json()) as UploadKey;

  // Step 2: Post item
  const body: Record<string, string> = { key, tags };
  if (checkSimilar) body.checkSimilar = "1";
  if (comment) body.comment = comment;
  if (schedule) {
    const [date, time] = schedule.split(" ");
    body.scheduleDate = date;
    body.scheduleTime = time ?? "12:00";
  }

  const result = await client.req<PostResult>("POST", "/items/post", body);
  if (result.item) return `✓ Upload erfolgreich: https://pr0gramm.com/new/${result.item.id}`;
  if (result.similar?.length) {
    const links = result.similar.map((s) => `https://pr0gramm.com/new/${s.id}`).join("\n  ");
    throw new Error(`Ähnliche Posts gefunden, nicht gepostet (--no-check-similar zum Erzwingen):\n  ${links}`);
  }
  if (result.error) throw new Error(`Post-Fehler: ${result.msg ?? result.error}`);
  if (schedule) return `✓ Upload eingeplant: ${body.scheduleDate} ${body.scheduleTime}`;
  throw new Error("Unerwartete Antwort von /items/post: kein Item. Vor erneutem Upload unter /user/<name>/uploads prüfen.");
}

export async function uploadCommand(file: string, tags: string, comment?: string, schedule?: string, checkSimilar = true): Promise<void> {
  console.log(await doUpload(file, tags, comment, schedule, checkSimilar));
}
