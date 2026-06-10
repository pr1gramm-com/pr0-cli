import { createCliContext } from "./_middleware.js";
import { readFileSync } from "node:fs";
import { basename } from "node:path";

interface UploadKey { key: string }
interface PostResult { item: { id: number } }

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function mimeFor(file: string): string {
  const ext = file.toLowerCase().slice(file.lastIndexOf("."));
  return MIME_TYPES[ext] ?? "image/jpeg";
}

export async function doUpload(file: string, tags: string, comment?: string, schedule?: string): Promise<string> {
  const { client } = createCliContext();

  // Step 1: Upload file
  const data = readFileSync(file);
  const boundary = `----pr0${Date.now()}`;

  const parts: string[] = [];
  parts.push(`--${boundary}`);
  parts.push(`Content-Disposition: form-data; name="image"; filename="${basename(file)}"`);
  parts.push(`Content-Type: ${mimeFor(file)}`);
  parts.push("");
  parts.push(data.toString("binary"));
  parts.push(`--${boundary}--`);
  parts.push("");

  const body = new Blob([parts.join("\r\n")], { type: `multipart/form-data; boundary=${boundary}` });

  const res1 = await fetch("https://pr0gramm.com/api/items/upload", {
    method: "POST",
    headers: {
      Cookie: client.cookieStr,
      "X-XSRF-Token": client.csrf,
      "User-Agent": "pr0-cli/0.1",
    },
    body,
  });

  if (!res1.ok) {
    const e = await res1.text();
    throw new Error(`Upload-Fehler: ${e}`);
  }

  const { key } = (await res1.json()) as UploadKey;

  // Step 2: Post item
  const postBody: Record<string, string> = { key, tags };
  if (comment) postBody.comment = comment;
  if (schedule) {
    const [date, time] = schedule.split(" ");
    postBody.scheduleDate = date;
    postBody.scheduleTime = time ?? "12:00";
  }

  const result = await client.req<PostResult>("POST", "/items/post", postBody);
  return `✓ Upload erfolgreich: https://pr0gramm.com/new/${result.item.id}`;
}

export async function uploadCommand(file: string, tags: string, comment?: string, schedule?: string): Promise<void> {
  console.log(await doUpload(file, tags, comment, schedule));
}
