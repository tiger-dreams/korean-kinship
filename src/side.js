// 친가 / 외가 / 처가 / 시가 (side) detection.
//
// Which "side" of the family a relative belongs to, as an English id:
//   'paternal' — 친가 (father's side)
//   'maternal' — 외가 (mother's side)
//   'wife'     — 처가 (wife's family; only when the speaker is male)
//   'husband'  — 시가 (husband's family; only when the speaker is female)
//
// The rule, following the note that used to live in resolve.js: the side is set
// by the first hop that branches off the direct blood line, and only the first
// such hop matters.
//   - Ascending via father first → paternal; via mother first → maternal.
//     (father.mother.olderBro is still paternal: the branch is inside the
//     father's line.)
//   - A spouse hop from the speaker themself → the spouse's family, which is
//     처가 or 시가 depending on opts.selfGender — and unknowable without it.
//   - A spouse hop onto an ancestor joins that ancestor's side
//     (father.spouse, 계모, stays paternal).
//   - A spouse hop onto a sibling joins the speaker's own family, which has no
//     side (olderBro.spouse, 형수, is side-less).
//   - A spouse hop onto a descendant opens a new in-law family — 사돈 — which
//     is none of the four sides (son.spouse.father must NOT come back
//     'paternal' just because it contains a father hop).
//
// Expects a normalized path (see normalizePath in resolve.js): no adjacent
// spouse.spouse pairs, so a 'spouse' hop always means a real change of family.
// Returns undefined when the side cannot be determined.
export function detectSide(path, selfGender) {
  let side;
  let line = 'self'; // 'self' | 'spouse' | 'other' (사돈 and beyond)
  let atSelf = true;
  let generationDelta = 0;

  for (const id of path) {
    if (id === 'father' || id === 'mother') {
      generationDelta += 1;
      atSelf = false;
      // Only the first ascent fixes the side; later parent hops inside the same
      // line (father.mother, mother.father) must not overwrite it.
      if (line === 'self' && side === undefined) {
        side = id === 'father' ? 'paternal' : 'maternal';
      }
    } else if (id === 'son' || id === 'daughter') {
      generationDelta -= 1;
      atSelf = false;
    } else if (id === 'spouse') {
      if (line === 'self') {
        if (atSelf) {
          // The speaker's own spouse: 처가 vs 시가 needs the speaker's gender.
          if (selfGender === 'M') side = 'wife';
          else if (selfGender === 'F') side = 'husband';
          else side = undefined;
          line = 'spouse';
        } else if (generationDelta < 0) {
          // A descendant's spouse: their family is 사돈, not 처가/시가.
          side = undefined;
          line = 'other';
        }
        // generationDelta >= 0 and not at self: an ancestor's or sibling's
        // spouse joins the current side, so nothing changes.
      }
      // Inside the spouse's family or beyond, further spouse hops keep the line.
      atSelf = false;
    } else {
      // A sibling hop: the branch point. The side was already fixed by the
      // ascent prefix (if any); a sibling of the speaker themself has no side.
      atSelf = false;
    }
  }

  return side;
}
