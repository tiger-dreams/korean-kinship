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

function walkPath(path) {
  let generationDelta = 0;
  let chonEdges = 0;
  let bloodChonSoFar = 0;
  let bloodChonAtFirstSpouse = null;
  let spouseHops = 0;
  let relationClass = 'blood';
  let olderYounger = null;
  let side = null;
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
      spouseHops += 1;
      if (bloodChonAtFirstSpouse === null) {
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

  const chon = relationClass === 'inlaw'
    ? ((spouseHops > 1 || bloodChonAtFirstSpouse <= 2) ? 0 : bloodChonAtFirstSpouse)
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
      path,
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
      source: 'golden',
    };
  }

  const descriptor = walkPath(path);
  const key = descriptorKey(descriptor);
  const fallback = FALLBACK_TERMS[key];
  if (fallback) {
    return {
      path,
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
    path,
    label: genericFallback(descriptor),
    chon: descriptor.chon,
    relationClass: descriptor.relationClass,
    source: 'generic',
  };
}
