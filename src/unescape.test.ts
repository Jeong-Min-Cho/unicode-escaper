import { describe, it, expect } from 'vitest';
import {
  unescape,
  unescapeUnicode,
  unescapeUnicodeES6,
  unescapeHex,
  unescapeHtmlHex,
  unescapeHtmlDecimal,
  unescapeCodePoint,
  unescapeHtml,
  unescapeJs,
  hasEscapeSequences,
  countEscapeSequences,
} from './unescape.js';
import { escape } from './escape.js';

describe('unescape', () => {
  describe('basic functionality', () => {
    it('should return empty string for empty input', () => {
      expect(unescape('')).toBe('');
    });

    it('should return string as-is if no escape sequences', () => {
      expect(unescape('Hello World')).toBe('Hello World');
    });

    it('should throw for non-string input', () => {
      expect(() => unescape(123 as unknown as string)).toThrow(TypeError);
      expect(() => unescape(null as unknown as string)).toThrow(TypeError);
    });
  });

  describe('unicode format (\\uXXXX)', () => {
    it('should unescape basic unicode', () => {
      expect(unescape('\\u4E16\\u754C')).toBe('世界');
    });

    it('should unescape mixed content', () => {
      expect(unescape('Hello \\u4E16\\u754C')).toBe('Hello 世界');
    });

    it('should handle surrogate pairs', () => {
      expect(unescape('\\uD83D\\uDE00')).toBe('😀');
    });

    it('should handle lowercase hex', () => {
      expect(unescape('\\u4e16')).toBe('世');
    });
  });

  describe('unicode-es6 format (\\u{XXXXX})', () => {
    it('should unescape ES6 unicode', () => {
      expect(unescape('\\u{4E16}')).toBe('世');
    });

    it('should handle non-BMP characters', () => {
      expect(unescape('\\u{1F600}')).toBe('😀');
    });

    it('should handle variable length hex', () => {
      expect(unescape('\\u{41}')).toBe('A');
      expect(unescape('\\u{1D11E}')).toBe('𝄞');
    });
  });

  describe('hex format (\\xNN)', () => {
    it('should unescape hex sequences', () => {
      expect(unescape('Caf\\xE9')).toBe('Café');
    });

    it('should handle lowercase', () => {
      expect(unescape('\\x41\\x42')).toBe('AB');
    });
  });

  describe('html-hex format (&#xNNNN;)', () => {
    it('should unescape HTML hex entities', () => {
      expect(unescape('&#x4E16;')).toBe('世');
    });

    it('should handle variable length', () => {
      expect(unescape('&#x41;')).toBe('A');
      expect(unescape('&#x1F600;')).toBe('😀');
    });

    it('should be case-insensitive', () => {
      expect(unescape('&#xE9;')).toBe('é');
      expect(unescape('&#xe9;')).toBe('é');
    });
  });

  describe('html-decimal format (&#NNNN;)', () => {
    it('should unescape HTML decimal entities', () => {
      expect(unescape('&#19990;')).toBe('世');
    });

    it('should handle various values', () => {
      expect(unescape('&#65;')).toBe('A');
      expect(unescape('&#128512;')).toBe('😀');
    });
  });

  describe('codepoint format (U+XXXX)', () => {
    it('should unescape code point notation', () => {
      expect(unescape('U+4E16')).toBe('世');
    });

    it('should handle non-BMP', () => {
      expect(unescape('U+1F600')).toBe('😀');
    });

    it('should be case-insensitive', () => {
      expect(unescape('u+4e16')).toBe('世');
      expect(unescape('U+4E16')).toBe('世');
    });
  });

  describe('format filtering', () => {
    it('should only unescape specified formats', () => {
      const input = '\\u4E16 &#x4E16; U+4E16';

      expect(unescape(input, { formats: ['unicode'] })).toBe('世 &#x4E16; U+4E16');
      expect(unescape(input, { formats: ['html-hex'] })).toBe('\\u4E16 世 U+4E16');
      expect(unescape(input, { formats: ['codepoint'] })).toBe('\\u4E16 &#x4E16; 世');
    });
  });

  describe('lenient mode', () => {
    it('should leave invalid sequences as-is in lenient mode', () => {
      expect(unescape('\\uZZZZ', { lenient: true })).toBe('\\uZZZZ');
      expect(unescape('&#xGGGG;', { lenient: true })).toBe('&#xGGGG;');
    });

    it('should throw for invalid sequences in strict mode', () => {
      expect(() => unescape('\\u{FFFFFF}', { lenient: false })).toThrow();
    });

    it('should handle standalone surrogates in lenient mode', () => {
      expect(unescape('\\uD800', { lenient: true })).toBe('\\uD800');
    });
  });
});

