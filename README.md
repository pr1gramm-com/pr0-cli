# pr0 — pr0gramm CLI

> `pr0 login` → `pr0 feed` → `pr0 vote up 12345` → `pr0 comment post 12345 "nice"`

## Quickstart

```sh
pnpm add -g pr0
pr0 login
pr0 feed
```

## Commands

| Command | Description |
|---|---|
| `pr0 login` | Session vom Browser holen (CDP, sonst `browse`-Extension) |
| `pr0 logout` | Config löschen |
| `pr0 status` | Wer bin ich? Prüft die Session live (Exit 1 = abgelaufen) |
| `pr0 feed` | Feed browsen |
| `pr0 item <id>` | Item-Details |
| `pr0 comments <id>` | Kommentare (Thread) |
| `pr0 vote <up\|down\|clear> <id>` | Item voten |
| `pr0 comment post <itemId> <text>` | Kommentar schreiben |
| `pr0 inbox` | Ungelesene Nachrichten |
| `pr0 profile [name]` | Profil anzeigen |
| `pr0 tags add <itemId> <tags>` | Tags hinzufügen |
| `pr0 search --user <name> --content <text>` | User-Kommentare durchsuchen |
| `pr0 upload <file> --tags <tags> [--comment] [--schedule "YYYY-MM-DD HH:MM"] [--no-check-similar]` | Bild/Video hochladen, bricht bei ähnlichen Posts ab |

## Prerequisites

- Node.js >= 22
- Chromium-Browser mit `--remote-debugging-port=9222` oder [`browse`](https://www.npmjs.com/package/@opencode/browse)-Extension
- Eingeloggte Session auf pr0gramm.com im Browser
