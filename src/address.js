// 부름말(address) vs 지칭(reference) 구분.
//
// Korean kinship has two different words for the same person: what you say to
// their face (부름말) and what you call them when talking about them to someone
// else (지칭). Most of the time they are the same word, but for a curated set of
// relations they differ — most famously 시어머니 (reference) vs 어머니 (address),
// and 장인어른 (reference) vs 아버님 (address).
//
// The golden table (src/data/golden-terms.js) records one `label` per relation,
// which is the reference term — except for a few entries that already bundle both
// forms, e.g. '도련님(시동생)' (address + reference) or '처남(형님)' (reference +
// address). This module is the single place that knows how to split those apart.
//
// Rules, in order of confidence:
// - Only labels listed here differ; anything unlisted returns the label itself
//   for both forms. Terms with no established distinct address form (며느리, 사위,
//   남편, 아내 — addressed by name, or 여보 for a spouse) are deliberately left
//   identical rather than guessed.
// - A '님'/'씨' honorific belongs to the address form: the label keeps it
//   ('형수님', '제수씨'), the reference form drops it ('형수', '제수').
// - For the parenthesised golden labels the two forms are already in the data —
//   but which side is which varies per entry ('도련님(시동생)' is address-first,
//   '처남(형님)' is reference-first), so each is listed explicitly instead of
//   applying one blanket parenthesis rule.
// - '외' (maternal-side) is a reference-only marker: you address your maternal
//   uncle as 삼촌, your maternal grandmother as 할머니.
const ADDRESS_OVERRIDES = {
  // 시부모 / 장인·장모 — the 시/장인·장모 prefix is reference-only.
  '시아버지': { address: '아버지' },
  '시어머니': { address: '어머니' },
  '장인어른': { address: '아버님' },
  '장모님': { address: '어머님' },

  // 외가 — the 외 prefix is reference-only.
  '외할아버지': { address: '할아버지' },
  '외할머니': { address: '할머니' },
  '작은외할아버지': { address: '작은할아버지' },
  '작은외할머니': { address: '작은할머니' },
  '큰외할아버지': { address: '큰할아버지' },
  '큰외할머니': { address: '큰할머니' },
  '진외할아버지': { address: '할아버지' },
  '진외할머니': { address: '할머니' },
  '외증조할아버지': { address: '증조할아버지' },
  '외증조할머니': { address: '증조할머니' },
  '외삼촌': { address: '삼촌' },
  '외숙모': { address: '숙모' },

  // Parenthesised golden labels — both forms are in the data; the split is
  // per-entry because the convention is not consistent (see the note above).
  '도련님(시동생)': { address: '도련님', reference: '시동생' },
  '아가씨(시누이)': { address: '아가씨', reference: '시누이' },
  '형님(시누이)': { address: '형님', reference: '시누이' },
  '처남(형님)': { address: '형님', reference: '처남' },
  '동서(형님)': { address: '형님', reference: '동서' },
  '새언니(올케)': { address: '새언니', reference: '올케' },

  // Honorific-stripped reference forms — the label keeps the address honorific.
  '형수님': { reference: '형수' },
  '아주버님': { reference: '아주버니' },
  '제수씨': { reference: '제수' },
  '사촌 형수님': { reference: '사촌형수' },
  '사촌 제수씨': { reference: '사촌제수' },
  '사촌 새언니': { reference: '사촌 올케' },
  '고종사촌 형수님': { reference: '고종사촌형수' },
  '고종사촌 제수씨': { reference: '고종사촌제수' },
  '고종사촌 새언니': { reference: '고종사촌 올케' },
  '외종사촌 형수님': { reference: '외종사촌형수' },
  '외종사촌 제수씨': { reference: '외종사촌제수' },
  '외종사촌 새언니': { reference: '외종사촌 올케' },
  '이종사촌 형수님': { reference: '이종사촌형수' },
  '이종사촌 제수씨': { reference: '이종사촌제수' },
  '이종사촌 새언니': { reference: '이종사촌 올케' },
};

/** What you say to the person's face. Falls back to the label itself. */
export function addressLabelFor(label) {
  return ADDRESS_OVERRIDES[label]?.address ?? label;
}

/** What you call the person when talking about them to someone else. Falls back to the label itself. */
export function referenceLabelFor(label) {
  return ADDRESS_OVERRIDES[label]?.reference ?? label;
}
