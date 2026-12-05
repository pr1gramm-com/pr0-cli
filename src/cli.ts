import { Command } from "commander";
import chalk from "chalk";
import { exitCode } from "./errors.js";
import { loginCommand, logoutCommand, statusCommand } from "./commands/login.js";
import { feedCommand } from "./commands/feed.js";
import { itemCommand, commentsCommand } from "./commands/item.js";
import { voteCommand } from "./commands/vote.js";
import { commentPostCommand, commentReplyCommand, commentFavCommand } from "./commands/comment.js";
import { inboxCommand, inboxAllCommand } from "./commands/inbox.js";
import { profileCommand } from "./commands/profile.js";
import { tagsAddCommand, tagsTopCommand } from "./commands/tags.js";
import { searchCommand } from "./commands/search.js";
import { uploadCommand } from "./commands/upload.js";

function handleError(err: unknown): void {
  console.error(chalk.red(`\n  Fehler: ${(err as Error).message}`));
  process.exit(exitCode(err as Error));
}

export function createProgram(): Command {
  const program = new Command();

  program
    .name("pr0")
    .description("pr0gramm.com CLI — Feed, Vote, Comment, Upload")
    .version("0.1.0")
    .option("--json", "JSON output")
    .option("--silent", "Suppress non-error output")
    .option("--verbose", "Debug request logging")
    .option("--timeout <seconds>", "Request timeout", "15");

  program
    .command("login")
    .description("Session vom Browser holen (CDP Port 9222, sonst browse-Extension)")
    .option("--manual", "Cookies manuell eingeben")
    .action(async () => {
      try { await loginCommand(); }
      catch (err) { handleError(err); }
    });

  program
    .command("logout")
    .description("Session löschen")
    .action(() => { logoutCommand(); });

  program
    .command("status")
    .description("Login-Status anzeigen")
    .action(async () => { await statusCommand(); });

  program
    .command("feed")
    .description("Feed anzeigen")
    .option("--flags <number>", "Content-Flags (1=SFW, 3=SFW+NSFW, 31=alle)", "3")
    .option("--limit <number>", "Items per Page", "20")
    .option("--promoted", "Beliebt (statt Neu)")
    .option("--older <id>", "Cursor für Pagination")
    .action(async (opts) => {
      try {
        await feedCommand({
          flags: Number(opts.flags),
          limit: Number(opts.limit),
          promoted: opts.promoted ? 1 : 0,
          older: opts.older ? Number(opts.older) : undefined,
        });
      } catch (err) { handleError(err); }
    });

  program
    .command("item <id>")
    .description("Item-Details anzeigen")
    .action(async (id) => {
      try { await itemCommand(id); }
      catch (err) { handleError(err); }
    });

  program
    .command("comments <itemId>")
    .description("Kommentare eines Items (Thread)")
    .action(async (itemId) => {
      try { await commentsCommand(itemId); }
      catch (err) { handleError(err); }
    });

  program
    .command("vote <direction> <id>")
    .description("Item voten (up, down, clear)")
    .action(async (direction, id) => {
      try { await voteCommand(direction, id); }
      catch (err) { handleError(err); }
    });

  const comment = program
    .command("comment")
    .description("Kommentare verwalten");

  comment
    .command("post <itemId> <text...>")
    .description("Kommentar schreiben")
    .action(async (itemId, text) => {
      try { await commentPostCommand(itemId, text.join(" ")); }
      catch (err) { handleError(err); }
    });

  comment
    .command("reply <itemId> <parentId> <text...>")
    .description("Auf Kommentar antworten")
    .action(async (itemId, parentId, text) => {
      try { await commentReplyCommand(itemId, parentId, text.join(" ")); }
      catch (err) { handleError(err); }
    });

  comment
    .command("fav <id>")
    .description("Kommentar favorisieren")
    .action(async (id) => {
      try { await commentFavCommand(id); }
      catch (err) { handleError(err); }
    });

  program
    .command("inbox")
    .description("Ungelesene Nachrichten anzeigen")
    .option("--all", "Alle Nachrichten (markiert gelesen)")
    .action(async (opts) => {
      try {
        if (opts.all) await inboxAllCommand();
        else await inboxCommand();
      } catch (err) { handleError(err); }
    });

  program
    .command("profile [name]")
    .description("Profil anzeigen (eigenes oder fremdes)")
    .action(async (name) => {
      try { await profileCommand(name); }
      catch (err) { handleError(err); }
    });

  const tags = program
    .command("tags")
    .description("Tags verwalten");

  tags
    .command("add <itemId> <tags...>")
    .description("Tags hinzufügen")
    .action(async (itemId, tags) => {
      try { await tagsAddCommand(itemId, tags.join(",")); }
      catch (err) { handleError(err); }
    });

  tags
    .command("top")
    .description("Top-Tags anzeigen")
    .action(async () => {
      try { await tagsTopCommand(); }
      catch (err) { handleError(err); }
    });

  program
    .command("search")
    .description("User-Kommentare durchsuchen (Volltext)")
    .requiredOption("--user <name>", "Username")
    .option("--content <text>", "Suchtext")
    .action(async (opts) => {
      try { await searchCommand(opts.user, opts.content); }
      catch (err) { handleError(err); }
    });

  program
    .command("upload <file>")
    .description("Bild/Video hochladen")
    .requiredOption("--tags <tags>", "Tags (kommagetrennt)")
    .option("--comment <text>", "Kommentar")
    .option("--schedule <datetime>", "Planen: \"YYYY-MM-DD HH:MM\" (Uhrzeit optional, Default 12:00)")
    .option("--no-check-similar", "Repost-Check überspringen")
    .action(async (file, opts) => {
      try { await uploadCommand(file, opts.tags, opts.comment, opts.schedule, opts.checkSimilar); }
      catch (err) { handleError(err); }
    });

  return program;
}

if (process.argv[1]?.endsWith("pr0.js") || process.argv[1]?.endsWith("dist/index.js") || process.argv[1]?.endsWith("/src/cli.ts")) {
  const program = createProgram();
  program.parseAsync(process.argv).catch((err: Error) => {
    console.error(chalk.red(`\n  Fehler: ${err.message}`));
    process.exit(exitCode(err));
  });
}
