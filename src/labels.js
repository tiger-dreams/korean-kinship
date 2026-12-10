// Korean display labels for the 9 relation ids, and for the four family sides.
// Previously these lived only as a local LABELS object in demo/demo.js; they are
// exported here so any consumer building a relation picker uses the same words
// as the demo instead of defining their own copy.
export const relationLabels = {
  father: '아버지',
  mother: '어머니',
  olderBro: '형/오빠',
  olderSis: '누나/언니',
  youngerBro: '남동생',
  youngerSis: '여동생',
  son: '아들',
  daughter: '딸',
  spouse: '배우자',
};

export const sideLabels = {
  paternal: '친가',
  maternal: '외가',
  wife: '처가',
  husband: '시가',
};
