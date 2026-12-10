export { resolve } from './resolve.js';
export { GOLDEN_TERMS as termTable } from './data/golden-terms.js';
export { relationLabels, sideLabels } from './labels.js';
export { addressLabelFor, referenceLabelFor } from './address.js';
import { PRIMITIVES } from './primitives.js';

export const relationIds = Object.keys(PRIMITIVES);
