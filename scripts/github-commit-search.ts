const cap = 1_000;
const perPage = 100;
const dayMs = 86_400_000;
const firstDay = Date.parse("0001-01-01") / dayMs;
const lastDay = Date.parse("9999-12-31") / dayMs;

type SearchPage = {
  total_count: number;
  incomplete_results: boolean;
  items: { repository: { full_name: string } }[];
};

function date(day: number): string {
  return new Date(day * dayMs).toISOString().slice(0, 10);
}

function qualifier(first: number, last: number): string {
  if (first === firstDay && last === lastDay) return "";
  if (first === last) return ` committer-date:${date(first)}`;
  if (first === firstDay) return ` committer-date:<=${date(last)}`;
  if (last === lastDay) return ` committer-date:>=${date(first)}`;
  return ` committer-date:${date(first)}..${date(last)}`;
}

// Search supplies repository candidates only. The caller audits attribution
// independently before including a repository in the inventory.
export async function collectCommitSearchCandidates(
  login: string,
  search: (params: {
    q: string;
    per_page: number;
    page: number;
  }) => Promise<SearchPage>,
  now = new Date(),
): Promise<Set<string>> {
  const candidates = new Set<string>();

  async function visit(first: number, last: number): Promise<void> {
    const q = `author:${login}${qualifier(first, last)}`;
    const getPage = async (page: number) => {
      const result = await search({ q, per_page: perPage, page });
      if (result.incomplete_results)
        throw new Error(
          `GitHub commit search returned incomplete results: ${q}`,
        );
      return result;
    };
    const initial = await getPage(1);
    const total = initial.total_count;

    if (total > cap) {
      if (first === last)
        throw new Error(
          `GitHub commit search exceeded its 1,000-result cap for ${date(first)}`,
        );
      // Start with a recent window while keeping historical and future dates
      // searchable. Subdivide only windows that still exceed the cap.
      const yearStart =
        Date.parse(now.toISOString().slice(0, 4) + "-01-01") / dayMs;
      const split =
        first === firstDay &&
        last === lastDay &&
        yearStart > first &&
        yearStart <= last
          ? yearStart - 1
          : first + Math.floor((last - first) / 2);
      await visit(first, split);
      await visit(split + 1, last);
      return;
    }

    for (let page = 1; ; page += 1) {
      const result = page === 1 ? initial : await getPage(page);
      const remaining = total - (page - 1) * perPage;
      if (
        result.total_count !== total ||
        result.items.length !== Math.min(perPage, remaining)
      )
        throw new Error(
          `GitHub commit search pagination changed or was truncated: ${q}`,
        );
      for (const item of result.items)
        candidates.add(item.repository.full_name);
      if (remaining <= perPage) return;
    }
  }

  await visit(firstDay, lastDay);
  return candidates;
}
