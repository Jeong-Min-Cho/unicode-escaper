import { describe, it, expect } from 'vitest';
import {
  getCodePoint,
  fromCodePoint,
  isAscii,
  isLatin1,
  isBmp,
  isHighSurrogate,
  isLowSurrogate,
  isSurrogate,
  getCharInfo,
  iterateCodePoints,
  toCodePoints,
  fromCodePoints,
  codePointLength,
  toHex,
  parseHex,
  isValidUnicode,
  normalizeNFC,
  normalizeNFD,
  unicodeEquals,
} from './utils.js';

describe('getCodePoint', () => {
  it('should return code point for ASCII', () => {
    expect(getCodePoint('A')).toBe(0x41);
  });

  it('should return code point for BMP', () => {
    expect(getCodePoint('世')).toBe(0x4e16);
  });

  it('should return code point for non-BMP (emoji)', () => {
    expect(getCodePoint('😀')).toBe(0x1f600);
  });

  it('should return undefined for empty string', () => {
    expect(getCodePoint('')).toBeUndefined();
  });

  it('should return undefined for non-string', () => {
    expect(getCodePoint(null as any)).toBeUndefined();
  });
});

describe('fromCodePoint', () => {
  it('should create ASCII character', () => {
    expect(fromCodePoint(0x41)).toBe('A');
  });

  it('should create BMP character', () => {
    expect(fromCodePoint(0x4e16)).toBe('世');
  });

  it('should create non-BMP character', () => {
    expect(fromCodePoint(0x1f600)).toBe('😀');
  });

  it('should throw for invalid code point', () => {
    expect(() => fromCodePoint(-1)).toThrow(RangeError);
    expect(() => fromCodePoint(0x110000)).toThrow(RangeError);
  });

  it('should throw for non-integer', () => {
    expect(() => fromCodePoint(1.5)).toThrow(TypeError);
    expect(() => fromCodePoint('A' as any)).toThrow(TypeError);
  });
});

describe('character type checks', () => {
  describe('isAscii', () => {
    it('should return true for ASCII', () => {
      expect(isAscii('A')).toBe(true);
      expect(isAscii('\x00')).toBe(true);
    });

    it('should return false for non-ASCII', () => {
      expect(isAscii('世')).toBe(false);
    });
  });

  describe('isLatin1', () => {
    it('should return true for Latin-1', () => {
      expect(isLatin1('A')).toBe(true);
      expect(isLatin1('é')).toBe(true);
    });

    it('should return false for non-Latin-1', () => {
      expect(isLatin1('世')).toBe(false);
    });
  });

  describe('isBmp', () => {
    it('should return true for BMP', () => {
      expect(isBmp('世')).toBe(true);
    });

    it('should return false for non-BMP', () => {
      expect(isBmp('😀')).toBe(false);
    });
  });
});

describe('surrogate checks', () => {
  it('isHighSurrogate should identify high surrogates', () => {
    expect(isHighSurrogate(0xd800)).toBe(true);
    expect(isHighSurrogate(0xdbff)).toBe(true);
    expect(isHighSurrogate(0xdc00)).toBe(false);
  });

  it('isLowSurrogate should identify low surrogates', () => {
    expect(isLowSurrogate(0xdc00)).toBe(true);
    expect(isLowSurrogate(0xdfff)).toBe(true);
    expect(isLowSurrogate(0xd800)).toBe(false);
  });

  it('isSurrogate should identify any surrogate', () => {
    expect(isSurrogate(0xd800)).toBe(true);
    expect(isSurrogate(0xdfff)).toBe(true);
    expect(isSurrogate(0x41)).toBe(false);
  });
});

describe('getCharInfo', () => {
  it('should return info for ASCII', () => {
    const info = getCharInfo('A');
    expect(info).toEqual({
      char: 'A',
      codePoint: 0x41,
      hex: '0041',
      isAscii: true,
      isBmp: true,
      isLatin1: true,
      isHighSurrogate: false,
      isLowSurrogate: false,
      utf16Length: 1,
    });
  });

  it('should return info for non-BMP', () => {
    const info = getCharInfo('😀');
    expect(info).toEqual({
      char: '😀',
      codePoint: 0x1f600,
      hex: '1F600',
      isAscii: false,
      isBmp: false,
      isLatin1: false,
      isHighSurrogate: false,
      isLowSurrogate: false,
      utf16Length: 2,
    });
  });

  it('should return undefined for empty string', () => {
    expect(getCharInfo('')).toBeUndefined();
  });
});

