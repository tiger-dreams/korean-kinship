/**
 * Type declarations for @jeongpd/korean-kinship.
 * Hand-written (no build step); kept in sync with src/index.js by
 * tests/types.test.js, which asserts every export declared here exists at
 * runtime with the declared shape.
 */

/** One hop in a relation path, e.g. 'father' in ['father', 'olderBro']. */
export type RelationId =
  | 'father'
  | 'mother'
  | 'olderBro'
  | 'olderSis'
  | 'youngerBro'
  | 'youngerSis'
  | 'son'
  | 'daughter'
  | 'spouse';

/** The speaker's own gender, used to disambiguate gendered terms. */
export type SelfGender = 'M' | 'F';

/** 'blood' for 혈족, 'inlaw' for 인척 (any spouse hop in the path). */
export type RelationClass = 'blood' | 'inlaw';

/**
 * Which side of the family a relative belongs to:
 * 'paternal' (친가), 'maternal' (외가), 'wife' (처가), 'husband' (시가).
 * Undefined when the side cannot be determined (e.g. 사돈, or a spouse-side
 * relation with no selfGender given).
 */
export type Side = 'paternal' | 'maternal' | 'wife' | 'husband';

/** Where the answer came from: see the README section on judging confidence. */
export type ResolveSource = 'golden' | 'fallback-table' | 'generic' | 'self';

export interface ResolveOptions {
  /**
   * The speaker's own gender ('M' or 'F'). Disambiguates terms that depend
   * on it — e.g. your spouse is 아내 if you're male, 남편 if you're female.
   * When omitted, male forms are used (the M-keyed label is the default).
   */
  selfGender?: SelfGender;
}

export interface ResolveResult {
  /** The input path, echoed back (a copy, not the caller's array). */
  path: RelationId[];
  /** The kinship term — the reference form when talking about the person. */
  label: string;
  /** What you say to the person's face (부름말). Often the same as `label`. */
  addressLabel: string;
  /** What you call the person when talking about them (지칭). Often the same as `label`. */
  referenceLabel: string;
  /** What that relative would call you back, when known. */
  reverseLabel?: string;
  /** 촌수 — degree of kinship. 0 means "close family, no numeral". */
  chon: number;
  /** A more formal/written variant of the term, where one exists. */
  formal?: string;
  /** A short usage note, present on golden and Tier-2 entries. */
  note?: string;
  relationClass: RelationClass;
  /** Which side of the family, when it can be determined. */
  side?: Side;
  source: ResolveSource;
}

/**
 * Resolve a relation path to its kinship term.
 * Throws on an empty path or an unknown relation id.
 */
export declare function resolve(path: RelationId[], opts?: ResolveOptions): ResolveResult;

/** The 9 valid relation ids, in display order. */
export declare const relationIds: RelationId[];

/** Korean display labels for the 9 relation ids (e.g. father → '아버지'). */
export declare const relationLabels: Record<RelationId, string>;

/** Korean display labels for the four family sides (e.g. paternal → '친가'). */
export declare const sideLabels: Record<Side, string>;

/** One raw golden-table entry, with its original fields intact. */
export interface GoldenTerm {
  M?: string;
  F?: string;
  rev_M?: string;
  rev_F?: string;
  formal?: string;
  formal_M?: string;
  formal_F?: string;
  chon: number;
  note?: string;
}

/** The raw 145-entry golden table, keyed by dot-joined relation path. */
export declare const termTable: Record<string, GoldenTerm>;

/** What you say to the person's face for a given kinship label. */
export declare function addressLabelFor(label: string): string;

/** What you call the person when talking about them, for a given kinship label. */
export declare function referenceLabelFor(label: string): string;