describe('convenience functions', () => {
  it('unescapeUnicode should only process unicode format', () => {
    expect(unescapeUnicode('\\u4E16 &#x4E16;')).toBe('世 &#x4E16;');
  });

  it('unescapeUnicodeES6 should only process unicode-es6 format', () => {
    expect(unescapeUnicodeES6('\\u{4E16} \\u4E16')).toBe('世 \\u4E16');
  });

  it('unescapeHex should only process hex format', () => {
    expect(unescapeHex('\\xE9 \\u00E9')).toBe('é \\u00E9');
  });

  it('unescapeHtmlHex should only process html-hex format', () => {
    expect(unescapeHtmlHex('&#xE9; &#233;')).toBe('é &#233;');
  });

  it('unescapeHtmlDecimal should only process html-decimal format', () => {
    expect(unescapeHtmlDecimal('&#233; &#xE9;')).toBe('é &#xE9;');
  });

  it('unescapeCodePoint should only process codepoint format', () => {
    expect(unescapeCodePoint('U+4E16 \\u4E16')).toBe('世 \\u4E16');
  });

  it('unescapeHtml should process both HTML formats', () => {
    expect(unescapeHtml('&#xE9;&#233;')).toBe('éé');
  });

  it('unescapeJs should process all JS formats', () => {
    expect(unescapeJs('\\u4E16\\u{754C}\\xE9')).toBe('世界é');
  });
});

describe('hasEscapeSequences', () => {
  it('should return true if escape sequences exist', () => {
    expect(hasEscapeSequences('\\u4E16')).toBe(true);
    expect(hasEscapeSequences('&#x4E16;')).toBe(true);
    expect(hasEscapeSequences('U+4E16')).toBe(true);
  });

  it('should return false if no escape sequences', () => {
    expect(hasEscapeSequences('Hello World')).toBe(false);
    expect(hasEscapeSequences('世界')).toBe(false);
  });

  it('should filter by format', () => {
    expect(hasEscapeSequences('\\u4E16', ['unicode'])).toBe(true);
    expect(hasEscapeSequences('\\u4E16', ['html-hex'])).toBe(false);
  });

  it('should handle empty string', () => {
    expect(hasEscapeSequences('')).toBe(false);
  });
});

describe('countEscapeSequences', () => {
  it('should count escape sequences', () => {
    expect(countEscapeSequences('\\u4E16\\u754C')).toBe(2);
    expect(countEscapeSequences('Hello \\u4E16 World \\u754C')).toBe(2);
  });

  it('should filter by format', () => {
    expect(countEscapeSequences('\\u4E16 &#x4E16;', ['unicode'])).toBe(1);
    expect(countEscapeSequences('\\u4E16 &#x4E16;', ['html-hex'])).toBe(1);
  });

  it('should return 0 for no matches', () => {
    expect(countEscapeSequences('Hello World')).toBe(0);
    expect(countEscapeSequences('')).toBe(0);
  });
});

describe('round-trip', () => {
  it('should round-trip unicode format', () => {
    const original = 'Hello 世界 😀';
    const escaped = escape(original);
    expect(unescape(escaped)).toBe(original);
  });

  it('should round-trip unicode-es6 format', () => {
    const original = 'Hello 世界 😀 𝄞';
    const escaped = escape(original, { format: 'unicode-es6' });
    expect(unescape(escaped)).toBe(original);
  });

  it('should round-trip html formats', () => {
    const original = 'Café 世界';

    const escapedHex = escape(original, { format: 'html-hex' });
    expect(unescape(escapedHex)).toBe(original);

    const escapedDec = escape(original, { format: 'html-decimal' });
    expect(unescape(escapedDec)).toBe(original);
  });
});
