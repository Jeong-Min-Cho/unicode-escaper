import type { FilterFunction } from './types.js';

/**
 * ASCII range: 0x00-0x7F
 */
const ASCII_MAX = 0x7f;

/**
 * Latin-1 range: 0x00-0xFF
 */
const LATIN1_MAX = 0xff;

/**
 * BMP range: 0x0000-0xFFFF
 */
const BMP_MAX = 0xffff;

/**
 * Surrogate range
 */
const SURROGATE_HIGH_START = 0xd800;
const SURROGATE_HIGH_END = 0xdbff;
const SURROGATE_LOW_START = 0xdc00;
const SURROGATE_LOW_END = 0xdfff;

/**
 * Returns true if the character is in the ASCII range (0x00-0x7F)
 */
export const isAscii: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint <= ASCII_MAX;
};

/**
 * Returns true if the character is NOT in the ASCII range
 */
export const isNotAscii: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint > ASCII_MAX;
};

/**
 * Returns true if the character is in the Latin-1 range (0x00-0xFF)
 */
export const isLatin1: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint <= LATIN1_MAX;
};

/**
 * Returns true if the character is NOT in the Latin-1 range
 */
export const isNotLatin1: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint > LATIN1_MAX;
};

/**
 * Returns true if the character is in the BMP (0x0000-0xFFFF)
 */
export const isBmp: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint <= BMP_MAX;
};

/**
 * Returns true if the character is NOT in the BMP (supplementary planes)
 */
export const isNotBmp: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint > BMP_MAX;
};

/**
 * Returns true if the character is a high surrogate (0xD800-0xDBFF)
 */
export const isHighSurrogate: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint >= SURROGATE_HIGH_START && codePoint <= SURROGATE_HIGH_END;
};

/**
 * Returns true if the character is a low surrogate (0xDC00-0xDFFF)
 */
export const isLowSurrogate: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint >= SURROGATE_LOW_START && codePoint <= SURROGATE_LOW_END;
};

/**
 * Returns true if the character is any surrogate (0xD800-0xDFFF)
 */
export const isSurrogate: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint >= SURROGATE_HIGH_START && codePoint <= SURROGATE_LOW_END;
};

/**
 * Returns true if the character is a printable ASCII character (0x20-0x7E)
 */
export const isPrintableAscii: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint >= 0x20 && codePoint <= 0x7e;
};

/**
 * Returns true if the character is NOT a printable ASCII character
 */
export const isNotPrintableAscii: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint < 0x20 || codePoint > 0x7e;
};

/**
 * Returns true if the character is a control character (0x00-0x1F or 0x7F)
 */
export const isControl: FilterFunction = (_char: string, codePoint: number): boolean => {
  return codePoint <= 0x1f || codePoint === 0x7f;
};

/**
 * Returns true if the character is a whitespace character
 */
export const isWhitespace: FilterFunction = (char: string, _codePoint: number): boolean => {
  return /\s/.test(char);
};

/**
 * Creates a filter that matches characters within a specific range
 */
export function inRange(start: number, end: number): FilterFunction {
  return (_char: string, codePoint: number): boolean => {
    return codePoint >= start && codePoint <= end;
  };
}

/**
 * Creates a filter that matches characters outside a specific range
 */
export function notInRange(start: number, end: number): FilterFunction {
  return (_char: string, codePoint: number): boolean => {
    return codePoint < start || codePoint > end;
  };
}

/**
 * Creates a filter that matches any of the specified characters
 */
export function oneOf(chars: string): FilterFunction {
  const charSet = new Set([...chars]);
  return (char: string, _codePoint: number): boolean => {
    return charSet.has(char);
  };
}

/**
 * Creates a filter that matches none of the specified characters
 */
export function noneOf(chars: string): FilterFunction {
  const charSet = new Set([...chars]);
  return (char: string, _codePoint: number): boolean => {
    return !charSet.has(char);
  };
}

/**
 * Combines multiple filters with AND logic (all must return true)
 */
export function and(...filters: FilterFunction[]): FilterFunction {
  return (char: string, codePoint: number): boolean => {
    return filters.every((filter) => filter(char, codePoint));
  };
}

/**
 * Combines multiple filters with OR logic (any must return true)
 */
export function or(...filters: FilterFunction[]): FilterFunction {
  return (char: string, codePoint: number): boolean => {
    return filters.some((filter) => filter(char, codePoint));
  };
}

/**
 * Negates a filter
 */
export function not(filter: FilterFunction): FilterFunction {
  return (char: string, codePoint: number): boolean => {
    return !filter(char, codePoint);
  };
}

/**
 * Always returns true (escape all characters)
 */
export const all: FilterFunction = (): boolean => true;

/**
 * Always returns false (escape no characters)
 */
export const none: FilterFunction = (): boolean => false;
