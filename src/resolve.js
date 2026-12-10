import { PRIMITIVES, isValidRelationId } from './primitives.js';
import { GOLDEN_TERMS } from './data/golden-terms.js';
import { FALLBACK_TERMS, genericFallback } from './data/fallback-terms.js';
import { addressLabelFor, referenceLabelFor } from './address.js';
import { detectSide } from './side.js';

function assertValidPath(path) {
  if (!Array.isArray(path) || path.length === 0) {
    throw new Error('resolve() requires a non-empty array of relation ids');
  }
  for (const id of path) {
    if (!isValidRelationId(id)) {
      throw new Error(`Unknown relation id: "${id}"`);
    }
  }
}

function pickBySelfGender(record, selfGender) {
  if (selfGender === 'F' && record.F !== undefined) return record.F;
  if (selfGender === 'M' && record.M !== undefined) return record.M;
  return record.M ?? record.F;
}

const SIBLING_IDS = new Set(['olderBro', 'olderSis', 'youngerBro', 'youngerSis']);
const CHILD_IDS = new Set(['son', 'daughter']);

// Collapse hops that provably describe the same person as a shorter path, so
// lookups and chon arithmetic see the relation the user actually meant:
//   - Adjacent spouse pairs cancel: your spouse's spouse is you
//     (spouse.spouse → [], spouse.spouse.spouse → spouse).
//   - A sibling hop followed by a parent hop drops the sibling: your sibling's
//     parent is your parent (olderBro.father → father, and the same inside any
//     longer chain, e.g. spouse.olderBro.father → spouse.father).
//   - A child hop followed by a sibling hop drops to that child, gendered by
//     the sibling hop: your child's sibling is your child
//     (son.olderSis → daughter, daughter.youngerBro → son).
// These are equivalences of the relationship graph itself, not guesses about
// terms — and they are deliberately narrow. Ambiguous collapses are NOT done:
// father.spouse (your mother, or a stepmother) and spouse.son (a stepchild, or
// a previous marriage's child) stay as written and fall through to the generic
// tier. Verified by test: normalizePath() leaves every one of the 145 golden
// keys unchanged, so no golden lookup can ever be shadowed by this.
export function normalizePath(path) {
  const stack = [];
  for (const id of path) {
    const top = stack.length > 0 ? stack[stack.length - 1] : undefined;
    if (id === 'spouse' && top === 'spouse') {
      stack.pop();
      continue;
    }
    if ((id === 'father' || id === 'mother') && SIBLING_IDS.has(top)) {
      stack.pop();
      stack.push(id);
      continue;
    }
    if (SIBLING_IDS.has(id) && CHILD_IDS.has(top)) {
      stack.pop();
      stack.push(id === 'olderBro' || id === 'youngerBro' ? 'son' : 'daughter');
      continue;
    }
    stack.push(id);
  }
  return stack;
}

// Exported for the compositional-rule tests only — not re-exported from src/index.js,
// and package `exports` blocks deep imports, so this is not public API.
export function walkPath(path) {
  let generationDelta = 0;
  let chonEdges = 0;
  let relationClass = 'blood';
  let olderYounger = null;
  // Gender of the person the path lands on. Every primitive but `spouse` fixes it
  // outright; a spouse hop flips it (null stays null — a path of nothing but spouse
  // hops has no gendered person to anchor on).
  let terminalGender = null;

  for (const id of path) {
    const rel = PRIMITIVES[id];
    generationDelta += rel.generationDelta;
    chonEdges += rel.edgeCost;

    if (rel.category === 'sibling') {
      olderYounger = rel.order;
    }

    if (rel.category === 'spouse') {
      relationClass = 'inlaw';
      if (terminalGender !== null) {
        terminalGender = terminalGender === 'M' ? 'F' : 'M';
      }
    } else {
      terminalGender = rel.gender;
    }
  }

  // 촌수 here is always the plain edge sum — spouse hops cost nothing (부부는
  // 무촌), so a spouse's blood relatives count from the spouse exactly as a
  // careful speaker would by hand (배우자의 오빠의 딸의 딸 = 0+2+1+1 = 4촌).
  //
  // The golden table (Tier 1) separately encodes a real but *uncomputable*
  // convention: Korean omits the number entirely for a specific, curated set of
  // close relations (며느리, 처남, 사돈 — the golden entries with chon: 0). That
  // convention does not generalize into a formula — an earlier version of this
  // function tried to derive one ("zero any hop past the first spouse hop") and
  // it silently mis-scored genuine 4th-degree relatives like the example above
  // as chon 0. Since Tier 1 always resolves before walkPath() ever runs, this
  // function doesn't need to reproduce that convention — it only has to be
  // arithmetically correct for paths the golden table doesn't already cover.
  return { generationDelta, relationClass, olderYounger, chon: chonEdges, terminalGender };
}

function withAddressAndSide(result, label, path, selfGender) {
  return {
    ...result,
    addressLabel: addressLabelFor(label),
    referenceLabel: referenceLabelFor(label),
    side: detectSide(path, selfGender),
  };
}

export function resolve(path, opts = {}) {
  assertValidPath(path);
  const selfGender = opts.selfGender;
  // Lookups run on the normalized path; result.path still echoes the caller's
  // original input, as documented.
  const normalized = normalizePath(path);

  if (normalized.length === 0) {
    // Only spouse hops, in pairs: the path lands back on the speaker themself.
    return {
      path: [...path],
      label: '본인',
      addressLabel: '본인',
      referenceLabel: '본인',
      reverseLabel: '본인',
      chon: 0,
      relationClass: 'blood',
      side: undefined,
      source: 'self',
    };
  }

  const exact = GOLDEN_TERMS[normalized.join('.')];
  if (exact) {
    const label = pickBySelfGender(exact, selfGender);
    return withAddressAndSide({
      path: [...path],
      label,
      reverseLabel: exact.rev_M !== undefined
        ? pickBySelfGender({ M: exact.rev_M, F: exact.rev_F }, selfGender)
        : undefined,
      chon: exact.chon,
      formal: exact.formal !== undefined
        ? exact.formal
        : (exact.formal_M !== undefined || exact.formal_F !== undefined
          ? pickBySelfGender({ M: exact.formal_M, F: exact.formal_F }, selfGender)
          : undefined),
      note: exact.note,
      // Golden entries don't record it, but the same rule the compositional path uses
      // applies: any spouse hop anywhere in the chain makes it an in-law relation.
      relationClass: normalized.includes('spouse') ? 'inlaw' : 'blood',
      source: 'golden',
    }, label, normalized, selfGender);
  }

  const fallback = FALLBACK_TERMS[normalized.join('.')];
  if (fallback) {
    const descriptor = walkPath(normalized);
    const label = pickBySelfGender(fallback, selfGender);
    return withAddressAndSide({
      path: [...path],
      label,
      reverseLabel: fallback.rev_M !== undefined
        ? pickBySelfGender({ M: fallback.rev_M, F: fallback.rev_F }, selfGender)
        : undefined,
      chon: descriptor.chon,
      note: fallback.note,
      relationClass: descriptor.relationClass,
      source: 'fallback-table',
    }, label, normalized, selfGender);
  }

  const descriptor = walkPath(normalized);
  const label = genericFallback(descriptor);
  return withAddressAndSide({
    path: [...path],
    label,
    chon: descriptor.chon,
    relationClass: descriptor.relationClass,
    source: 'generic',
  }, label, normalized, selfGender);
}
