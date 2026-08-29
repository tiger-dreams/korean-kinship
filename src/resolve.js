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
  let bloodChonSoFar = 0;
  let bloodChonAtFirstSpouse = null;
  let firstSpouseIndex = null;
  let relationClass = 'blood';
  let olderYounger = null;
  let side = null;
  // Gender of the person the path lands on. Every primitive but `spouse` fixes it
  // outright; a spouse hop flips it (null stays null — a path of nothing but spouse
  // hops has no gendered person to anchor on).
  let terminalGender = null;

  for (const [index, id] of path.entries()) {
    const rel = PRIMITIVES[id];
    generationDelta += rel.generationDelta;
    chonEdges += rel.edgeCost;

    if (rel.category === 'sibling') {
      olderYounger = rel.order;
    }

    if (rel.category === 'spouse') {
      if (firstSpouseIndex === null) {
        firstSpouseIndex = index;
        bloodChonAtFirstSpouse = bloodChonSoFar;
      }
      relationClass = 'inlaw';
      if (terminalGender !== null) {
        terminalGender = terminalGender === 'M' ? 'F' : 'M';
      }
    } else {
      bloodChonSoFar += rel.edgeCost;
      terminalGender = rel.gender;
    }

    if (side === null) {
      if (id === 'father') side = 'paternal';
      else if (id === 'mother') side = 'maternal';
    }
  }

  // In-law 촌수 is not the blood chon carried through. Korean puts no number on a
  // relation once the chain crosses into another family: any hop *after* the first
  // spouse hop (a second marriage link, or a blood hop taken from the spouse's own
  // family — 사돈 territory) reports chon 0, as does a spouse hop onto a close blood
  // relative (chon ≤ 2 at that point: self, child, sibling). Only a spouse hop onto a
  // distant blood relative with nothing after it keeps that relative's own chon
  // (큰아버지 3촌 → 큰어머니 3촌).
  const hopsAfterFirstSpouse = firstSpouseIndex === null
    ? 0
    : path.length - 1 - firstSpouseIndex;

  const chon = relationClass === 'inlaw'
    ? ((hopsAfterFirstSpouse > 0 || bloodChonAtFirstSpouse <= 2) ? 0 : bloodChonAtFirstSpouse)
    : chonEdges;

  return { generationDelta, relationClass, olderYounger, side, chon, terminalGender };
}

function descriptorKey({ generationDelta, relationClass, olderYounger, side }) {
  return [generationDelta, relationClass, olderYounger ?? '-', side ?? '-'].join('|');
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
