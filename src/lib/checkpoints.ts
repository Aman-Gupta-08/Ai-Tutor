import type { ConceptCardData, ConceptCheckpoint } from "@/lib/types";

const STOPWORDS = new Set([
  "that",
  "this",
  "with",
  "from",
  "when",
  "then",
  "each",
  "both",
  "into",
  "using",
  "what",
  "which",
  "where",
  "about",
  "after",
  "before",
  "explain",
  "show",
  "cover",
  "value",
]);

/**
 * Heuristic UI matcher used for live client-side checkpoint self-check badges
 * while typing or reviewing turns (authoritative evaluation stays server-side).
 */
export function matchesCheckpoint(
  checkpoint: ConceptCheckpoint,
  text: string,
  activeTopic: ConceptCardData
): boolean {
  const normalized = text.toLowerCase();
  if (!normalized.trim()) {
    return false;
  }

  if (activeTopic.id === "binary-search") {
    switch (checkpoint.id) {
      case "initial_bounds":
        return (
          /low\s*=?\s*0/.test(normalized) &&
          (/high\s*=?\s*8/.test(normalized) ||
            /0\s*(to|-|\.\.)\s*8/.test(normalized))
        );
      case "mid_formula":
        return (
          /\bmid\b/.test(normalized) &&
          (/(low\s*\+\s*high)\s*\/\s*2/.test(normalized) ||
            /floor/.test(normalized) ||
            /mid\s*=?\s*4/.test(normalized))
        );
      case "boundary_updates":
        return (
          /low\s*=\s*(mid\s*\+\s*1|5)/.test(normalized) ||
          /high\s*=\s*(mid\s*-\s*1|5)/.test(normalized)
        );
      case "iteration_trace":
        return (
          (/\b4\b/.test(normalized) &&
            /\b6\b/.test(normalized) &&
            /\b5\b/.test(normalized)) ||
          (/\b23\b/.test(normalized) &&
            /\b38\b/.test(normalized) &&
            /\b31\b/.test(normalized))
        );
      case "final_outcome":
        return (
          /(index\s*(is|=|:|at)?\s*5|at\s*5\b)/.test(normalized) &&
          (/3\s*(middle|elements?|steps?|iterations?|checks?|inspections?)/.test(
            normalized
          ) ||
            /inspected\s*3/.test(normalized))
        );
    }
  }

  const keywords = `${checkpoint.title} ${checkpoint.description}`
    .toLowerCase()
    .replace(/[^a-z0-9_@^]+/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOPWORDS.has(word));

  const uniqueKeywords = Array.from(new Set(keywords));
  if (uniqueKeywords.length === 0) {
    return false;
  }

  const hits = uniqueKeywords.filter((kw) => normalized.includes(kw)).length;
  return hits >= Math.min(2, uniqueKeywords.length);
}
