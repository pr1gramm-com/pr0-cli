import { createCliContext } from "./_middleware.js";
import { InputError } from "../errors.js";

const VOTE_MAP: Record<string, string> = { up: "1", down: "-1", clear: "0" };

export async function doVote(id: number, direction: string): Promise<string> {
  const { client } = createCliContext();
  const vote = VOTE_MAP[direction];
  if (!vote) throw new InputError(`Ungültige Vote-Richtung: ${direction}. Erwartet: up, down, clear`);
  await client.req("POST", "/items/vote", { id: String(id), vote });
  return `✓ Vote ${direction} auf Item ${id}`;
}

export async function voteCommand(direction: string, id: string): Promise<void> {
  console.log(await doVote(Number(id), direction));
}
