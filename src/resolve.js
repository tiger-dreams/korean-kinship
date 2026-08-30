import { PRIMITIVES, isValidRelationId } from './primitives.js';
import { GOLDEN_TERMS } from './data/golden-terms.js';
import { FALLBACK_TERMS, genericFallback } from './data/fallback-terms.js';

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

// The descriptor key deliberately omits 친가/외가/처가/시가 `side`. Detecting it
// correctly means finding the first hop that branches off the direct blood line (and
// 처가 vs 시가 depends on opts.selfGender) — the previous implementation instead took
// any father/mother hop at any position, which mis-tagged 사돈 paths like
// son.spouse.father as 'paternal'. FALLBACK_TERMS is empty, so no entry needs side
// yet; add it here, correctly, alongside the first Tier-2 entry that actually keys on it.
function descriptorKey({ generationDelta, relationClass, olderYounger }) {
  return [generationDelta, relationClass, olderYounger ?? '-'].join('|');
}

export function resolve(path, opts = {}) {
  assertValidPath(path);
  const selfGender = opts.selfGender;

  const exact = GOLDEN_TERMS[path.join('.')];
  if (exact) {
    return {
      path: [...path],
      label: pickBySelfGender(exact, selfGender),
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
      relationClass: path.includes('spouse') ? 'inlaw' : 'blood',
      source: 'golden',
    };
  }

  const descriptor = walkPath(path);
  const key = descriptorKey(descriptor);
  const fallback = FALLBACK_TERMS[key];
  if (fallback) {
    return {
      path: [...path],
      label: pickBySelfGender(fallback, selfGender),
      reverseLabel: fallback.rev_M !== undefined
        ? pickBySelfGender({ M: fallback.rev_M, F: fallback.rev_F }, selfGender)
        : undefined,
      chon: descriptor.chon,
      relationClass: descriptor.relationClass,
      source: 'fallback-table',
    };
  }

  return {
    path: [...path],
    label: genericFallback(descriptor),
    chon: descriptor.chon,
    relationClass: descriptor.relationClass,
    source: 'generic',
  };
}
