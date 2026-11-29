const DEFAULT_LIMIT = 10
const MAX_LIMIT = 50

function normalizeLimit(raw: string | null): number {
  const parsed = parseInt(raw || "", 10)
  if (!Number.isFinite(parsed) || parsed < 1) return DEFAULT_LIMIT
  return Math.min(parsed, MAX_LIMIT)
}

function normalizePage(raw: string | null): number {
  const parsed = parseInt(raw || "", 10)
  if (!Number.isFinite(parsed) || parsed < 1) return 1
  return parsed
}

export function parseListQuery(searchParams: URLSearchParams) {
  return {
    limit: normalizeLimit(searchParams.get("limit")),
    page: normalizePage(searchParams.get("page")),
    search: searchParams.get("search") || undefined,
    selectedOnly: searchParams.get("selectedOnly") === "true",
    categoryIds: searchParams
      .getAll("categoryIds")
      .map(Number)
      .filter(Number.isFinite),
  };
}
