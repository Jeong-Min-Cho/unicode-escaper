import { describe, it, expect } from 'vitest';
import {
  escape,
  escapeWithInfo,
  escapeToUnicode,
  escapeToUnicodeES6,
  escapeToHex,
  escapeToHtmlHex,
  escapeToHtmlDecimal,
  escapeToCodePoint,
  escapeAll,
  escapeNonPrintable,
} from './escape.js';

describe('escape', () => {
  describe('basic functionality', () => {
    it('should return empty string for empty input', () => {
      expect(escape('')).toBe('');
    });

    it('should preserve ASCII by default', () => {
      expect(escape('Hello World')).toBe('Hello World');
    });

    it('should escape non-ASCII characters', () => {
      expect(escape('Hello 世界')).toBe('Hello \\u4E16\\u754C');
    });

    it('should handle emoji (surrogate pairs)', () => {
      expect(escape('Hello 😀')).toBe('Hello \\uD83D\\uDE00');
    });

    it('should throw for non-string input', () => {
      expect(() => escape(123 as unknown as string)).toThrow(TypeError);
      expect(() => escape(null as unknown as string)).toThrow(TypeError);
    });
  });

  describe('format options', () => {
    const testString = 'Café 世界 😀';

    it('should escape to unicode format (default)', () => {
      const result = escape(testString, { format: 'unicode' });
      expect(result).toContain('\\u00E9');
      expect(result).toContain('\\u4E16');
      expect(result).toContain('\\uD83D\\uDE00');
    });

    it('should escape to unicode-es6 format', () => {
      const result = escape(testString, { format: 'unicode-es6' });
      expect(result).toContain('\\u{E9}');
      expect(result).toContain('\\u{4E16}');
      expect(result).toContain('\\u{1F600}');
    });

    it('should escape to hex format (with fallback)', () => {
      const result = escape('Café', { format: 'hex' });
      expect(result).toBe('Caf\\xE9');

      // Non-Latin1 should fall back to unicode
      const result2 = escape('世', { format: 'hex' });
      expect(result2).toBe('\\u4E16');
    });

    it('should escape to html-hex format', () => {
      const result = escape(testString, { format: 'html-hex' });
      expect(result).toContain('&#xE9;');
      expect(result).toContain('&#x4E16;');
      expect(result).toContain('&#x1F600;');
    });

    it('should escape to html-decimal format', () => {
      const result = escape(testString, { format: 'html-decimal' });
      expect(result).toContain('&#233;');
      expect(result).toContain('&#19990;');
      expect(result).toContain('&#128512;');
    });

    it('should escape to codepoint format', () => {
      const result = escape(testString, { format: 'codepoint' });
      expect(result).toContain('U+00E9');
      expect(result).toContain('U+4E16');
      expect(result).toContain('U+1F600');
    });
  });

  describe('preserve options', () => {
    it('should preserve ASCII when preserveAscii is true', () => {
      expect(escape('Hello', { preserveAscii: true })).toBe('Hello');
    });

    it('should escape ASCII when preserveAscii is false', () => {
      const result = escape('Hi', { preserveAscii: false });
      expect(result).toBe('\\u0048\\u0069');
    });

    it('should preserve Latin-1 when preserveLatin1 is true', () => {
      expect(escape('Café', { preserveLatin1: true })).toBe('Café');
    });

    it('should escape Latin-1 when preserveLatin1 is false', () => {
      const result = escape('Café', { preserveAscii: true, preserveLatin1: false });
      expect(result).toBe('Caf\\u00E9');
    });
  });

  describe('uppercase option', () => {
    it('should use uppercase hex by default', () => {
      expect(escape('世')).toBe('\\u4E16');
    });

    it('should use lowercase hex when uppercase is false', () => {
      expect(escape('世', { uppercase: false })).toBe('\\u4e16');
    });
  });

  describe('custom filter', () => {
    it('should use custom filter function', () => {
      const result = escape('Hello World', {
        filter: (char) => char === 'o',
      });
      expect(result).toBe('Hell\\u006F W\\u006Frld');
    });

    it('should escape only specific code points', () => {
      const result = escape('ABC', {
        filter: (_char, codePoint) => codePoint === 0x42, // Only 'B'
      });
      expect(result).toBe('A\\u0042C');
    });
  });
});

describe('escapeWithInfo', () => {
  it('should return detailed information', () => {
    const result = escapeWithInfo('Hello 世界');
    expect(result.escaped).toBe('Hello \\u4E16\\u754C');
    expect(result.escapedCount).toBe(2);
    expect(result.preservedCount).toBe(6); // 'Hello '
    expect(result.totalCount).toBe(8);
  });

  it('should handle empty string', () => {
    const result = escapeWithInfo('');
    expect(result.escaped).toBe('');
    expect(result.escapedCount).toBe(0);
    expect(result.preservedCount).toBe(0);
    expect(result.totalCount).toBe(0);
  });
});

describe('convenience functions', () => {
  const testChar = '世';

  it('escapeToUnicode should use unicode format', () => {
    expect(escapeToUnicode(testChar)).toBe('\\u4E16');
  });

  it('escapeToUnicodeES6 should use unicode-es6 format', () => {
    expect(escapeToUnicodeES6(testChar)).toBe('\\u{4E16}');
  });

  it('escapeToHex should use hex format', () => {
    expect(escapeToHex('é')).toBe('\\xE9');
  });

  it('escapeToHtmlHex should use html-hex format', () => {
    expect(escapeToHtmlHex(testChar)).toBe('&#x4E16;');
  });

  it('escapeToHtmlDecimal should use html-decimal format', () => {
    expect(escapeToHtmlDecimal(testChar)).toBe('&#19990;');
  });

  it('escapeToCodePoint should use codepoint format', () => {
    expect(escapeToCodePoint(testChar)).toBe('U+4E16');
  });
});

describe('escapeAll', () => {
  it('should escape all characters including ASCII', () => {
    const result = escapeAll('Hi');
    expect(result).toBe('\\u0048\\u0069');
  });
});

describe('escapeNonPrintable', () => {
  it('should escape control characters', () => {
    const result = escapeNonPrintable('Hello\x00World\x1F');
    expect(result).toContain('\\u0000');
    expect(result).toContain('\\u001F');
    expect(result).toContain('Hello');
    expect(result).toContain('World');
  });

  it('should escape non-ASCII', () => {
    const result = escapeNonPrintable('Café');
    expect(result).toBe('Caf\\u00E9');
  });
});

describe('edge cases', () => {
  it('should handle strings with only ASCII', () => {
    expect(escape('abc123!@#')).toBe('abc123!@#');
  });

  it('should handle strings with only non-ASCII', () => {
    expect(escape('世界')).toBe('\\u4E16\\u754C');
  });

  it('should handle mixed content', () => {
    expect(escape('a世b界c')).toBe('a\\u4E16b\\u754Cc');
  });

  it('should handle various emoji', () => {
    const emoji = '👨‍👩‍👧‍👦'; // Family emoji (complex)
    const result = escape(emoji);
    expect(result).not.toBe(emoji);
    expect(result).toContain('\\u');
  });

  it('should handle musical symbols (non-BMP)', () => {
    const music = '𝄞'; // G clef, U+1D11E
    expect(escape(music)).toBe('\\uD834\\uDD1E');
    expect(escape(music, { format: 'unicode-es6' })).toBe('\\u{1D11E}');
  });

  it('should throw for unknown format', () => {
    expect(() => escape('test', { format: 'invalid' as any })).toThrow();
  });
});
