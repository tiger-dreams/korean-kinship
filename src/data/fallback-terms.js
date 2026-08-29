// Tier-2 supplementary term table. Starts empty on purpose (YAGNI) — every entry in
// the ported golden table (src/data/golden-terms.js) already covers common usage
// including most in-law/사돈 vocabulary. Add an entry here only when you have a real,
// justifiable standard term for a specific canonical descriptor (see resolve.js for
// the descriptor key format); otherwise let genericFallback() handle it.
export const FALLBACK_TERMS = {};

export function genericFallback({ chon, generationDelta, relationClass }) {
  const base = generationDelta > 0
    ? '할아버지'
    : generationDelta < 0
      ? '손주'
      : '형제';
  const prefix = relationClass === 'inlaw' ? '인척 ' : '';
  return `${prefix}${chon}촌 ${base}`;
}
