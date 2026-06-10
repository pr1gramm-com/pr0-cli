import { createCliContext } from "./_middleware.js";

export async function doCommentPost(itemId: number, text: string): Promise<string> {
  const { client } = createCliContext();
  await client.req("POST", "/comments/post", { itemId: String(itemId), parentId: "0", comment: text });
  return `✓ Kommentar auf Item ${itemId} gepostet`;
}

export async function doCommentReply(itemId: number, parentId: number, text: string): Promise<string> {
  const { client } = createCliContext();
  await client.req("POST", "/comments/post", { itemId: String(itemId), parentId: String(parentId), comment: text });
  return `✓ Antwort auf Kommentar ${parentId} auf Item ${itemId} gepostet`;
}

export async function doCommentFav(id: number): Promise<string> {
  const { client } = createCliContext();
  await client.req("POST", "/comments/fav", { id: String(id) });
  return `✓ Kommentar ${id} favorisiert`;
}

export async function commentPostCommand(itemId: string, text: string): Promise<void> {
  console.log(await doCommentPost(Number(itemId), text));
}

export async function commentReplyCommand(itemId: string, parentId: string, text: string): Promise<void> {
  console.log(await doCommentReply(Number(itemId), Number(parentId), text));
}

export async function commentFavCommand(id: string): Promise<void> {
  console.log(await doCommentFav(Number(id)));
}
