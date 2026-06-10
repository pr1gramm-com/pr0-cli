import { describe, it, expect } from "vitest";
import {
  formatRelativeTime, formatVotes, renderItemTable, renderCommentThread,
  renderInboxPending, renderProgressBar,
} from "../src/output.js";
import type { Item, Comment, InboxPending } from "../src/types.js";

describe("formatRelativeTime", () => {
  it("formats seconds", () => {
    expect(formatRelativeTime(Math.floor(Date.now() / 1000) - 30)).toContain("s");
  });

  it("formats days", () => {
    expect(formatRelativeTime(Math.floor(Date.now() / 1000) - 172800)).toContain("d");
  });
});

describe("renderItemTable", () => {
  it("renders items as table", () => {
    const items: Item[] = [{
      id: 123, promoted: 0, up: 10, down: 2,
      created: Math.floor(Date.now() / 1000) - 3600,
      image: "pic.jpg", thumb: "pic_t.jpg", flags: 1,
      user: "testuser", mark: 0,
      tags: [{ id: 1, confidence: 1, tag: "meme" }],
    }];
    const out = renderItemTable(items);
    expect(out).toContain("123");
    expect(out).toContain("testuser");
  });
});

describe("renderCommentThread", () => {
  it("renders thread structure", () => {
    const comments: Comment[] = [
      { id: 1, parent: 0, content: "root", created: 1, up: 5, down: 0, name: "a", mark: 0 },
      { id: 2, parent: 1, content: "reply", created: 2, up: 2, down: 0, name: "b", mark: 0 },
    ];
    const out = renderCommentThread(comments);
    expect(out).toContain("root");
    expect(out).toContain("reply");
  });
});

describe("renderInboxPending", () => {
  it("shows non-zero counts", () => {
    const p: InboxPending = { messages: 2, comments: 5, notifications: 0, follows: 1, digests: 0 };
    const out = renderInboxPending(p);
    expect(out).toContain("2");
    expect(out).toContain("5");
  });

  it("shows empty message when all zero", () => {
    const p: InboxPending = { messages: 0, comments: 0, notifications: 0, follows: 0, digests: 0 };
    const out = renderInboxPending(p);
    expect(out).toContain("keine ungelesenen");
  });
});

describe("renderProgressBar", () => {
  it("shows percentage and counts", () => {
    const bar = renderProgressBar(500, 1000);
    expect(bar).toContain("50%");
    expect(bar).toContain("500");
    expect(bar).toContain("1000");
  });
});
