import type { CharacterInfo } from './types.js';

/**
 * Gets the Unicode code point of a character
 *
 * @param char - The character (can be a surrogate pair)
 * @returns The code point, or undefined if invalid
 */
export function getCodePoint(char: string): number | undefined {
  if (typeof char !== 'string' || char.length === 0) {
    return undefined;
  }
  return char.codePointAt(0);
}

/**
 * Creates a character from a code point
 *
 * @param codePoint - The Unicode code point
 * @returns The character
 * @throws If the code point is invalid
 */
export function fromCodePoint(codePoint: number): string {
  if (typeof codePoint !== 'number' || !Number.isInteger(codePoint)) {
    throw new TypeError('Code point must be an integer');
  }
  if (codePoint < 0 || codePoint > 0x10ffff) {
    throw new RangeError(`Invalid code point: ${codePoint}`);
  }
  return String.fromCodePoint(codePoint);
}

/**
 * Checks if a character is in the ASCII range (0x00-0x7F)
 */
export function isAscii(char: string): boolean {
  const codePoint = getCodePoint(char);
  return codePoint !== undefined && codePoint <= 0x7f;
}

/**
 * Checks if a character is in the Latin-1 range (0x00-0xFF)
 */
export function isLatin1(char: string): boolean {
  const codePoint = getCodePoint(char);
  return codePoint !== undefined && codePoint <= 0xff;
}

/**
 * Checks if a character is in the BMP (0x0000-0xFFFF)
 */
export function isBmp(char: string): boolean {
  const codePoint = getCodePoint(char);
  return codePoint !== undefined && codePoint <= 0xffff;
}

/**
 * Checks if a code point is a high surrogate (0xD800-0xDBFF)
 */
export function isHighSurrogate(codePoint: number): boolean {
  return codePoint >= 0xd800 && codePoint <= 0xdbff;
}

/**
 * Checks if a code point is a low surrogate (0xDC00-0xDFFF)
 */
export function isLowSurrogate(codePoint: number): boolean {
  return codePoint >= 0xdc00 && codePoint <= 0xdfff;
}

/**
 * Checks if a code point is any surrogate (0xD800-0xDFFF)
 */
export function isSurrogate(codePoint: number): boolean {
  return codePoint >= 0xd800 && codePoint <= 0xdfff;
}

/**
 * Gets detailed information about a character
 */
export function getCharInfo(char: string): CharacterInfo | undefined {
  const codePoint = getCodePoint(char);
  if (codePoint === undefined) {
    return undefined;
  }

  return {
    char,
    codePoint,
    hex: codePoint.toString(16).toUpperCase().padStart(4, '0'),
    isAscii: codePoint <= 0x7f,
    isBmp: codePoint <= 0xffff,
    isLatin1: codePoint <= 0xff,
    isHighSurrogate: codePoint >= 0xd800 && codePoint <= 0xdbff,
    isLowSurrogate: codePoint >= 0xdc00 && codePoint <= 0xdfff,
    utf16Length: char.length,
  };
}

/**
 * Iterates over characters in a string, yielding code points
 * (handles surrogate pairs correctly)
 */
export function* iterateCodePoints(input: string): Generator<{ char: string; codePoint: number; index: number }> {
  let index = 0;
  for (const char of input) {
    const codePoint = char.codePointAt(0);
    if (codePoint !== undefined) {
      yield { char, codePoint, index };
    }
    index++;
  }
}

/**
 * Converts a string to an array of code points
 */
export function toCodePoints(input: string): number[] {
  const codePoints: number[] = [];
  for (const char of input) {
    const codePoint = char.codePointAt(0);
    if (codePoint !== undefined) {
      codePoints.push(codePoint);
    }
  }
  return codePoints;
}

/**
 * Converts an array of code points to a string
 */
export function fromCodePoints(codePoints: number[]): string {
  return String.fromCodePoint(...codePoints);
}

/**
 * Gets the length of a string in code points (not UTF-16 code units)
 */
export function codePointLength(input: string): number {
  return [...input].length;
}

/**
 * Converts a code point to its hex representation with optional prefix
 */
export function toHex(codePoint: number, options: { prefix?: string; minLength?: number; uppercase?: boolean } = {}): string {
  const { prefix = '', minLength = 4, uppercase = true } = options;
  let hex = codePoint.toString(16);
  hex = hex.padStart(minLength, '0');
  hex = uppercase ? hex.toUpperCase() : hex.toLowerCase();
  return prefix + hex;
}

/**
 * Parses a hex string (with or without prefix) to a code point
 */
export function parseHex(hex: string): number | undefined {
  // Remove common prefixes
  const cleaned = hex.replace(/^(0x|U\+|\\u\{?|&#x)/i, '').replace(/[}\;]$/, '');
  const codePoint = parseInt(cleaned, 16);
  if (isNaN(codePoint) || codePoint < 0 || codePoint > 0x10ffff) {
    return undefined;
  }
  return codePoint;
}

/**
 * Validates if a string contains only valid Unicode characters
 * (no unpaired surrogates)
 */
export function isValidUnicode(input: string): boolean {
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (isHighSurrogate(code)) {
      // Must be followed by a low surrogate
      if (i + 1 >= input.length || !isLowSurrogate(input.charCodeAt(i + 1))) {
        return false;
      }
      i++; // Skip the low surrogate
    } else if (isLowSurrogate(code)) {
      // Low surrogate without preceding high surrogate
      return false;
    }
  }
  return true;
}

/**
 * Normalizes a string to NFC form
 */
export function normalizeNFC(input: string): string {
  return input.normalize('NFC');
}

/**
 * Normalizes a string to NFD form
 */
export function normalizeNFD(input: string): string {
  return input.normalize('NFD');
}

/**
 * Compares two strings for Unicode equivalence
 */
export function unicodeEquals(a: string, b: string): boolean {
  return normalizeNFC(a) === normalizeNFC(b);
}
