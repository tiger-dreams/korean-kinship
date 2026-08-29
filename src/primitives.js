export const PRIMITIVES = {
  father:     { generationDelta: 1,  edgeCost: 1, gender: 'M',  category: 'parent' },
  mother:     { generationDelta: 1,  edgeCost: 1, gender: 'F',  category: 'parent' },
  olderBro:   { generationDelta: 0,  edgeCost: 2, gender: 'M',  category: 'sibling', order: 'older' },
  olderSis:   { generationDelta: 0,  edgeCost: 2, gender: 'F',  category: 'sibling', order: 'older' },
  youngerBro: { generationDelta: 0,  edgeCost: 2, gender: 'M',  category: 'sibling', order: 'younger' },
  youngerSis: { generationDelta: 0,  edgeCost: 2, gender: 'F',  category: 'sibling', order: 'younger' },
  son:        { generationDelta: -1, edgeCost: 1, gender: 'M',  category: 'child' },
  daughter:   { generationDelta: -1, edgeCost: 1, gender: 'F',  category: 'child' },
  spouse:     { generationDelta: 0,  edgeCost: 0, gender: null, category: 'spouse' },
};

export function isValidRelationId(id) {
  return Object.prototype.hasOwnProperty.call(PRIMITIVES, id);
}
