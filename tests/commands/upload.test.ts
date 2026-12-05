import { describe, it, expect, vi, beforeEach } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { doUpload } from "../../src/commands/upload.js";
import { readAuth } from "../../src/config.js";

vi.mock("../../src/config.js", () => ({ readAuth: vi.fn() }));

const file = join(mkdtempSync(join(tmpdir(), "pr0-")), "a.png");
writeFileSync(file, "x");

function mockPost(postResponse: unknown) {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(new Response(JSON.stringify({ key: "k1" })))
    .mockResolvedValueOnce(new Response(JSON.stringify(postResponse)));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const postBody = (f: ReturnType<typeof vi.fn>) => new URLSearchParams(f.mock.calls[1][1].body as string);

beforeEach(() => {
  vi.mocked(readAuth).mockReturnValue({
    pp: "p", me: "m", nonce: "n",
    user: { name: "u", identifier: "i", mark: 0, score: 0 },
    fetchedAt: "", validUntil: "",
  });
});

describe("doUpload", () => {
  it("posts with checkSimilar by default and returns item link", async () => {
    const f = mockPost({ item: { id: 42 }, similar: [] });
    await expect(doUpload(file, "sfw,oc")).resolves.toContain("/new/42");
    expect(postBody(f).get("checkSimilar")).toBe("1");
    expect(postBody(f).get("key")).toBe("k1");
  });

  it("throws with links when similar items exist", async () => {
    mockPost({ success: false, error: "similar", similar: [{ id: 7 }] });
    await expect(doUpload(file, "sfw")).rejects.toThrow("/new/7");
  });

  it("skips checkSimilar when disabled", async () => {
    const f = mockPost({ item: { id: 1 } });
    await doUpload(file, "sfw", undefined, undefined, false);
    expect(postBody(f).has("checkSimilar")).toBe(false);
  });

  it("treats a response with item as success even if similar is set", async () => {
    mockPost({ item: { id: 5 }, similar: [{ id: 7 }] });
    await expect(doUpload(file, "sfw")).resolves.toContain("/new/5");
  });

  it("fails on unexpected response without item or schedule", async () => {
    mockPost({});
    await expect(doUpload(file, "sfw")).rejects.toThrow("kein Item");
  });

  it("reports scheduled post without item", async () => {
    mockPost({});
    await expect(doUpload(file, "sfw", undefined, "2026-12-24 18:00")).resolves.toContain("eingeplant");
  });
});