describe('iterateCodePoints', () => {
  it('should iterate over ASCII', () => {
    const result = [...iterateCodePoints('ABC')];
    expect(result).toEqual([
      { char: 'A', codePoint: 0x41, index: 0 },
      { char: 'B', codePoint: 0x42, index: 1 },
      { char: 'C', codePoint: 0x43, index: 2 },
    ]);
  });

  it('should handle surrogate pairs', () => {
    const result = [...iterateCodePoints('A😀B')];
    expect(result).toEqual([
      { char: 'A', codePoint: 0x41, index: 0 },
      { char: '😀', codePoint: 0x1f600, index: 1 },
      { char: 'B', codePoint: 0x42, index: 2 },
    ]);
  });
});

describe('toCodePoints', () => {
  it('should convert string to code points', () => {
    expect(toCodePoints('A世😀')).toEqual([0x41, 0x4e16, 0x1f600]);
  });

  it('should return empty array for empty string', () => {
    expect(toCodePoints('')).toEqual([]);
  });
});

describe('fromCodePoints', () => {
  it('should convert code points to string', () => {
    expect(fromCodePoints([0x41, 0x4e16, 0x1f600])).toBe('A世😀');
  });

  it('should return empty string for empty array', () => {
    expect(fromCodePoints([])).toBe('');
  });
});

describe('codePointLength', () => {
  it('should count code points correctly', () => {
    expect(codePointLength('ABC')).toBe(3);
    expect(codePointLength('😀')).toBe(1);
    expect(codePointLength('A😀B')).toBe(3);
  });

  it('should differ from string.length for non-BMP', () => {
    const str = '😀';
    expect(str.length).toBe(2);
    expect(codePointLength(str)).toBe(1);
  });
});

describe('toHex', () => {
  it('should convert to hex with default options', () => {
    expect(toHex(0x1f600)).toBe('1F600');
  });

  it('should pad to minimum length', () => {
    expect(toHex(0x41, { minLength: 4 })).toBe('0041');
  });

  it('should add prefix', () => {
    expect(toHex(0x41, { prefix: 'U+' })).toBe('U+0041');
    expect(toHex(0x41, { prefix: '0x' })).toBe('0x0041');
  });

  it('should support lowercase', () => {
    expect(toHex(0x1f600, { uppercase: false })).toBe('1f600');
  });
});

describe('parseHex', () => {
  it('should parse plain hex', () => {
    expect(parseHex('4E16')).toBe(0x4e16);
  });

  it('should parse with 0x prefix', () => {
    expect(parseHex('0x4E16')).toBe(0x4e16);
  });

  it('should parse with U+ prefix', () => {
    expect(parseHex('U+4E16')).toBe(0x4e16);
  });

  it('should parse unicode escape', () => {
    expect(parseHex('\\u4E16')).toBe(0x4e16);
    expect(parseHex('\\u{1F600}')).toBe(0x1f600);
  });

  it('should parse HTML entity', () => {
    expect(parseHex('&#x4E16;')).toBe(0x4e16);
  });

  it('should return undefined for invalid', () => {
    expect(parseHex('ZZZZ')).toBeUndefined();
    expect(parseHex('')).toBeUndefined();
  });
});

describe('isValidUnicode', () => {
  it('should return true for valid strings', () => {
    expect(isValidUnicode('Hello')).toBe(true);
    expect(isValidUnicode('世界')).toBe(true);
    expect(isValidUnicode('😀')).toBe(true);
  });

  it('should return false for unpaired surrogates', () => {
    expect(isValidUnicode('\uD800')).toBe(false);
    expect(isValidUnicode('\uDC00')).toBe(false);
    expect(isValidUnicode('A\uD800B')).toBe(false);
  });

  it('should return true for proper surrogate pairs', () => {
    expect(isValidUnicode('\uD83D\uDE00')).toBe(true);
  });
});

describe('normalization', () => {
  describe('normalizeNFC', () => {
    it('should normalize to NFC', () => {
      const decomposed = 'e\u0301'; // e + combining acute
      expect(normalizeNFC(decomposed)).toBe('é');
    });
  });

  describe('normalizeNFD', () => {
    it('should normalize to NFD', () => {
      const composed = 'é';
      expect(normalizeNFD(composed)).toBe('e\u0301');
    });
  });
});

describe('unicodeEquals', () => {
  it('should return true for equivalent strings', () => {
    expect(unicodeEquals('é', 'e\u0301')).toBe(true);
  });

  it('should return false for different strings', () => {
    expect(unicodeEquals('a', 'b')).toBe(false);
  });
});
