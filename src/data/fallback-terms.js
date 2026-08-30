// Tier-2 supplementary term table. Starts empty on purpose (YAGNI) — every entry in
// the ported golden table (src/data/golden-terms.js) already covers common usage
// including most in-law/사돈 vocabulary. Add an entry here only when you have a real,
// justifiable standard term for a specific canonical descriptor (see resolve.js for
// the descriptor key format); otherwise let genericFallback() handle it.
export const FALLBACK_TERMS = {};

// Base terms by generation distance. Korean does not use one word for "any ancestor"
// and another for "any descendant" — the term changes with how many generations away
// the relative is — so the base term is picked from |generationDelta|, not its sign.
// The `X` column is the gender-unknown form, only reachable when a path is nothing but
// spouse hops (there is no gendered person to anchor on).
const SAME_GENERATION = { M: '형제', F: '자매', X: '형제자매' };

const ASCENDING = [
  null, // |delta| 0 is handled by SAME_GENERATION
  { M: '아저씨', F: '아주머니', X: '어른' },
  { M: '할아버지', F: '할머니', X: '조부모' },
  { M: '증조할아버지', F: '증조할머니', X: '증조부모' },
  { M: '고조할아버지', F: '고조할머니', X: '고조부모' },
];

const DESCENDING = [
  null, // |delta| 0 is handled by SAME_GENERATION
  { M: '조카', F: '조카딸', X: '조카' },
  { M: '손자', F: '손녀', X: '손주' },
  { M: '증손자', F: '증손녀', X: '증손' },
  { M: '고손자', F: '고손녀', X: '고손' },
];

// Past 고조/고손 (4 generations) Korean switches to the counted forms 'N대조부/N대조모'
// and 'N대손', which is exactly what genealogical usage does for distant ancestors and
// descendants.
function distantAncestor(n, key) {
  if (key === 'F') return `${n}대조모`;
  if (key === 'M') return `${n}대조부`;
  return `${n}대조`;
}

function baseTerm(generationDelta, terminalGender) {
  const key = terminalGender ?? 'X';
  const n = Math.abs(generationDelta);

  if (n === 0) return SAME_GENERATION[key];
  if (generationDelta > 0) {
    return n <= 4 ? ASCENDING[n][key] : distantAncestor(n, key);
  }
  return n <= 4 ? DESCENDING[n][key] : `${n}대손`;
}

/**
 * Last-resort label for a path with no Tier-1 or Tier-2 entry.
 *
 * `chon: 0` means "no numeral" in this codebase's convention (the golden entries with
 * chon 0 — 장인어른, 며느리, 동서 — never carry a number), so the numeral is omitted
 * entirely rather than rendered as a nonsensical "0촌". Note this does NOT mean the
 * relation is necessarily close — the chon-cutoff rule in resolve.js also assigns
 * chon: 0 to any relation reached past the first spouse hop, including genuinely
 * distant ones (e.g. an uncle-by-marriage's own sibling's child) — so the label omits
 * the numeral but must not claim closeness either.
 */
export function genericFallback({ chon, generationDelta, relationClass, terminalGender }) {
  const base = baseTerm(generationDelta, terminalGender);
  const numeral = chon > 0 ? `${chon}촌 ` : '';

  if (relationClass === 'inlaw') {
    return `인척 ${numeral}${base}`;
  }
  return `${numeral}${base}`;
}
