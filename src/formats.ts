import type { EscapeFormat } from './types.js';

/**
 * Converts a code point to a hex string with specified padding and case
 */
function toHex(codePoint: number, minLength: number, uppercase: boolean): string {
  const hex = codePoint.toString(16);
  const padded = hex.padStart(minLength, '0');
  return uppercase ? padded.toUpperCase() : padded.toLowerCase();
}

/**
 * Converts a code point to surrogate pair if needed
 */
function toSurrogatePair(codePoint: number): [number, number] {
  const offset = codePoint - 0x10000;
  const highSurrogate = 0xd800 + (offset >> 10);
  const lowSurrogate = 0xdc00 + (offset & 0x3ff);
  return [highSurrogate, lowSurrogate];
}

/**
 * Format escape functions - convert a code point to its escaped representation
 */
export const formatters: Record<EscapeFormat, (codePoint: number, uppercase: boolean) => string> = {
  /**
   * Unicode escape: \uXXXX for BMP, surrogate pairs for non-BMP
   */
  unicode: (codePoint: number, uppercase: boolean): string => {
    if (codePoint <= 0xffff) {
      return `\\u${toHex(codePoint, 4, uppercase)}`;
    }
    // Non-BMP: use surrogate pairs
    const [high, low] = toSurrogatePair(codePoint);
    return `\\u${toHex(high, 4, uppercase)}\\u${toHex(low, 4, uppercase)}`;
  },

  /**
   * ES6 Unicode escape: \u{XXXXX} - supports full Unicode range
   */
  'unicode-es6': (codePoint: number, uppercase: boolean): string => {
    return `\\u{${toHex(codePoint, 1, uppercase)}}`;
  },

  /**
   * Hex escape: \xNN - only valid for 0x00-0xFF
   */
  hex: (codePoint: number, uppercase: boolean): string => {
    if (codePoint > 0xff) {
      // Fall back to unicode format for characters outside hex range
      return formatters.unicode(codePoint, uppercase);
    }
    return `\\x${toHex(codePoint, 2, uppercase)}`;
  },

  /**
   * HTML hex entity: &#xNNNN;
   */
  'html-hex': (codePoint: number, uppercase: boolean): string => {
    return `&#x${toHex(codePoint, 1, uppercase)};`;
  },

  /**
   * HTML decimal entity: &#NNNN;
   */
  'html-decimal': (codePoint: number, _uppercase: boolean): string => {
    return `&#${codePoint};`;
  },

  /**
   * Code point notation: U+XXXX
   */
  codepoint: (codePoint: number, uppercase: boolean): string => {
    return `U+${toHex(codePoint, 4, uppercase)}`;
  },
};

/**
 * Regular expressions to match each escape format
 */
export const unescapePatterns: Record<EscapeFormat, RegExp> = {
  // Matches \uXXXX including surrogate pairs
  unicode: /\\u([0-9A-Fa-f]{4})/g,

  // Matches \u{X} to \u{XXXXXX}
  'unicode-es6': /\\u\{([0-9A-Fa-f]{1,6})\}/g,

  // Matches \xNN
  hex: /\\x([0-9A-Fa-f]{2})/g,

  // Matches &#xNNNN;
  'html-hex': /&#x([0-9A-Fa-f]+);/gi,

  // Matches &#NNNN;
  'html-decimal': /&#(\d+);/g,

  // Matches U+XXXX
  codepoint: /U\+([0-9A-Fa-f]{4,6})/gi,
};

/**
 * Combined pattern that matches all escape formats
 */
export const combinedUnescapePattern =
  /\\u\{([0-9A-Fa-f]{1,6})\}|\\u([0-9A-Fa-f]{4})|\\x([0-9A-Fa-f]{2})|&#x([0-9A-Fa-f]+);|&#(\d+);|U\+([0-9A-Fa-f]{4,6})/gi;

/**
 * Pattern to match surrogate pairs in unicode format
 */
export const surrogatePairPattern = /\\u([Dd][89AaBb][0-9A-Fa-f]{2})\\u([Dd][CcDdEeFf][0-9A-Fa-f]{2})/g;

/**
 * Validates if a code point is valid Unicode
 */
export function isValidCodePoint(codePoint: number): boolean {
  return codePoint >= 0 && codePoint <= 0x10ffff;
}

/**
 * Validates if a code point is a valid surrogate
 */
export function isSurrogateCodePoint(codePoint: number): boolean {
  return codePoint >= 0xd800 && codePoint <= 0xdfff;
}

/**
 * Converts surrogate pair to code point
 */
export function surrogateToCodePoint(high: number, low: number): number {
  return ((high - 0xd800) << 10) + (low - 0xdc00) + 0x10000;
}
