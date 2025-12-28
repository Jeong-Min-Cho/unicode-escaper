import type { EscapeOptions, EscapeResult, FilterFunction } from './types.js';
import { formatters } from './formats.js';
import { isNotAscii, isNotLatin1 } from './filters.js';

/**
 * Default options for escape function
 */
const DEFAULT_OPTIONS: Required<Omit<EscapeOptions, 'filter'>> = {
  format: 'unicode',
  preserveAscii: true,
  preserveLatin1: false,
  uppercase: true,
};

/**
 * Creates a filter based on preserve options
 */
function createPreserveFilter(options: EscapeOptions): FilterFunction {
  const { preserveAscii = true, preserveLatin1 = false } = options;

  if (preserveLatin1) {
    // Escape only non-Latin-1 characters
    return isNotLatin1;
  }
  if (preserveAscii) {
    // Escape only non-ASCII characters
    return isNotAscii;
  }
  // Escape all characters
  return () => true;
}

/**
 * Escapes Unicode characters in a string according to the specified options
 *
 * @param input - The string to escape
 * @param options - Escape options
 * @returns The escaped string
 *
 * @example
 * ```ts
 * escape('Hello 世界')
 * // => 'Hello \\u4E16\\u754C'
 *
 * escape('Hello 世界', { format: 'unicode-es6' })
 * // => 'Hello \\u{4E16}\\u{754C}'
 *
 * escape('Café', { preserveAscii: true })
 * // => 'Caf\\u00E9'
 * ```
 */
export function escape(input: string, options: EscapeOptions = {}): string {
  if (typeof input !== 'string') {
    throw new TypeError(`Expected string, got ${typeof input}`);
  }

  if (input.length === 0) {
    return '';
  }

  const format = options.format ?? DEFAULT_OPTIONS.format;
  const uppercase = options.uppercase ?? DEFAULT_OPTIONS.uppercase;
  const formatter = formatters[format];

  if (!formatter) {
    throw new Error(`Unknown escape format: ${format}`);
  }

  // Determine which filter to use
  const filter = options.filter ?? createPreserveFilter(options);

  const result: string[] = [];

  // Iterate over code points (handles surrogate pairs correctly)
  for (const char of input) {
    const codePoint = char.codePointAt(0);

    if (codePoint === undefined) {
      // Should never happen, but handle gracefully
      result.push(char);
      continue;
    }

    if (filter(char, codePoint)) {
      // Escape this character
      result.push(formatter(codePoint, uppercase));
    } else {
      // Preserve this character
      result.push(char);
    }
  }

  return result.join('');
}

/**
 * Escapes Unicode characters and returns detailed information about the operation
 *
 * @param input - The string to escape
 * @param options - Escape options
 * @returns Object containing escaped string and statistics
 */
export function escapeWithInfo(input: string, options: EscapeOptions = {}): EscapeResult {
  if (typeof input !== 'string') {
    throw new TypeError(`Expected string, got ${typeof input}`);
  }

  if (input.length === 0) {
    return {
      escaped: '',
      escapedCount: 0,
      preservedCount: 0,
      totalCount: 0,
    };
  }

  const format = options.format ?? DEFAULT_OPTIONS.format;
  const uppercase = options.uppercase ?? DEFAULT_OPTIONS.uppercase;
  const formatter = formatters[format];

  if (!formatter) {
    throw new Error(`Unknown escape format: ${format}`);
  }

  const filter = options.filter ?? createPreserveFilter(options);

  const result: string[] = [];
  let escapedCount = 0;
  let preservedCount = 0;

  for (const char of input) {
    const codePoint = char.codePointAt(0);

    if (codePoint === undefined) {
      result.push(char);
      preservedCount++;
      continue;
    }

    if (filter(char, codePoint)) {
      result.push(formatter(codePoint, uppercase));
      escapedCount++;
    } else {
      result.push(char);
      preservedCount++;
    }
  }

  return {
    escaped: result.join(''),
    escapedCount,
    preservedCount,
    totalCount: escapedCount + preservedCount,
  };
}

/**
 * Convenience function: escape to \uXXXX format
 */
export function escapeToUnicode(input: string, options: Omit<EscapeOptions, 'format'> = {}): string {
  return escape(input, { ...options, format: 'unicode' });
}

/**
 * Convenience function: escape to \u{XXXXX} ES6 format
 */
export function escapeToUnicodeES6(input: string, options: Omit<EscapeOptions, 'format'> = {}): string {
  return escape(input, { ...options, format: 'unicode-es6' });
}

/**
 * Convenience function: escape to \xNN format (falls back to \uXXXX for non-Latin1)
 */
export function escapeToHex(input: string, options: Omit<EscapeOptions, 'format'> = {}): string {
  return escape(input, { ...options, format: 'hex' });
}

/**
 * Convenience function: escape to &#xNNNN; HTML hex entity format
 */
export function escapeToHtmlHex(input: string, options: Omit<EscapeOptions, 'format'> = {}): string {
  return escape(input, { ...options, format: 'html-hex' });
}

/**
 * Convenience function: escape to &#NNNN; HTML decimal entity format
 */
export function escapeToHtmlDecimal(input: string, options: Omit<EscapeOptions, 'format'> = {}): string {
  return escape(input, { ...options, format: 'html-decimal' });
}

/**
 * Convenience function: escape to U+XXXX code point format
 */
export function escapeToCodePoint(input: string, options: Omit<EscapeOptions, 'format'> = {}): string {
  return escape(input, { ...options, format: 'codepoint' });
}

/**
 * Escapes all characters in a string (ignores preserve options)
 */
export function escapeAll(input: string, options: Omit<EscapeOptions, 'filter' | 'preserveAscii' | 'preserveLatin1'> = {}): string {
  return escape(input, { ...options, filter: () => true });
}

/**
 * Escapes only non-printable and control characters
 */
export function escapeNonPrintable(input: string, options: Omit<EscapeOptions, 'filter'> = {}): string {
  return escape(input, {
    ...options,
    filter: (_char, codePoint) => {
      // Escape control characters and non-printable
      return codePoint < 0x20 || codePoint === 0x7f || codePoint > 0x7e;
    },
  });
}
