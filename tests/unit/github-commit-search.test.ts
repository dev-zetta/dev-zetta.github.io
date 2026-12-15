import { describe, expect, it, vi } from "vitest";

import { collectCommitSearchCandidates } from "../../scripts/github-commit-search";

const now = new Date("2026-12-15T00:00:00Z");
const author = "author:example";

function page(total: number, index = 1, repo = "example/shared") {
  return {
    total_count: total,
    incomplete_results: false,
    items: Array.from(
      { length: Math.max(0, Math.min(100, total - (index - 1) * 100)) },
      () => ({
        repository: { full_name: repo },
      }),
    ),
  };
}

describe("commit search discovery", () => {
  it("uses the unpartitioned fast path through exactly 1,000 results", async () => {
    const search = vi.fn(async ({ page: index }) => page(1_000, index));
    expect(await collectCommitSearchCandidates("example", search, now)).toEqual(
      new Set(["example/shared"]),
    );
    expect(search.mock.calls.map(([params]) => params)).toEqual(
      Array.from({ length: 10 }, (_, index) => ({
        q: author,
        per_page: 100,
        page: index + 1,
      })),
    );
  });

  it("requeries both sides of the boundary, paginates leaves and deduplicates repositories", async () => {
    const search = vi.fn(async ({ q, page: index }) => {
      if (q === author) return page(1_001, index, "example/ignored-parent");
      if (q === `${author} committer-date:<=2025-12-31`)
        return page(
          101,
          index,
          index === 1 ? "example/shared" : "example/old-only",
        );
      if (q === `${author} committer-date:>=2026-01-01`)
        return page(
          900,
          index,
          index === 1 ? "example/shared" : "example/recent",
        );
      throw new Error(`Unexpected query: ${q}`);
    });
    expect(await collectCommitSearchCandidates("example", search, now)).toEqual(
      new Set(["example/shared", "example/old-only", "example/recent"]),
    );
    expect(search).toHaveBeenCalledTimes(12);
  });

  it("subdivides capped leaves until an irreducible day is reported", async () => {
    const search = vi.fn(async () => page(1_001));
    await expect(
      collectCommitSearchCandidates("example", search, now),
    ).rejects.toThrow(/1,000-result cap for \d{4}-\d{2}-\d{2}/);
    expect(search.mock.calls.length).toBeGreaterThan(2);
  });

  it("fails closed on incomplete results or truncated pages", async () => {
    const incomplete = vi.fn(async () => ({
      ...page(0),
      incomplete_results: true,
    }));
    await expect(
      collectCommitSearchCandidates("example", incomplete, now),
    ).rejects.toThrow(/incomplete/);
    const truncated = vi.fn(async () => ({ ...page(101), items: [] }));
    await expect(
      collectCommitSearchCandidates("example", truncated, now),
    ).rejects.toThrow(/truncated/);
  });
});
