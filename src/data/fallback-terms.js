// Tier-2 supplementary term table.
//
// Unlike Tier 1 (the golden table), Tier-2 entries are keyed by the full
// dot-joined relation path, not by a coarse descriptor: an earlier design keyed
// them by [generationDelta, relationClass, olderYounger], but that key cannot
// tell 큰아버지 from 외삼촌 (both "1|blood|older"), so no entry could ever be
// added safely. Path keys have no such ambiguity.
//
// Every entry here follows a naming pattern already established by a golden
// entry for the parallel relation — the entry is a systematic completion, not a
// new coinage:
//   - Cousin spouses: the golden table covers the paternal-uncle line
//     (father.olderBro/youngerBro.*.spouse → 사촌 형수님/제수씨/매형/매제 …).
//     The same four spouse terms apply to the other three cousin lines, with
//     the cousin prefix swapped: 고종사촌 (father's sisters), 외종사촌
//     (mother's brothers), 이종사촌 (mother's sisters). Reverse labels follow
//     the same swap (사촌 시동생 → 고종사촌 시동생, …).
//   - A sister's child's spouse: the golden table has the brother's line
//     (olderBro.son.spouse → 조카며느리, olderBro.daughter.spouse → 조카사위).
//     A sister's child is the same 조카/생질, so the same terms apply. The
//     reverse label is omitted here on purpose: the golden reverse
//     ('삼촌어른/작은아버님' vs '고모님') is specific to the paternal line,
//     and the maternal-line equivalent is not established well enough to copy.
//   - chon is NOT stored per entry: resolve() takes it from walkPath(), the
//     plain edge sum, which matches the golden analogs (4 for a cousin's
//     spouse, 3 for a nephew/niece's spouse).
//
// What is deliberately NOT here, and why:
//   - father.spouse / mother.spouse (아버지/어머니의 배우자): genuinely
//     ambiguous — it is your own mother/father, or a step-parent — so the
//     generic fallback's answer is left to stand rather than guessed.
//   - spouse.son / spouse.daughter (배우자의 자녀): 의붓아들/의붓딸 exists but
//     is dated and sensitive, and the path cannot tell a stepchild from a
//     child of a previous marriage in any finer detail.
//   - Paths that collapse to a shorter equivalent (olderBro.father → 아버지):
//     handled by normalizePath() in resolve.js instead of by table entries.
export const FALLBACK_TERMS = {
  // 고종사촌 — father's sisters' children (cf. 사촌 … in the golden table).
  'father.olderSis.son.spouse': {
    M: '고종사촌 형수님', F: '고종사촌 새언니',
    rev_M: '고종사촌 시동생', rev_F: '고종사촌 시누이',
    note: '고종사촌 형의 아내',
  },
  'father.olderSis.daughter.spouse': {
    M: '고종사촌 매형', F: '고종사촌 형부',
    rev_M: '고종사촌 처남', rev_F: '고종사촌 처제',
    note: '고종사촌 누나의 남편',
  },
  'father.youngerSis.son.spouse': {
    M: '고종사촌 제수씨', F: '고종사촌 올케',
    rev_M: '고종사촌 아주버님', rev_F: '고종사촌 형님',
    note: '고종사촌 동생의 아내',
  },
  'father.youngerSis.daughter.spouse': {
    M: '고종사촌 매제', F: '고종사촌 제부',
    rev_M: '고종사촌 처남', rev_F: '고종사촌 처형',
    note: '고종사촌 여동생의 남편',
  },

  // 외종사촌 — mother's brothers' children.
  'mother.olderBro.son.spouse': {
    M: '외종사촌 형수님', F: '외종사촌 새언니',
    rev_M: '외종사촌 시동생', rev_F: '외종사촌 시누이',
    note: '외종사촌 형의 아내',
  },
  'mother.olderBro.daughter.spouse': {
    M: '외종사촌 매형', F: '외종사촌 형부',
    rev_M: '외종사촌 처남', rev_F: '외종사촌 처제',
    note: '외종사촌 누나의 남편',
  },
  'mother.youngerBro.son.spouse': {
    M: '외종사촌 제수씨', F: '외종사촌 올케',
    rev_M: '외종사촌 아주버님', rev_F: '외종사촌 형님',
    note: '외종사촌 동생의 아내',
  },
  'mother.youngerBro.daughter.spouse': {
    M: '외종사촌 매제', F: '외종사촌 제부',
    rev_M: '외종사촌 처남', rev_F: '외종사촌 처형',
    note: '외종사촌 여동생의 남편',
  },

  // 이종사촌 — mother's sisters' children.
  'mother.olderSis.son.spouse': {
    M: '이종사촌 형수님', F: '이종사촌 새언니',
    rev_M: '이종사촌 시동생', rev_F: '이종사촌 시누이',
    note: '이종사촌 형의 아내',
  },
  'mother.olderSis.daughter.spouse': {
    M: '이종사촌 매형', F: '이종사촌 형부',
    rev_M: '이종사촌 처남', rev_F: '이종사촌 처제',
    note: '이종사촌 누나의 남편',
  },
  'mother.youngerSis.son.spouse': {
    M: '이종사촌 제수씨', F: '이종사촌 올케',
    rev_M: '이종사촌 아주버님', rev_F: '이종사촌 형님',
    note: '이종사촌 동생의 아내',
  },
  'mother.youngerSis.daughter.spouse': {
    M: '이종사촌 매제', F: '이종사촌 제부',
    rev_M: '이종사촌 처남', rev_F: '이종사촌 처형',
    note: '이종사촌 여동생의 남편',
  },

  // A sister's child's spouse — same 조카며느리/조카사위 as the brother's line.
  'olderSis.son.spouse': {
    M: '조카며느리', F: '조카며느리',
    note: '누나/언니의 아들의 아내',
  },
  'olderSis.daughter.spouse': {
    M: '조카사위', F: '조카사위',
    note: '누나/언니의 딸의 남편',
  },
  'youngerSis.son.spouse': {
    M: '조카며느리', F: '조카며느리',
    note: '여동생의 아들의 아내',
  },
  'youngerSis.daughter.spouse': {
    M: '조카사위', F: '조카사위',
    note: '여동생의 딸의 남편',
  },
};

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
 * relation is necessarily close — it only means no numeral applies.
 */
export function genericFallback({ chon, generationDelta, relationClass, terminalGender }) {
  const base = baseTerm(generationDelta, terminalGender);
  const numeral = chon > 0 ? `${chon}촌 ` : '';

  if (relationClass === 'inlaw') {
    return `인척 ${numeral}${base}`;
  }
  return `${numeral}${base}`;
}
