import type { EscapeFormat, UnescapeOptions } from './types.js';
import {
  unescapePatterns,
  combinedUnescapePattern,
  surrogatePairPattern,
  isValidCodePoint,
  isSurrogateCodePoint,
  surrogateToCodePoint,
} from './formats.js';

/**
 * Default options for unescape function
 */
const DEFAULT_OPTIONS: Required<UnescapeOptions> = {
  formats: ['unicode', 'unicode-es6', 'hex', 'html-hex', 'html-decimal', 'codepoint'],
  lenient: true,
};

/**
 * Converts a hex string to a code point, with validation
 */
function hexToCodePoint(hex: string, lenient: boolean): number | null {
  const codePoint = parseInt(hex, 16);

  if (isNaN(codePoint)) {
    if (lenient) return null;
    throw new Error(`Invalid hex value: ${hex}`);
  }

  if (!isValidCodePoint(codePoint)) {
    if (lenient) return null;
    throw new Error(`Invalid code point: U+${hex.toUpperCase()}`);
  }

  return codePoint;
}

/**
 * Converts a decimal string to a code point, with validation
 */
function decimalToCodePoint(decimal: string, lenient: boolean): number | null {
  const codePoint = parseInt(decimal, 10);

  if (isNaN(codePoint)) {
    if (lenient) return null;
    throw new Error(`Invalid decimal value: ${decimal}`);
  }

  if (!isValidCodePoint(codePoint)) {
    if (lenient) return null;
    throw new Error(`Invalid code point: ${codePoint}`);
  }

  return codePoint;
}

/**
 * Safely converts a code point to a character
 */
function codePointToChar(codePoint: number): string {
  return String.fromCodePoint(codePoint);
}

/**
 * Unescapes Unicode escape sequences in a string
 *
 * @param input - The string containing escape sequences
 * @param options - Unescape options
 * @returns The unescaped string
 *
 * @example
 * ```ts
 * unescape('Hello \\u4E16\\u754C')
 * // => 'Hello 世界'
 *
 * unescape('Hello \\u{4E16}\\u{754C}')
 * // => 'Hello 世界'
 *
 * unescape('Caf&#xE9;')
 * // => 'Café'
 * ```
 */
export function unescape(input: string, options: UnescapeOptions = {}): string {
  if (typeof input !== 'string') {
    throw new TypeError(`Expected string, got ${typeof input}`);
  }

  if (input.length === 0) {
    return '';
  }

  const lenient = options.lenient ?? DEFAULT_OPTIONS.lenient;
  const formats = options.formats ?? DEFAULT_OPTIONS.formats;

  let result = input;

  // Handle surrogate pairs first (before individual \uXXXX patterns)
  if (formats.includes('unicode')) {
    // Create new regex to avoid lastIndex issues with global flag
    const pairPattern = new RegExp(surrogatePairPattern.source, surrogatePairPattern.flags);
    result = result.replace(pairPattern, (match, highHex: string, lowHex: string) => {
      const high = hexToCodePoint(highHex, lenient);
      const low = hexToCodePoint(lowHex, lenient);

      if (high === null || low === null) {
        return match;
      }

      const codePoint = surrogateToCodePoint(high, low);
      return codePointToChar(codePoint);
    });
  }

  // Process each format
  for (const format of formats) {
    const pattern = unescapePatterns[format];
    if (!pattern) continue;

    // Create a new RegExp instance to reset lastIndex
    const regex = new RegExp(pattern.source, pattern.flags);

    result = result.replace(regex, (match, captured: string) => {
      let codePoint: number | null;

      if (format === 'html-decimal') {
        codePoint = decimalToCodePoint(captured, lenient);
      } else {
        codePoint = hexToCodePoint(captured, lenient);
      }

      if (codePoint === null) {
        return match;
      }

      // Don't convert standalone surrogates
      if (isSurrogateCodePoint(codePoint)) {
        if (lenient) {
          return match;
        }
        throw new Error(`Standalone surrogate not allowed: U+${codePoint.toString(16).toUpperCase()}`);
      }

      return codePointToChar(codePoint);
    });
  }

  return result;
}

/**
 * Unescapes only \uXXXX format (with surrogate pair support)
 */
export function unescapeUnicode(input: string, options: Omit<UnescapeOptions, 'formats'> = {}): string {
  return unescape(input, { ...options, formats: ['unicode'] });
}

/**
 * Unescapes only \u{XXXXX} ES6 format
 */
export function unescapeUnicodeES6(input: string, options: Omit<UnescapeOptions, 'formats'> = {}): string {
  return unescape(input, { ...options, formats: ['unicode-es6'] });
}

/**
 * Unescapes only \xNN format
 */
export function unescapeHex(input: string, options: Omit<UnescapeOptions, 'formats'> = {}): string {
  return unescape(input, { ...options, formats: ['hex'] });
}

/**
 * Unescapes only &#xNNNN; HTML hex entity format
 */
export function unescapeHtmlHex(input: string, options: Omit<UnescapeOptions, 'formats'> = {}): string {
  return unescape(input, { ...options, formats: ['html-hex'] });
}

/**
 * Unescapes only &#NNNN; HTML decimal entity format
 */
export function unescapeHtmlDecimal(input: string, options: Omit<UnescapeOptions, 'formats'> = {}): string {
  return unescape(input, { ...options, formats: ['html-decimal'] });
}

/**
 * Unescapes only U+XXXX code point format
 */
export function unescapeCodePoint(input: string, options: Omit<UnescapeOptions, 'formats'> = {}): string {
  return unescape(input, { ...options, formats: ['codepoint'] });
}

/**
 * Unescapes all HTML entities (both hex and decimal)
 */
export function unescapeHtml(input: string, options: Omit<UnescapeOptions, 'formats'> = {}): string {
  return unescape(input, { ...options, formats: ['html-hex', 'html-decimal'] });
}

/**
 * Unescapes all JavaScript escape formats (\uXXXX, \u{XXXXX}, \xNN)
 */
export function unescapeJs(input: string, options: Omit<UnescapeOptions, 'formats'> = {}): string {
  return unescape(input, { ...options, formats: ['unicode', 'unicode-es6', 'hex'] });
}

/**
 * Checks if a string contains any escape sequences
 */
export function hasEscapeSequences(input: string, formats?: EscapeFormat[]): boolean {
  if (typeof input !== 'string' || input.length === 0) {
    return false;
  }

  if (formats) {
    return formats.some((format) => {
      const pattern = unescapePatterns[format];
      if (!pattern) return false;
      // Create new regex to avoid lastIndex issues with global flag
      return new RegExp(pattern.source, pattern.flags.replace('g', '')).test(input);
    });
  }

  // Create new regex without 'g' flag to avoid lastIndex issues
  return new RegExp(combinedUnescapePattern.source, 'i').test(input);
}

/**
 * Counts the number of escape sequences in a string
 */
export function countEscapeSequences(input: string, formats?: EscapeFormat[]): number {
  if (typeof input !== 'string' || input.length === 0) {
    return 0;
  }

  let count = 0;

  if (formats) {
    for (const format of formats) {
      const pattern = unescapePatterns[format];
      if (!pattern) continue;
      const matches = input.match(new RegExp(pattern.source, pattern.flags));
      count += matches?.length ?? 0;
    }
  } else {
    const matches = input.match(new RegExp(combinedUnescapePattern.source, combinedUnescapePattern.flags));
    count = matches?.length ?? 0;
  }

  return count;
}
